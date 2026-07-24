const API_URL = 'http://localhost:5000/api';

// Function to retrieve Auth Headers & enforce page protection
function getAuthHeaders() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
  }
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
}

// Logout Function
function logout() {
  if (confirm('Are you sure you want to log out?')) {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.href = 'login.html';
  }
}

// Automatically redirect to login if no token exists on protected pages
if (!window.location.pathname.includes('login.html')) {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
  }
}