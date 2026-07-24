let booksList = [];
let cart = [];

window.onload = async () => {
  const res = await fetch(`${API_URL}/books`, { headers: getAuthHeaders() });
  booksList = await res.json();
  const select = document.getElementById('bookSelect');

  function getStockTag(stock) {
    if (stock === 0) return '🔴 NO STOCK';
    if (stock < 5) return '🟠 LOW STOCK';
    if (stock < 15) return '🟡 MEDIUM STOCK';
    return '🟢 IN STOCK';
  }

  select.innerHTML = booksList.map(b => 
    `<option value="${b._id}" ${b.stock === 0 ? 'disabled' : ''}>
      ${b.title} - ₹${b.price} (Qty: ${b.stock} - ${getStockTag(b.stock)})
    </option>`
  ).join('');
};

function addToCart() {
  const bookId = document.getElementById('bookSelect').value;
  const qty = parseInt(document.getElementById('bookQty').value);
  const book = booksList.find(b => b._id === bookId);

  if (!book || book.stock === 0) return alert('This book is out of stock!');
  if (qty > book.stock) return alert('Quantity exceeds available stock!');

  cart.push({ bookId: book._id, title: book.title, price: book.price, quantity: qty, subtotal: book.price * qty });
  renderCart();
}

function renderCart() {
  const tbody = document.getElementById('cartTable');
  tbody.innerHTML = cart.map(item => `<tr><td>${item.title}</td><td>₹${item.price}</td><td>${item.quantity}</td><td>₹${item.subtotal.toFixed(2)}</td></tr>`).join('');
  
  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const gst = subtotal * 0.05; // 5% GST
  const cst = subtotal * 0.02; // 2% CST
  const grandTotal = subtotal + gst + cst;

  document.getElementById('subTotal').innerText = subtotal.toFixed(2);
  document.getElementById('gstAmount').innerText = gst.toFixed(2);
  document.getElementById('cstAmount').innerText = cst.toFixed(2);
  document.getElementById('grandTotal').innerText = grandTotal.toFixed(2);
}

function openPaymentModal() {
  const phone = document.getElementById('custPhone').value;
  if (cart.length === 0) return alert('Cart is empty!');
  if (!document.getElementById('custName').value) return alert('Please enter customer name!');
  if (!phone || phone.length !== 10) return alert('Please enter a valid 10-digit phone number!');

  document.getElementById('modalTotal').innerText = document.getElementById('grandTotal').innerText;
  document.getElementById('payModal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('payModal').style.display = 'none';
}

async function completeSale() {
  const subtotal = parseFloat(document.getElementById('subTotal').innerText);
  const gstAmount = parseFloat(document.getElementById('gstAmount').innerText);
  const cstAmount = parseFloat(document.getElementById('cstAmount').innerText);
  const grandTotal = parseFloat(document.getElementById('grandTotal').innerText);

  const saleData = {
    customerName: document.getElementById('custName').value,
    customerPhone: document.getElementById('custPhone').value,
    customerAddress: document.getElementById('custAddress').value || 'N/A',
    items: cart,
    subtotal: subtotal,
    gstAmount: gstAmount,
    cstAmount: cstAmount,
    totalAmount: grandTotal
  };

  const res = await fetch(`${API_URL}/sales`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(saleData)
  });

  const data = await res.json();
  if (res.ok) {
    window.location.href = `receipt.html?id=${data.saleId}`;
  } else {
    alert(data.message);
  }
}