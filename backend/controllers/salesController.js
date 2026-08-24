const { readData, writeData } = require('../config/db');

exports.completeSale = (req, res) => {
  try {
    const { customerName, customerPhone, customerAddress, items, subtotal, gstAmount, cstAmount, totalAmount } = req.body;
    const db = readData();

    // Deduct stock for each item sold
    for (let item of items) {
      const book = db.books.find(b => b._id === item.bookId);
      if (book) {
        book.stock = Math.max(0, book.stock - item.quantity);
      }
    }

    const calculatedSubtotal = subtotal !== undefined ? subtotal : items.reduce((sum, i) => sum + (i.subtotal || i.price * i.quantity), 0);
    const calculatedGst = gstAmount !== undefined ? gstAmount : calculatedSubtotal * 0.05;
    const calculatedCst = cstAmount !== undefined ? cstAmount : calculatedSubtotal * 0.02;
    const calculatedTotal = totalAmount !== undefined ? totalAmount : (calculatedSubtotal + calculatedGst + calculatedCst);

    const newSale = {
      _id: 'SALE_' + Date.now(),
      customerName,
      customerPhone,
      customerAddress: customerAddress || 'N/A',
      items,
      subtotal: calculatedSubtotal,
      gstAmount: calculatedGst,
      cstAmount: calculatedCst,
      totalAmount: calculatedTotal,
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

exports.getAllSales = (req, res) => {
  try {
    const db = readData();
    const sales = (db.sales || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sales);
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