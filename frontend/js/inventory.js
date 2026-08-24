let allBooks = [];
let currentFilter = 'all';
let currentRestockId = null;

window.onload = loadInventory;

async function loadInventory() {
  const res = await fetch(`${API_URL}/books`, { headers: getAuthHeaders() });
  allBooks = await res.json();
  updateDashboard(allBooks);
  applyFilters();
}

// Calculate Stock Status Badge based on strict rules:
// 0: No Stock, < 10: Low Stock, >= 10: Available
function getStockBadge(stock) {
  if (stock === 0) {
    return '<span class="badge badge-no">🔴 No Stock</span>';
  } else if (stock < 10) {
    return '<span class="badge badge-low">🟠 Low Stock</span>';
  } else {
    return '<span class="badge badge-ok">🟢 Available</span>';
  }
}

function updateDashboard(books) {
  const totalTitles = books.length;
  const totalQty = books.reduce((sum, b) => sum + (b.stock || 0), 0);
  const lowStock = books.filter(b => b.stock > 0 && b.stock < 10).length;
  const noStock = books.filter(b => b.stock === 0).length;

  document.getElementById('statTotalTitles').innerText = totalTitles;
  document.getElementById('statTotalQty').innerText = totalQty;
  document.getElementById('statLowStock').innerText = lowStock;
  document.getElementById('statNoStock').innerText = noStock;

  const alertBanner = document.getElementById('restockAlert');
  const alertText = document.getElementById('restockAlertText');
  if (noStock > 0 || lowStock > 0) {
    alertText.innerText = `⚠️ Stock Alert: ${noStock} title(s) out of stock and ${lowStock} title(s) low in stock (<10). Order new stock below.`;
    alertBanner.style.display = 'flex';
  } else {
    alertBanner.style.display = 'none';
  }
}

function filterStock(type) {
  currentFilter = type;
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`filter-${type}`);
  if (activeBtn) activeBtn.classList.add('active');
  applyFilters();
}

function applyFilters() {
  const query = document.getElementById('searchBox').value.toLowerCase().trim();
  let filtered = allBooks.filter(b => 
    b.title.toLowerCase().includes(query) || 
    b.author.toLowerCase().includes(query) ||
    (b._id && b._id.toLowerCase().includes(query))
  );

  if (currentFilter === 'no') {
    filtered = filtered.filter(b => b.stock === 0);
  } else if (currentFilter === 'low') {
    filtered = filtered.filter(b => b.stock > 0 && b.stock < 10);
  } else if (currentFilter === 'ok') {
    filtered = filtered.filter(b => b.stock >= 10);
  }

  renderTable(filtered);
}

function filterBooks() {
  applyFilters();
}

function renderTable(books) {
  const tbody = document.getElementById('inventoryTable');

  if (books.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No matching books found.</td></tr>';
    return;
  }

  tbody.innerHTML = books.map(b => `
    <tr>
      <td><strong>${b.title}</strong></td>
      <td>${b.author}</td>
      <td>₹${Number(b.price).toFixed(2)}</td>
      <td>
        <div style="display: flex; align-items: center; gap: 5px;">
          <button class="stock-btn" onclick="changeStock('${b._id}', -1)">-</button>
          <input type="number" id="stock-${b._id}" value="${b.stock}" min="0" onchange="updateStockDirect('${b._id}')" style="width:55px; text-align:center; padding: 4px; border: 1px solid #ccc; border-radius: 4px;">
          <button class="stock-btn" onclick="changeStock('${b._id}', 1)">+</button>
        </div>
      </td>
      <td>${getStockBadge(b.stock)}</td>
      <td>
        <button class="btn btn-success" style="padding: 5px 10px; font-size: 12px;" onclick="openRestockModal('${b._id}')">📦 + Restock</button>
        <button class="btn" style="padding: 5px 10px; font-size: 12px; background: #3498db;" onclick="openEditModal('${b._id}')">✏️ Edit</button>
        <button class="btn btn-danger" style="padding: 5px 10px; font-size: 12px;" onclick="deleteBook('${b._id}')">🗑️ Delete</button>
      </td>
    </tr>
  `).join('');
}

async function addBook() {
  const title = document.getElementById('title').value.trim();
  const author = document.getElementById('author').value.trim();
  const price = parseFloat(document.getElementById('price').value);
  const stock = parseInt(document.getElementById('stock').value);

  if (!title || !author || isNaN(price) || isNaN(stock)) {
    return alert('Please fill in all book details correctly!');
  }

  await fetch(`${API_URL}/books`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ title, author, price, stock })
  });

  document.getElementById('title').value = '';
  document.getElementById('author').value = '';
  document.getElementById('price').value = '';
  document.getElementById('stock').value = '';

  loadInventory();
}

async function changeStock(id, delta) {
  const book = allBooks.find(b => b._id === id);
  if (!book) return;
  const newStock = Math.max(0, (book.stock || 0) + delta);

  await fetch(`${API_URL}/books/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ stock: newStock })
  });

  loadInventory();
}

async function updateStockDirect(id) {
  const input = document.getElementById(`stock-${id}`);
  const newStock = parseInt(input.value);
  if (isNaN(newStock) || newStock < 0) return alert('Enter a valid stock quantity!');

  await fetch(`${API_URL}/books/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ stock: newStock })
  });

  loadInventory();
}

// --- Restock Modal logic ---
function openRestockModal(id) {
  const book = allBooks.find(b => b._id === id);
  if (!book) return;

  currentRestockId = id;
  document.getElementById('restockBookTitle').innerText = book.title;
  document.getElementById('restockCurrentStock').innerText = book.stock;
  document.getElementById('restockQtyInput').value = 10;
  document.getElementById('restockModal').style.display = 'flex';
}

function setRestockQty(qty) {
  document.getElementById('restockQtyInput').value = qty;
}

function closeRestockModal() {
  document.getElementById('restockModal').style.display = 'none';
  currentRestockId = null;
}

async function confirmRestock() {
  if (!currentRestockId) return;
  const addQty = parseInt(document.getElementById('restockQtyInput').value);
  if (isNaN(addQty) || addQty <= 0) return alert('Please enter a valid restock quantity!');

  await fetch(`${API_URL}/books/${currentRestockId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ addStock: addQty })
  });

  closeRestockModal();
  loadInventory();
}

// --- Edit Modal logic ---
function openEditModal(id) {
  const book = allBooks.find(b => b._id === id);
  if (!book) return;

  document.getElementById('editBookId').value = book._id;
  document.getElementById('editTitle').value = book.title;
  document.getElementById('editAuthor').value = book.author;
  document.getElementById('editPrice').value = book.price;
  document.getElementById('editStock').value = book.stock;
  document.getElementById('editModal').style.display = 'flex';
}

function closeEditModal() {
  document.getElementById('editModal').style.display = 'none';
}

async function saveBookEdit() {
  const id = document.getElementById('editBookId').value;
  const title = document.getElementById('editTitle').value.trim();
  const author = document.getElementById('editAuthor').value.trim();
  const price = parseFloat(document.getElementById('editPrice').value);
  const stock = parseInt(document.getElementById('editStock').value);

  if (!title || !author || isNaN(price) || isNaN(stock)) {
    return alert('Please enter valid book details!');
  }

  await fetch(`${API_URL}/books/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ title, author, price, stock })
  });

  closeEditModal();
  loadInventory();
}

async function deleteBook(id) {
  if (confirm('Delete this book from inventory?')) {
    await fetch(`${API_URL}/books/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    loadInventory();
  }
}