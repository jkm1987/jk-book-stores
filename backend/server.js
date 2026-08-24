const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend static files
const frontendPath = path.join(__dirname, '../frontend');
app.use('/frontend', express.static(frontendPath));

// Redirect root to login page
app.get('/', (req, res) => {
  res.redirect('/frontend/pages/login.html');
});

// Load Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/books', require('./routes/inventoryRoutes'));
app.use('/api/sales', require('./routes/salesRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Application accessible at http://localhost:${PORT}`);
  console.log('Local JSON storage initialized.');
});