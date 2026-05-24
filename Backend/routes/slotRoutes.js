const express = require('express');
const router = express.Router();
const slotController = require('../controllers/slotController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', slotController.getSlots);
router.get('/offer/:offerId', slotController.getSlotsByOfferId);
router.post('/', authMiddleware, slotController.createSlot);
router.put('/:id', authMiddleware, slotController.updateSlot);
router.delete('/:id', authMiddleware, slotController.deleteSlot);

module.exports = router;
