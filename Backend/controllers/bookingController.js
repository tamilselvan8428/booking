const db = require('../config/db');

// Helper to generate a unique booking reference: BK-YYYYMMDD-XXXX
const generateBookingRef = async () => {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;

  let ref = '';
  let unique = false;

  while (!unique) {
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    ref = `BK-${dateStr}-${random}`;

    const check = await db.query('SELECT 1 FROM bookings WHERE booking_reference = $1', [ref]);
    if (check.rows.length === 0) {
      unique = true;
    }
  }

  return ref;
};

exports.createBooking = async (req, res) => {
  const { offer_id, slot_id, customer_name, customer_phone, customer_email, people_count, special_note } = req.body;

  if (!offer_id || !slot_id || !customer_name || !customer_phone || !people_count) {
    return res.status(400).json({ message: 'Missing required booking fields.' });
  }

  const peopleCount = parseInt(people_count);
  if (peopleCount < 1) {
    return res.status(400).json({ message: 'Number of people must be at least 1.' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Fetch and validate Offer
    const offerRes = await client.query('SELECT * FROM offers WHERE id = $1', [offer_id]);
    if (offerRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Offer not found.' });
    }
    const offer = offerRes.rows[0];

    if (offer.status !== 'Active') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: `Cannot book: Offer is currently ${offer.status}.` });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const offerEndDateStr = new Date(offer.end_date).toISOString().split('T')[0];
    if (offerEndDateStr < todayStr) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Cannot book: Offer has expired.' });
    }

    // 2. Fetch and validate Slot
    const slotRes = await client.query('SELECT * FROM offer_slots WHERE id = $1 FOR UPDATE', [slot_id]);
    if (slotRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Slot not found.' });
    }
    const slot = slotRes.rows[0];

    const slotDateStr = new Date(slot.slot_date).toISOString().split('T')[0];
    if (slotDateStr < todayStr) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Cannot book: Slot date is in the past.' });
    }

    if (slot.status === 'Cancelled' || slot.status === 'Closed') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: `Cannot book: Slot is ${slot.status}.` });
    }

    const availableSeats = slot.capacity - slot.booked_count;
    if (peopleCount > availableSeats) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: `Cannot book: Only ${availableSeats} seats remaining in this slot.` });
    }

    // 3. Validate booking limit by phone number
    const phoneBookingRes = await client.query(
      `SELECT SUM(people_count) as total_booked 
       FROM bookings 
       WHERE offer_id = $1 AND customer_phone = $2 AND status != 'Cancelled'`,
      [offer_id, customer_phone]
    );
    const existingBookedCount = parseInt(phoneBookingRes.rows[0].total_booked || 0);
    const maxBooking = offer.max_booking_per_customer || 1;

    if (existingBookedCount + peopleCount > maxBooking) {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        message: `Maximum booking limit for this offer is ${maxBooking} per customer. You have already booked ${existingBookedCount} seat(s).` 
      });
    }

    // 4. Create booking
    const bookingRef = await generateBookingRef();
    const newBookingRes = await client.query(
      `INSERT INTO bookings (booking_reference, offer_id, slot_id, customer_name, customer_phone, customer_email, people_count, special_note, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Confirmed', CURRENT_TIMESTAMP) RETURNING *`,
      [bookingRef, offer_id, slot_id, customer_name, customer_phone, customer_email || '', peopleCount, special_note || '']
    );
    const booking = newBookingRes.rows[0];

    // 5. Update slot booked count
    const newBookedCount = slot.booked_count + peopleCount;
    const newStatus = newBookedCount === slot.capacity ? 'Full' : 'Available';

    await client.query(
      'UPDATE offer_slots SET booked_count = $1, status = $2 WHERE id = $3',
      [newBookedCount, newStatus, slot_id]
    );

    // 6. Seed mock notifications
    const businessRes = await client.query('SELECT name FROM businesses WHERE id = $1', [offer.business_id]);
    const businessName = businessRes.rows[0]?.name || 'the business';

    const msgBody = `Hi ${customer_name}, your booking for "${offer.title}" at ${businessName} on ${slotDateStr} at ${slot.start_time} is CONFIRMED. Ref: ${bookingRef}. Thank you!`;
    
    if (customer_email) {
      await client.query(
        `INSERT INTO mock_notifications (type, recipient, subject, body, sent_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
        ['Email', customer_email, 'Booking Confirmation - ' + offer.title, msgBody]
      );
    }
    await client.query(
      `INSERT INTO mock_notifications (type, recipient, body, sent_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
      ['SMS', customer_phone, msgBody]
    );

    await client.query('COMMIT');

    res.status(201).json({
      ...booking,
      offer_title: offer.title,
      business_name: businessName,
      slot_date: slot.slot_date,
      start_time: slot.start_time,
      end_time: slot.end_time
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error during booking creation.' });
  } finally {
    client.release();
  }
};

exports.getBookings = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT b.*, o.title as offer_title, s.slot_date, s.start_time, s.end_time, bus.name as business_name
      FROM bookings b
      JOIN offers o ON b.offer_id = o.id
      JOIN offer_slots s ON b.slot_id = s.id
      JOIN businesses bus ON o.business_id = bus.id
      ORDER BY b.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error retrieving bookings.' });
  }
};

exports.getBookingById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(`
      SELECT b.*, o.title as offer_title, s.slot_date, s.start_time, s.end_time, bus.name as business_name, bus.address as business_address, bus.city as business_city
      FROM bookings b
      JOIN offers o ON b.offer_id = o.id
      JOIN offer_slots s ON b.slot_id = s.id
      JOIN businesses bus ON o.business_id = bus.id
      WHERE b.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get booking by ID error:', error);
    res.status(500).json({ message: 'Server error retrieving booking details.' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Status is required.' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const bookingRes = await client.query('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [id]);
    if (bookingRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Booking not found.' });
    }
    const booking = bookingRes.rows[0];
    const prevStatus = booking.status;

    if (prevStatus === status) {
      await client.query('COMMIT');
      return res.json(booking);
    }

    const updateRes = await client.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    const updatedBooking = updateRes.rows[0];

    if (status === 'Cancelled' && prevStatus !== 'Cancelled') {
      const slotRes = await client.query('SELECT * FROM offer_slots WHERE id = $1 FOR UPDATE', [booking.slot_id]);
      if (slotRes.rows.length > 0) {
        const slot = slotRes.rows[0];
        const newBookedCount = Math.max(0, slot.booked_count - booking.people_count);
        const newStatus = 'Available';

        await client.query(
          'UPDATE offer_slots SET booked_count = $1, status = $2 WHERE id = $3',
          [newBookedCount, newStatus, booking.slot_id]
        );
      }
    } else if (prevStatus === 'Cancelled' && status !== 'Cancelled') {
      const slotRes = await client.query('SELECT * FROM offer_slots WHERE id = $1 FOR UPDATE', [booking.slot_id]);
      if (slotRes.rows.length > 0) {
        const slot = slotRes.rows[0];
        const newBookedCount = slot.booked_count + booking.people_count;
        const newStatus = newBookedCount >= slot.capacity ? 'Full' : 'Available';

        if (newBookedCount > slot.capacity) {
          await client.query('ROLLBACK');
          return res.status(400).json({ message: 'Cannot restore booking: Slot has no remaining capacity.' });
        }

        await client.query(
          'UPDATE offer_slots SET booked_count = $1, status = $2 WHERE id = $3',
          [newBookedCount, newStatus, booking.slot_id]
        );
      }
    }

    if (status === 'Cancelled') {
      const offerRes = await client.query('SELECT title, business_id FROM offers WHERE id = $1', [booking.offer_id]);
      const offerTitle = offerRes.rows[0]?.title || 'Offer';
      const busRes = await client.query('SELECT name FROM businesses WHERE id = $1', [offerRes.rows[0]?.business_id]);
      const busName = busRes.rows[0]?.name || 'Business';

      const cancelMsg = `Hi ${booking.customer_name}, your booking Ref: ${booking.booking_reference} for "${offerTitle}" at ${busName} has been CANCELLED. We hope to see you next time.`;

      if (booking.customer_email) {
        await client.query(
          `INSERT INTO mock_notifications (type, recipient, subject, body, sent_at)
           VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
          ['Email', booking.customer_email, 'Booking Cancellation - ' + offerTitle, cancelMsg]
        );
      }
      await client.query(
        `INSERT INTO mock_notifications (type, recipient, body, sent_at)
         VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
        ['SMS', booking.customer_phone, cancelMsg]
      );
    }

    await client.query('COMMIT');
    res.json(updatedBooking);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error updating booking status.' });
  } finally {
    client.release();
  }
};
