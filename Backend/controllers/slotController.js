const db = require('../config/db');

exports.createSlot = async (req, res) => {
  const { offer_id, slot_date, start_time, end_time, capacity, status } = req.body;

  if (!offer_id || !slot_date || !start_time || !end_time || capacity === undefined) {
    return res.status(400).json({ message: 'Missing required slot fields.' });
  }

  try {
    const result = await db.query(
      `INSERT INTO offer_slots (offer_id, slot_date, start_time, end_time, capacity, booked_count, status)
       VALUES ($1, $2, $3, $4, $5, 0, $6) RETURNING *`,
      [offer_id, slot_date, start_time, end_time, parseInt(capacity), status || 'Available']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create slot error:', error);
    res.status(500).json({ message: 'Server error creating slot.' });
  }
};

exports.getSlots = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM offer_slots ORDER BY slot_date ASC, start_time ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Get slots error:', error);
    res.status(500).json({ message: 'Server error retrieving slots.' });
  }
};

exports.getSlotsByOfferId = async (req, res) => {
  const { offerId } = req.params;

  try {
    const result = await db.query(
      'SELECT * FROM offer_slots WHERE offer_id = $1 ORDER BY slot_date ASC, start_time ASC',
      [offerId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get slots by offer ID error:', error);
    res.status(500).json({ message: 'Server error retrieving slots for offer.' });
  }
};

exports.updateSlot = async (req, res) => {
  const { id } = req.params;
  const { slot_date, start_time, end_time, capacity, status } = req.body;

  if (!slot_date || !start_time || !end_time || capacity === undefined) {
    return res.status(400).json({ message: 'Missing required slot fields.' });
  }

  try {
    const checkRes = await db.query('SELECT booked_count FROM offer_slots WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({ message: 'Slot not found.' });
    }
    const bookedCount = checkRes.rows[0].booked_count;

    if (parseInt(capacity) < bookedCount) {
      return res.status(400).json({ message: `Capacity cannot be lower than already booked seats (${bookedCount}).` });
    }

    let targetStatus = status;
    if (parseInt(capacity) === bookedCount) {
      targetStatus = 'Full';
    } else if (targetStatus === 'Full' && parseInt(capacity) > bookedCount) {
      targetStatus = 'Available';
    }

    const result = await db.query(
      `UPDATE offer_slots 
       SET slot_date = $1, start_time = $2, end_time = $3, capacity = $4, status = $5
       WHERE id = $6 RETURNING *`,
      [slot_date, start_time, end_time, parseInt(capacity), targetStatus, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update slot error:', error);
    res.status(500).json({ message: 'Server error updating slot.' });
  }
};

exports.deleteSlot = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('DELETE FROM offer_slots WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Slot not found.' });
    }
    res.json({ message: 'Slot deleted successfully.' });
  } catch (error) {
    console.error('Delete slot error:', error);
    res.status(500).json({ message: 'Server error deleting slot.' });
  }
};
