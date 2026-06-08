window.appState = { user: null };

async function apiRequest(url, method = 'GET', data = null, isForm = false) {
  const options = { method, credentials: 'include', headers: {} };
  if (data && !isForm) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  if (isForm && data) {
    options.body = data;
  }
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.message || 'Request failed');
  }
  return body;
}

function showAlert(selector, message, type = 'error') {
  const element = typeof selector === 'string' ? document.querySelector(selector) : selector;
  if (!element) return;
  element.textContent = message;
  element.className = `alert show ${type}`;
  setTimeout(() => element.classList.remove('show'), 5000);
}

function setNavActive() {
  const links = document.querySelectorAll('.nav-menu a');
  const currentPath = window.location.pathname;
  links.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === currentPath);
  });
}

function setupNav() {
  const authButtons = document.getElementById('authButtons');
  if (!authButtons) return;
  if (window.appState.user) {
    const dashboardPath = window.appState.user.role === 'coordinator' ? '/coordinator_dashboard.html' : '/student_dashboard.html';
    authButtons.innerHTML = `
      <a class="button button-secondary" href="${dashboardPath}">Dashboard</a>
      <button class="button button-primary" id="logoutButton">Logout</button>
    `;
    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
      logoutButton.addEventListener('click', async () => {
        await apiRequest('/api/auth/logout', 'POST');
        window.location.href = '/';
      });
    }
  } else {
    authButtons.innerHTML = `
      <a class="button button-secondary" href="/login.html">Login</a>
      <a class="button button-primary" href="/register.html">Register</a>
    `;
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

async function loadProfile() {
  try {
    const profile = await apiRequest('/api/auth/profile');
    window.appState.user = profile;
  } catch (_) {
    window.appState.user = null;
  }
  setupNav();
  setNavActive();
}

window.addEventListener('DOMContentLoaded', () => {
  window.appReady = loadProfile();
  setNavActive();
});
