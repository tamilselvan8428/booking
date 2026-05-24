const db = require('../config/db');

exports.createBusiness = async (req, res) => {
  const { name, business_type, owner_name, phone, email, address, city, logo_url, opening_time, closing_time } = req.body;

  if (!name || !business_type || !owner_name || !phone || !email || !address || !city) {
    return res.status(400).json({ message: 'All required business fields must be filled.' });
  }

  try {
    const result = await db.query(
      `INSERT INTO businesses (name, business_type, owner_name, phone, email, address, city, logo_url, opening_time, closing_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [name, business_type, owner_name, phone, email, address, city, logo_url || '', opening_time || '09:00', closing_time || '22:00']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create business error:', error);
    res.status(500).json({ message: 'Server error during business profile creation.' });
  }
};

exports.getBusiness = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM businesses ORDER BY created_at ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Get business error:', error);
    res.status(500).json({ message: 'Server error retrieving business profile.' });
  }
};

exports.updateBusiness = async (req, res) => {
  const { id } = req.params;
  const { name, business_type, owner_name, phone, email, address, city, logo_url, opening_time, closing_time } = req.body;

  if (!name || !business_type || !owner_name || !phone || !email || !address || !city) {
    return res.status(400).json({ message: 'All required business fields must be filled.' });
  }

  try {
    const result = await db.query(
      `UPDATE businesses 
       SET name = $1, business_type = $2, owner_name = $3, phone = $4, email = $5, address = $6, city = $7, logo_url = $8, opening_time = $9, closing_time = $10 
       WHERE id = $11 RETURNING *`,
      [name, business_type, owner_name, phone, email, address, city, logo_url || '', opening_time || '09:00', closing_time || '22:00', id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Business profile not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update business error:', error);
    res.status(500).json({ message: 'Server error updating business profile.' });
  }
};
