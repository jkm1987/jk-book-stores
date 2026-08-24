async function handleLogin() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    
    // Redirect to Inventory Page first
    window.location.href = 'inventory.html'; 
  } else {
    alert(data.message);
  }
}

async function handleSignup() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const res = await fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  alert(data.message);
}

function openResetModal() {
  const modal = document.getElementById('resetModal');
  if (modal) {
    // Autofill username if entered in login box
    const loginUser = document.getElementById('username').value;
    if (loginUser) {
      document.getElementById('resetUsername').value = loginUser;
    }
    modal.style.display = 'flex';
  }
}

function closeResetModal() {
  const modal = document.getElementById('resetModal');
  if (modal) {
    modal.style.display = 'none';
    document.getElementById('resetUsername').value = '';
    document.getElementById('resetNewPassword').value = '';
    document.getElementById('resetConfirmPassword').value = '';
  }
}

async function handleResetPassword() {
  const username = document.getElementById('resetUsername').value.trim();
  const newPassword = document.getElementById('resetNewPassword').value;
  const confirmPassword = document.getElementById('resetConfirmPassword').value;

  if (!username || !newPassword) {
    alert('Please fill in all fields');
    return;
  }

  if (newPassword !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, newPassword })
    });
    const data = await res.json();
    alert(data.message);
    if (res.ok) {
      closeResetModal();
    }
  } catch (err) {
    alert('Failed to reset password: ' + err.message);
  }
}