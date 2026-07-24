const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Load Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/books', require('./routes/inventoryRoutes'));
app.use('/api/sales', require('./routes/salesRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Local JSON storage initialized (No MongoDB needed).');
});