const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/smart_offer_booking';
const pool = new Pool({ connectionString });

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Seeding database...');
    
    // 1. Seed User (Admin)
    const userCheck = await client.query('SELECT * FROM users WHERE email = $1', ['admin@smartoffer.com']);
    let adminUserId;
    if (userCheck.rows.length === 0) {
      const passwordHash = await bcrypt.hash('Admin@123', 10);
      const insertUser = await client.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
        ['System Admin', 'admin@smartoffer.com', passwordHash, 'Admin']
      );
      adminUserId = insertUser.rows[0].id;
      console.log('Admin user seeded successfully!');
    } else {
      adminUserId = userCheck.rows[0].id;
      console.log('Admin user already exists.');
    }

    // 2. Seed Business
    const businessCheck = await client.query('SELECT * FROM businesses LIMIT 1');
    if (businessCheck.rows.length === 0) {
      const insertBusiness = await client.query(
        `INSERT INTO businesses (name, business_type, owner_name, phone, email, address, city, logo_url, opening_time, closing_time) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
        [
          'Apex Fitness Gym',
          'Gym',
          'John Doe',
          '+1234567890',
          'apexfitness@gym.com',
          '123 Fitness Ave, Midtown',
          'New York',
          'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=400',
          '06:00',
          '22:00'
        ]
      );
      const businessId = insertBusiness.rows[0].id;
      console.log('Default Business seeded successfully! ID:', businessId);

      // Seed a default offer for the business
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 1); // Yesterday
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 30); // 30 days from now

      const insertOffer = await client.query(
        `INSERT INTO offers (business_id, title, description, category, original_price, offer_price, discount_percentage, start_date, end_date, terms_and_conditions, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
        [
          businessId,
          'Afternoon Happy Hour Gym Pass',
          'Get access to our premium strength equipment and cardio zone during our low-peak hours.',
          'Gym Pass',
          499.00,
          99.00,
          80.00,
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0],
          'Only valid for the selected slot. Non-refundable. Limit 1 per customer.',
          'Active'
        ]
      );
      const offerId = insertOffer.rows[0].id;
      console.log('Default Gym Offer seeded successfully!');

      // Seed slots for the offer
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      // Slot 1: Today 3PM - 5PM
      await client.query(
        `INSERT INTO offer_slots (offer_id, slot_date, start_time, end_time, capacity, booked_count, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [offerId, today, '15:00', '17:00', 20, 2, 'Available']
      );

      // Slot 2: Tomorrow 3PM - 5PM
      await client.query(
        `INSERT INTO offer_slots (offer_id, slot_date, start_time, end_time, capacity, booked_count, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [offerId, tomorrowStr, '15:00', '17:00', 20, 0, 'Available']
      );

      // Slot 3: Tomorrow 5PM - 7PM
      await client.query(
        `INSERT INTO offer_slots (offer_id, slot_date, start_time, end_time, capacity, booked_count, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [offerId, tomorrowStr, '17:00', '19:00', 15, 0, 'Available']
      );

      console.log('Default Slots seeded successfully!');
    } else {
      console.log('Business data already exists.');
    }

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
