const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { completeSale, getAllSales, getSaleById } = require('../controllers/salesController');

router.post('/', auth, completeSale);
router.get('/', auth, getAllSales);
router.get('/:id', auth, getSaleById);

module.exports = router;