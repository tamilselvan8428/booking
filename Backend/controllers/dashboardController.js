const db = require('../config/db');

exports.getSummary = async (req, res) => {
  try {
    // 1. Total Offers
    const offersRes = await db.query('SELECT COUNT(*) FROM offers');
    const totalOffers = parseInt(offersRes.rows[0].count);

    // 2. Active Offers
    const activeOffersRes = await db.query("SELECT COUNT(*) FROM offers WHERE status = 'Active'");
    const activeOffers = parseInt(activeOffersRes.rows[0].count);

    // 3. Total Bookings
    const bookingsRes = await db.query('SELECT COUNT(*) FROM bookings');
    const totalBookings = parseInt(bookingsRes.rows[0].count);

    // 4. Today's Bookings
    const todayBookingsRes = await db.query('SELECT COUNT(*) FROM bookings WHERE DATE(created_at) = CURRENT_DATE');
    const todaysBookings = parseInt(todayBookingsRes.rows[0].count);

    // 5. Capacity Stats
    const capacityRes = await db.query('SELECT COALESCE(SUM(capacity), 0) as total_cap, COALESCE(SUM(booked_count), 0) as total_booked FROM offer_slots');
    const totalCapacity = parseInt(capacityRes.rows[0].total_cap);
    const bookedSeats = parseInt(capacityRes.rows[0].total_booked);
    const availableSeats = Math.max(0, totalCapacity - bookedSeats);

    // 6. Conversion Rate (Booked seats / Total capacity)
    const conversionRate = totalCapacity > 0 ? Math.round((bookedSeats / totalCapacity) * 100 * 100) / 100 : 0;

    // 7. Estimated Revenue
    const revenueRes = await db.query(`
      SELECT COALESCE(SUM(b.people_count * o.offer_price), 0) as total_revenue
      FROM bookings b
      JOIN offers o ON b.offer_id = o.id
      WHERE b.status != 'Cancelled'
    `);
    const estimatedRevenue = parseFloat(revenueRes.rows[0].total_revenue);

    res.json({
      totalOffers,
      activeOffers,
      totalBookings,
      todaysBookings,
      totalCapacity,
      bookedSeats,
      availableSeats,
      conversionRate,
      estimatedRevenue
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ message: 'Server error retrieving dashboard summary.' });
  }
};

exports.getCharts = async (req, res) => {
  try {
    // 1. Booking Trend (Last 7 Days)
    const trendRes = await db.query(`
      SELECT TO_CHAR(created_at, 'YYYY-MM-DD') as date, COUNT(*) as count 
      FROM bookings 
      GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD') 
      ORDER BY date ASC 
      LIMIT 7
    `);

    // 2. Offer Performance (Bookings by Offer Title)
    const performanceRes = await db.query(`
      SELECT o.title as name, COUNT(b.id) as bookings 
      FROM offers o 
      LEFT JOIN bookings b ON o.id = b.offer_id 
      GROUP BY o.title 
      ORDER BY bookings DESC 
      LIMIT 5
    `);

    // 3. Category Distribution (Offer Counts)
    const categoryRes = await db.query(`
      SELECT category as name, COUNT(*) as value 
      FROM offers 
      GROUP BY category
    `);

    // 4. Notifications List (Recent 15 logs)
    const notificationsRes = await db.query(`
      SELECT * FROM mock_notifications 
      ORDER BY sent_at DESC 
      LIMIT 15
    `);

    res.json({
      bookingTrend: trendRes.rows,
      offerPerformance: performanceRes.rows,
      categoryDistribution: categoryRes.rows,
      recentNotifications: notificationsRes.rows
    });
  } catch (error) {
    console.error('Get charts error:', error);
    res.status(500).json({ message: 'Server error retrieving dashboard charts.' });
  }
};
