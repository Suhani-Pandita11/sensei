// popup.js - CodeSensei Extension Popup Logic

const API_BASE_URL = 'http://localhost:8000';

// DOM Elements
const authView = document.getElementById('authView');
const dashboardView = document.getElementById('dashboardView');
const messageBox = document.getElementById('messageBox');

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');

const streakCount = document.getElementById('streakCount');
const xpCount = document.getElementById('xpCount');
const todayCount = document.getElementById('todayCount');
const totalCount = document.getElementById('totalCount');
const syncStatus = document.getElementById('syncStatus');
const syncHistoryList = document.getElementById('syncHistoryList');

const leetcodeBadge = document.getElementById('leetcodeBadge');
const gfgBadge = document.getElementById('gfgBadge');

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthStatus();
  setupEventListeners();
  startRealtimeUpdates();
});

// Check if user is authenticated
async function checkAuthStatus() {
  try {
    const { authToken, userId } = await chrome.storage.local.get(['authToken', 'userId']);
    
    if (authToken && userId) {
      showDashboard();
      await loadDashboardData();
    } else {
      showAuthView();
    }
  } catch (error) {
    console.error('Error checking auth status:', error);
    showAuthView();
  }
}

// Show authentication view
function showAuthView() {
  authView.classList.remove('hidden');
  dashboardView.classList.add('hidden');
}

// Show dashboard view
function showDashboard() {
  authView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
}

// Setup event listeners
function setupEventListeners() {
  loginBtn.addEventListener('click', handleLogin);
  logoutBtn.addEventListener('click', handleLogout);
  
  // Allow Enter key to submit login
  passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleLogin();
  });
}

// Handle login
async function handleLogin() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage('Please enter both email and password', 'error');
    return;
  }

  // Show loading state
  loginBtn.innerHTML = 'Logging in...<span class="loading"></span>';
  loginBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || data.message || 'Login failed');
    }

    // Get user ID from /auth/me endpoint
    const userResponse = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${data.access_token}`
      }
    });

    if (!userResponse.ok) {
      throw new Error('Failed to get user info');
    }

    const userData = await userResponse.json();

    // Store auth data
    await chrome.storage.local.set({
      authToken: data.access_token,
      userId: userData.id,
      userEmail: email
    });

    showMessage('Login successful! 🎉', 'success');
    
    // Reset form
    emailInput.value = '';
    passwordInput.value = '';

    // Switch to dashboard
    setTimeout(() => {
      showDashboard();
      loadDashboardData();
    }, 1000);

  } catch (error) {
    showMessage(error.message, 'error');
  } finally {
    loginBtn.innerHTML = 'Login to CodeSensei';
    loginBtn.disabled = false;
  }
}

// Handle logout
async function handleLogout() {
  if (!confirm('Are you sure you want to logout?')) return;

  await chrome.storage.local.remove(['authToken', 'userId', 'userEmail']);
  
  showMessage('Logged out successfully', 'success');
  setTimeout(() => {
    showAuthView();
    clearDashboardData();
  }, 1000);
}

// Load dashboard data
async function loadDashboardData() {
  try {
    const { authToken, userId } = await chrome.storage.local.get(['authToken', 'userId']);

    if (!authToken || !userId) {
      showAuthView();
      return;
    }

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Token expired
        await handleLogout();
        showMessage('Session expired. Please login again.', 'error');
        return;
      }
      throw new Error('Failed to load stats');
    }

    const stats = await response.json();
    
    // Calculate problems solved today and total from problems collection
    // For now, we'll set defaults and could enhance later with a dedicated endpoint
    const problemsStats = await getProblemsStats(authToken, userId);
    stats.problemsSolvedToday = problemsStats.today || 0;
    stats.totalProblemsSolved = problemsStats.total || 0;
    
    updateDashboard(stats);
    await loadSyncHistory();

  } catch (error) {
    console.error('Error loading dashboard:', error);
    syncStatus.textContent = 'Error';
    syncStatus.style.color = '#ef4444';
  }
}

// Update dashboard with stats
function updateDashboard(stats) {
  streakCount.textContent = stats.streak || 0;
  xpCount.textContent = stats.xp || 0;
  todayCount.textContent = stats.problemsSolvedToday || 0;
  totalCount.textContent = stats.totalProblemsSolved || 0;
  syncStatus.textContent = 'Connected';
  syncStatus.style.color = '#10b981';

  // Update platform badges (if available in stats)
  if (stats.platforms) {
    if (stats.platforms.leetcode) {
      leetcodeBadge.classList.add('active');
    }
    if (stats.platforms.geeksforgeeks) {
      gfgBadge.classList.add('active');
    }
  }
}

// Get problems stats (today and total)
async function getProblemsStats(authToken, userId) {
  try {
    // Query problems collection - for now return defaults
    // TODO: Create a dedicated endpoint for this
    return { today: 0, total: 0 };
  } catch (error) {
    console.error('Error getting problems stats:', error);
    return { today: 0, total: 0 };
  }
}

// Load sync history
async function loadSyncHistory() {
  try {
    const { authToken } = await chrome.storage.local.get(['authToken']);

    const response = await fetch(`${API_BASE_URL}/sync/history?limit=5`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (!response.ok) throw new Error('Failed to load history');

    const history = await response.json();
    displaySyncHistory(history);

  } catch (error) {
    console.error('Error loading sync history:', error);
  }
}

// Display sync history
function displaySyncHistory(history) {
  if (!history || history.length === 0) {
    syncHistoryList.innerHTML = '<p style="text-align: center; color: #6b8e23; font-size: 12px;">No submissions yet</p>';
    return;
  }

  syncHistoryList.innerHTML = history.map(item => `
    <div class="sync-item">
      <div class="sync-item-title">${item.problemTitle}</div>
      <div class="sync-item-meta">
        ${item.platform} • ${formatTimeAgo(item.timestamp)}
      </div>
    </div>
  `).join('');
}

// Clear dashboard data
function clearDashboardData() {
  streakCount.textContent = '0';
  xpCount.textContent = '0';
  todayCount.textContent = '0';
  totalCount.textContent = '0';
  syncStatus.textContent = 'Disconnected';
  syncStatus.style.color = '#cbd5e0';
  leetcodeBadge.classList.remove('active');
  gfgBadge.classList.remove('active');
  syncHistoryList.innerHTML = '<p style="text-align: center; color: #6b8e23; font-size: 12px;">No submissions yet</p>';
}

// Show message to user
function showMessage(text, type = 'success') {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
  messageBox.classList.remove('hidden');

  setTimeout(() => {
    messageBox.classList.add('hidden');
  }, 4000);
}

// Format timestamp to relative time
function formatTimeAgo(timestamp) {
  const now = Date.now();
  const diff = now - timestamp;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

// Start realtime updates
function startRealtimeUpdates() {
  // Refresh dashboard every 30 seconds
  setInterval(async () => {
    const { authToken } = await chrome.storage.local.get(['authToken']);
    if (authToken && !dashboardView.classList.contains('hidden')) {
      await loadDashboardData();
    }
  }, 30000);
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'SUBMISSION_SYNCED') {
    // Update dashboard with new submission - refresh stats to get updated streak and XP
    loadDashboardData();
    showMessage('New submission synced! 🔥', 'success');
  }
  
  if (request.type === 'SYNC_ERROR') {
    showMessage('Sync failed. Please check your connection.', 'error');
  }
  
  return true; // Indicate async response
});