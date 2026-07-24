const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'data.json');

// Default initial data if data.json doesn't exist
const initialData = {
  users: [],
  books: [
    { _id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', price: 299, stock: 15 },
    { _id: '2', title: 'To Kill a Mockingbird', author: 'Harper Lee', price: 350, stock: 10 }
  ],
  sales: []
};

const readData = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
  }
  const fileContent = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(fileContent);
};

const writeData = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

module.exports = { readData, writeData };