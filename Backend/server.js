const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
require('dotenv').config();

// Route Imports
const authRoutes = require('./routes/authRoutes');
const businessRoutes = require('./routes/businessRoutes');
const offerRoutes = require('./routes/offerRoutes');
const slotRoutes = require('./routes/slotRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Controller for extra routing binding
const slotController = require('./controllers/slotController');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Bind Swagger API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Base status route
app.get('/api/status', (req, res) => {
  res.json({ status: 'Online', time: new Date() });
});

// Register Routing Modules
app.use('/api/auth', authRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Multi-path mapping for Offer Slots to support both specifications:
// 1. GET /api/offers/{offerId}/slots
// 2. GET /api/slots/offer/{offerId}
app.get('/api/offers/:offerId/slots', slotController.getSlotsByOfferId);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error. Something went wrong on the server.' });
});

// Start listening
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});
