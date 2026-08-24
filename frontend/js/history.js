window.onload = loadSalesHistory;

async function loadSalesHistory() {
  try {
    const res = await fetch(`${API_URL}/sales`, { headers: getAuthHeaders() });
    if (!res.ok) {
      const tbody = document.getElementById('historyTable');
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:red;">Failed to load sales history.</td></tr>';
      return;
    }

    const sales = await res.json();
    const tbody = document.getElementById('historyTable');
    if (!sales || sales.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No sales records found.</td></tr>';
      return;
    }

    tbody.innerHTML = sales.map(s => `
      <tr>
        <td>${new Date(s.createdAt).toLocaleString()}</td>
        <td><code>${s._id}</code></td>
        <td>${s.customerName || 'N/A'}</td>
        <td>${s.customerPhone || 'N/A'}</td>
        <td><strong>₹${Number(s.totalAmount || 0).toFixed(2)}</strong></td>
        <td>
          <a href="receipt.html?id=${s._id}&type=customer" class="btn btn-success" style="padding: 5px 10px; font-size: 12px;">Customer Receipt</a>
          <a href="receipt.html?id=${s._id}&type=store" class="btn" style="padding: 5px 10px; font-size: 12px; background: #6c757d;">Store Copy</a>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    const tbody = document.getElementById('historyTable');
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red;">Error: ${err.message}</td></tr>`;
  }
}