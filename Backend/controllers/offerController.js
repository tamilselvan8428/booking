const db = require('../config/db');

exports.createOffer = async (req, res) => {
  const {
    business_id,
    title,
    description,
    category,
    original_price,
    offer_price,
    start_date,
    end_date,
    terms_and_conditions,
    status
  } = req.body;

  if (!business_id || !title || !category || original_price === undefined || offer_price === undefined || !start_date || !end_date) {
    return res.status(400).json({ message: 'Missing required offer fields.' });
  }

  const origPrice = parseFloat(original_price);
  const offPrice = parseFloat(offer_price);

  if (offPrice >= origPrice) {
    return res.status(400).json({ message: 'Offer price must be less than original price.' });
  }

  const discountPercentage = Math.round(((origPrice - offPrice) / origPrice) * 100 * 100) / 100;

  try {
    const result = await db.query(
      `INSERT INTO offers (business_id, title, description, category, original_price, offer_price, discount_percentage, start_date, end_date, terms_and_conditions, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) RETURNING *`,
      [business_id, title, description || '', category, origPrice, offPrice, discountPercentage, start_date, end_date, terms_and_conditions || '', status || 'Draft']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(500).json({ message: 'Server error creating offer.' });
  }
};

exports.getOffers = async (req, res) => {
  const { public: isPublic, business_type, category, date, min_price, max_price, available_only, sort_by } = req.query;

  try {
    // Auto-update expired offers status in database
    await db.query(`UPDATE offers SET status = 'Expired' WHERE status = 'Active' AND end_date < CURRENT_DATE`);

    let queryText = `
      SELECT o.*, b.name as business_name, b.business_type, b.logo_url as business_logo, b.city as business_city
      FROM offers o
      JOIN businesses b ON o.business_id = b.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (isPublic === 'true') {
      // Public only sees active offers that are not expired or cancelled
      queryText += ` AND o.status = 'Active' AND o.end_date >= CURRENT_DATE`;
    }

    if (business_type) {
      queryParams.push(business_type);
      queryText += ` AND b.business_type = $${queryParams.length}`;
    }

    if (category) {
      queryParams.push(category);
      queryText += ` AND o.category = $${queryParams.length}`;
    }

    if (date) {
      queryParams.push(date);
      // Offer must be valid on the specified date
      queryText += ` AND $${queryParams.length} BETWEEN o.start_date AND o.end_date`;
    }

    if (min_price) {
      queryParams.push(parseFloat(min_price));
      queryText += ` AND o.offer_price >= $${queryParams.length}`;
    }

    if (max_price) {
      queryParams.push(parseFloat(max_price));
      queryText += ` AND o.offer_price <= $${queryParams.length}`;
    }

    if (available_only === 'true') {
      // Must have slots that are available and have capacity left
      queryText += ` AND EXISTS (
        SELECT 1 FROM offer_slots s 
        WHERE s.offer_id = o.id 
          AND s.status = 'Available' 
          AND s.capacity > s.booked_count
          AND s.slot_date >= CURRENT_DATE
      )`;
    }

    // Sorting
    if (sort_by === 'price_low') {
      queryText += ` ORDER BY o.offer_price ASC`;
    } else if (sort_by === 'discount_high') {
      queryText += ` ORDER BY o.discount_percentage DESC`;
    } else if (sort_by === 'newest') {
      queryText += ` ORDER BY o.created_at DESC`;
    } else if (sort_by === 'expiring_soon') {
      queryText += ` ORDER BY o.end_date ASC`;
    } else {
      queryText += ` ORDER BY o.created_at DESC`;
    }

    const result = await db.query(queryText, queryParams);
    res.json(result.rows);
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({ message: 'Server error retrieving offers.' });
  }
};

exports.getOfferById = async (req, res) => {
  const { id } = req.params;

  try {
    // Auto-update expired status
    await db.query(`UPDATE offers SET status = 'Expired' WHERE id = $1 AND status = 'Active' AND end_date < CURRENT_DATE`, [id]);

    const result = await db.query(
      `SELECT o.*, b.name as business_name, b.business_type, b.logo_url as business_logo, b.phone as business_phone, b.email as business_email, b.address as business_address, b.city as business_city
       FROM offers o
       JOIN businesses b ON o.business_id = b.id
       WHERE o.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Offer not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get offer by ID error:', error);
    res.status(500).json({ message: 'Server error retrieving offer.' });
  }
};

exports.updateOffer = async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    category,
    original_price,
    offer_price,
    start_date,
    end_date,
    terms_and_conditions,
    status
  } = req.body;

  if (!title || !category || original_price === undefined || offer_price === undefined || !start_date || !end_date) {
    return res.status(400).json({ message: 'Missing required offer fields.' });
  }

  const origPrice = parseFloat(original_price);
  const offPrice = parseFloat(offer_price);

  if (offPrice >= origPrice) {
    return res.status(400).json({ message: 'Offer price must be less than original price.' });
  }

  const discountPercentage = Math.round(((origPrice - offPrice) / origPrice) * 100 * 100) / 100;

  try {
    const result = await db.query(
      `UPDATE offers 
       SET title = $1, description = $2, category = $3, original_price = $4, offer_price = $5, discount_percentage = $6, start_date = $7, end_date = $8, terms_and_conditions = $9, status = $10, updated_at = CURRENT_TIMESTAMP
       WHERE id = $11 RETURNING *`,
      [title, description || '', category, origPrice, offPrice, discountPercentage, start_date, end_date, terms_and_conditions || '', status || 'Draft', id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Offer not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update offer error:', error);
    res.status(500).json({ message: 'Server error updating offer.' });
  }
};

exports.deleteOffer = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM offers WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Offer not found.' });
    }
    res.json({ message: 'Offer deleted successfully.' });
  } catch (error) {
    console.error('Delete offer error:', error);
    res.status(500).json({ message: 'Server error deleting offer.' });
  }
};
