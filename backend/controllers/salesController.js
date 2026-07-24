const { readData, writeData } = require('../config/db');

exports.completeSale = (req, res) => {
  try {
    const { customerName, customerPhone, items, totalAmount } = req.body;
    const db = readData();

    // Deduct stock for each item sold
    for (let item of items) {
      const book = db.books.find(b => b._id === item.bookId);
      if (book) {
        book.stock = Math.max(0, book.stock - item.quantity);
      }
    }

    const newSale = {
      _id: 'SALE_' + Date.now(),
      customerName,
      customerPhone,
      items,
      totalAmount,
      paymentMethod: 'QR Code Scan',
      paymentStatus: 'COMPLETED',
      createdAt: new Date().toISOString()
    };

    db.sales.push(newSale);
    writeData(db);

    res.status(201).json({ saleId: newSale._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSaleById = (req, res) => {
  try {
    const db = readData();
    const sale = db.sales.find(s => s._id === req.params.id);

    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};