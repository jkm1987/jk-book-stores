let allBooks = [];

window.onload = loadInventory;

async function loadInventory() {
  const res = await fetch(`${API_URL}/books`, { headers: getAuthHeaders() });
  allBooks = await res.json();
  renderTable(allBooks);
}

// Calculate Stock Status Badge
function getStockBadge(stock) {
  if (stock === 0) {
    return '<span class="badge badge-no">No Stock</span>';
  } else if (stock < 5) {
    return '<span class="badge badge-low">Low Stock</span>';
  } else if (stock < 15) {
    return '<span class="badge badge-med">Medium Stock</span>';
  } else {
    return '<span class="badge badge-ok">In Stock</span>';
  }
}

function renderTable(books) {
  const tbody = document.getElementById('inventoryTable');
  document.getElementById('totalBookCount').innerText = books.length;

  if (books.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No books found.</td></tr>';
    return;
  }

  tbody.innerHTML = books.map(b => `
    <tr>
      <td>${b.title}</td>
      <td>${b.author}</td>
      <td>₹${b.price}</td>
      <td><input type="number" id="stock-${b._id}" value="${b.stock}" min="0" style="width:70px;"></td>
      <td>${getStockBadge(b.stock)}</td>
      <td>
        <button class="btn" onclick="updateStock('${b._id}')">Update</button>
        <button class="btn btn-danger" onclick="deleteBook('${b._id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

// Real-time Search Filter
function filterBooks() {
  const query = document.getElementById('searchBox').value.toLowerCase().trim();
  const filtered = allBooks.filter(b => 
    b.title.toLowerCase().includes(query) || 
    b.author.toLowerCase().includes(query) ||
    (b._id && b._id.toLowerCase().includes(query))
  );
  renderTable(filtered);
}

async function addBook() {
  const title = document.getElementById('title').value;
  const author = document.getElementById('author').value;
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

  // Clear inputs
  document.getElementById('title').value = '';
  document.getElementById('author').value = '';
  document.getElementById('price').value = '';
  document.getElementById('stock').value = '';

  loadInventory();
}

async function updateStock(id) {
  const newStock = parseInt(document.getElementById(`stock-${id}`).value);
  if (isNaN(newStock) || newStock < 0) return alert('Enter a valid stock quantity!');

  await fetch(`${API_URL}/books/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ stock: newStock })
  });

  loadInventory();
}

async function deleteBook(id) {
  if (confirm('Delete this book from inventory?')) {
    await fetch(`${API_URL}/books/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    loadInventory();
  }
}