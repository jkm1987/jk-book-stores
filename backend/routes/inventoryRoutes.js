const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getBooks, addBook, updateStock, deleteBook } = require('../controllers/inventoryController');

router.get('/', auth, getBooks);
router.post('/', auth, addBook);
router.put('/:id', auth, updateStock);
router.delete('/:id', auth, deleteBook);

module.exports = router;