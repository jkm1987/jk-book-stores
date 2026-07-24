const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { completeSale, getSaleById } = require('../controllers/salesController');

router.post('/', auth, completeSale);
router.get('/:id', auth, getSaleById);

module.exports = router;