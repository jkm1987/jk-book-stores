let currentSale = null;

window.onload = async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const saleId = urlParams.get('id');
  const type = urlParams.get('type') || 'customer';

  const res = await fetch(`${API_URL}/sales/${saleId}`, { headers: getAuthHeaders() });
  currentSale = await res.json();

  switchReceipt(type);
};

function switchReceipt(type) {
  if (!currentSale) return;

  const custTab = document.getElementById('custTab');
  const storeTab = document.getElementById('storeTab');

  if (type === 'customer') {
    custTab.classList.add('active');
    storeTab.classList.remove('active');
    document.getElementById('receiptTypeHeader').innerText = '*** CUSTOMER RECEIPT ***';
    document.getElementById('receiptFooter').innerText = 'Thank you for shopping at JK BOOK STORES!';
  } else {
    storeTab.classList.add('active');
    custTab.classList.remove('active');
    document.getElementById('receiptTypeHeader').innerText = '*** STORE COPY (INTERNAL RECORD) ***';
    document.getElementById('receiptFooter').innerText = 'Verified Transaction - Store Copy';
  }

  const itemsSubtotal = (currentSale.items || []).reduce((sum, i) => sum + (i.subtotal || i.price * i.quantity), 0);
  const subtotal = currentSale.subtotal !== undefined ? currentSale.subtotal : (itemsSubtotal || currentSale.totalAmount);
  const gst = currentSale.gstAmount !== undefined ? currentSale.gstAmount : (subtotal * 0.05);
  const cst = currentSale.cstAmount !== undefined ? currentSale.cstAmount : (subtotal * 0.02);


  document.getElementById('receiptInfo').innerHTML = `
    <p><strong>Receipt ID:</strong> ${currentSale._id}</p>
    <p><strong>Customer Name:</strong> ${currentSale.customerName}</p>
    <p><strong>Phone:</strong> ${currentSale.customerPhone}</p>
    <p><strong>Address:</strong> ${currentSale.customerAddress || 'N/A'}</p>
    <p><strong>Date:</strong> ${new Date(currentSale.createdAt).toLocaleString()}</p>
    <p><strong>Payment Method:</strong> ${currentSale.paymentMethod}</p>
  `;

  document.getElementById('receiptItems').innerHTML = currentSale.items.map(i => `
    <tr>
      <td>${i.title}</td>
      <td>${i.quantity}</td>
      <td>₹${i.price}</td>
      <td>₹${i.subtotal.toFixed(2)}</td>
    </tr>
  `).join('');

  document.getElementById('receiptTotal').innerHTML = `
    <div style="font-size: 14px; font-weight: normal; margin-bottom: 8px; border-top: 1px solid #ccc; padding-top: 8px;">
      Subtotal: ₹${subtotal.toFixed(2)}<br>
      GST (5%): ₹${gst.toFixed(2)}<br>
      CST (2%): ₹${cst.toFixed(2)}
    </div>
    <div style="font-size: 18px; color: #2c3e50;">
      <strong>Grand Total: ₹${currentSale.totalAmount.toFixed(2)}</strong>
    </div>
  `;
}