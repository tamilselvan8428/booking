const express = require('express');
const router = express.Router();
const businessController = require('../controllers/businessController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', businessController.getBusiness);
router.post('/', authMiddleware, businessController.createBusiness);
router.put('/:id', authMiddleware, businessController.updateBusiness);

module.exports = router;
