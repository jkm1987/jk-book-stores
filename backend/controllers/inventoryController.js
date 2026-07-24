const { readData, writeData } = require('../config/db');

exports.getBooks = (req, res) => {
  try {
    const db = readData();
    res.json(db.books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addBook = (req, res) => {
  try {
    const { title, author, price, stock } = req.body;
    const db = readData();

    const newBook = {
      _id: Date.now().toString(),
      title,
      author,
      price: parseFloat(price),
      stock: parseInt(stock)
    };

    db.books.push(newBook);
    writeData(db);

    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStock = (req, res) => {
  try {
    const { stock } = req.body;
    const db = readData();

    const book = db.books.find(b => b._id === req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    book.stock = parseInt(stock);
    writeData(db);

    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBook = (req, res) => {
  try {
    const db = readData();
    db.books = db.books.filter(b => b._id !== req.params.id);
    writeData(db);

    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};