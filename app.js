/**
 * IDAM Core - Identity and Access Management System
 * Handles user provisioning, role management, permission mapping, and audit logging
 */

// ============================================================================
// DATA MODELS & STATE MANAGEMENT
// ============================================================================

// In-memory data store (mimics backend database)
const state = {
  users: [
    { id: 1, name: 'Alice', email: 'alice@example.com', roles: [1], status: 'active' },
    { id: 2, name: 'Bob', email: 'bob@example.com', roles: [2], status: 'active' },
    { id: 3, name: 'Charlie', email: 'charlie@example.com', roles: [3], status: 'active' }
  ],
  roles: [
    { id: 1, name: 'Admin', permissions: [1, 2, 3, 4, 5, 6] },
    { id: 2, name: 'Manager', permissions: [1, 2, 3] },
    { id: 3, name: 'Viewer', permissions: [1] }
  ],
  permissions: [
    { id: 1, name: 'user:read', description: 'View users' },
    { id: 2, name: 'user:add', description: 'Add users' },
    { id: 3, name: 'user:update', description: 'Update users' },
    { id: 4, name: 'user:delete', description: 'Delete users' },
    { id: 5, name: 'role:manage', description: 'Manage roles' },
    { id: 6, name: 'audit:read', description: 'View audit logs' }
  ],
  auditLogs: [
    {
      id: 1,
      actor: 'Alice',
      action: 'user:add',
      target: 'Bob',
      context: { ip: '192.168.1.10', location: 'IN' },
      timestamp: '2025-11-02T10:10:00Z'
    },
    {
      id: 2,
      actor: 'Bob',
      action: 'user:update',
      target: 'Charlie',
      context: { ip: '192.168.1.20', location: 'IN' },
      timestamp: '2025-11-02T10:15:00Z'
    }
  ],
  currentUser: { name: 'Admin User', role: 'Administrator' },
  nextUserId: 4,
  nextRoleId: 4,
  nextAuditId: 3
};

// ============================================================================
// API SIMULATION LAYER (RESTful API endpoints)
// ============================================================================

const API = {
  // User APIs
  users: {
    getAll: () => Promise.resolve([...state.users]),
    getById: (id) => Promise.resolve(state.users.find(u => u.id === id)),
    create: (userData) => {
      const newUser = { id: state.nextUserId++, ...userData };
      state.users.push(newUser);
      API.audit.log('Admin User', 'user:add', newUser.name);
      return Promise.resolve(newUser);
    },
    update: (id, userData) => {
      const index = state.users.findIndex(u => u.id === id);
      if (index !== -1) {
        state.users[index] = { ...state.users[index], ...userData };
        API.audit.log('Admin User', 'user:update', state.users[index].name);
        return Promise.resolve(state.users[index]);
      }
      return Promise.reject(new Error('User not found'));
    },
    delete: (id) => {
      const user = state.users.find(u => u.id === id);
      if (user) {
        state.users = state.users.filter(u => u.id !== id);
        API.audit.log('Admin User', 'user:delete', user.name);
        return Promise.resolve(true);
      }
      return Promise.reject(new Error('User not found'));
    }
  },

  // Role APIs
  roles: {
    getAll: () => Promise.resolve([...state.roles]),
    getById: (id) => Promise.resolve(state.roles.find(r => r.id === id)),
    create: (roleData) => {
      const newRole = { id: state.nextRoleId++, ...roleData };
      state.roles.push(newRole);
      API.audit.log('Admin User', 'role:manage', `Created role: ${newRole.name}`);
      return Promise.resolve(newRole);
    },
    update: (id, roleData) => {
      const index = state.roles.findIndex(r => r.id === id);
      if (index !== -1) {
        state.roles[index] = { ...state.roles[index], ...roleData };
        API.audit.log('Admin User', 'role:manage', `Updated role: ${state.roles[index].name}`);
        return Promise.resolve(state.roles[index]);
      }
      return Promise.reject(new Error('Role not found'));
    },
    delete: (id) => {
      const role = state.roles.find(r => r.id === id);
      if (role) {
        state.roles = state.roles.filter(r => r.id !== id);
        API.audit.log('Admin User', 'role:manage', `Deleted role: ${role.name}`);
        return Promise.resolve(true);
      }
      return Promise.reject(new Error('Role not found'));
    }
  },

  // Permission APIs
  permissions: {
    getAll: () => Promise.resolve([...state.permissions])
  },

  // Audit Log APIs
  audit: {
    getAll: () => Promise.resolve([...state.auditLogs]),
    log: (actor, action, target, context = {}) => {
      const logEntry = {
        id: state.nextAuditId++,
        actor,
        action,
        target,
        context: { ip: '192.168.1.100', location: 'IN', ...context },
        timestamp: new Date().toISOString()
      };
      state.auditLogs.unshift(logEntry);
      return Promise.resolve(logEntry);
    }
  }
};

// ============================================================================
// UI RENDERING FUNCTIONS
// ============================================================================

/**
 * Update dashboard statistics
 */
function updateDashboardStats() {
  document.getElementById('totalUsers').textContent = state.users.length;
  document.getElementById('totalRoles').textContent = state.roles.length;
  document.getElementById('activeUsers').textContent = state.users.filter(u => u.status === 'active').length;
  document.getElementById('totalLogs').textContent = state.auditLogs.length;
}

/**
 * Render activity chart using Chart.js
 */
function renderActivityChart() {
  const ctx = document.getElementById('activityChart');
  if (!ctx) return;

  // Count actions by type
  const actionCounts = {};
  state.auditLogs.forEach(log => {
    actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
  });

  const chartData = {
    labels: Object.keys(actionCounts),
    datasets: [{
      label: 'Actions',
      data: Object.values(actionCounts),
      backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545'],
      borderWidth: 0
    }]
  };

  new Chart(ctx, {
    type: 'bar',
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      }
    }
  });
}

/**
 * Render recent activities on dashboard
 */
function renderRecentActivities() {
  const container = document.getElementById('recentActivities');
  if (!container) return;

  const recentLogs = state.auditLogs.slice(0, 5);
  
  container.innerHTML = recentLogs.map(log => {
    const iconClass = log.action.includes('add') ? 'success' : 
                      log.action.includes('delete') ? 'warning' : 'info';
    const icon = log.action.includes('user') ? 'fa-user' : 'fa-shield-alt';
    
    return `
      <div class="activity-item">
        <div class="activity-icon ${iconClass}">
          <i class="fas ${icon}"></i>
        </div>
        <div class="activity-content">
          <div class="activity-title">
            <strong>${log.actor}</strong> performed <strong>${log.action}</strong> on <strong>${log.target}</strong>
          </div>
          <div class="activity-time">${new Date(log.timestamp).toLocaleString()}</div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Render users table
 */
function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  tbody.innerHTML = state.users.map(user => {
    const userRoles = user.roles.map(roleId => {
      const role = state.roles.find(r => r.id === roleId);
      return role ? `<span class="role-badge">${role.name}</span>` : '';
    }).join('');

    const statusClass = user.status === 'active' ? 'active' : 'inactive';

    return `
      <tr>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${userRoles}</td>
        <td><span class="status-badge ${statusClass}">${user.status}</span></td>
        <td>
          <div class="action-buttons">
            <button class="action-btn edit" onclick="editUser(${user.id})" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="deleteUser(${user.id})" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Render roles grid
 */
function renderRolesGrid() {
  const grid = document.getElementById('rolesGrid');
  if (!grid) return;

  grid.innerHTML = state.roles.map(role => {
    const rolePermissions = role.permissions.map(permId => {
      const perm = state.permissions.find(p => p.id === permId);
      return perm ? `<span class="permission-tag"><i class="fas fa-check"></i> ${perm.name}</span>` : '';
    }).join('');

    return `
      <div class="role-card">
        <div class="role-card-header">
          <h3 class="role-card-title">${role.name}</h3>
          <div class="role-card-actions">
            <button class="action-btn edit" onclick="editRole(${role.id})" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="deleteRole(${role.id})" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="role-card-body">
          <div class="permission-list">
            ${rolePermissions}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Render audit logs table
 */
function renderAuditTable(logs = state.auditLogs) {
  const tbody = document.getElementById('auditTableBody');
  if (!tbody) return;

  tbody.innerHTML = logs.map(log => `
    <tr>
      <td>${new Date(log.timestamp).toLocaleString()}</td>
      <td>${log.actor}</td>
      <td><span class="role-badge">${log.action}</span></td>
      <td>${log.target}</td>
      <td>
        <span class="role-badge">IP: ${log.context.ip}</span>
        <span class="role-badge">Location: ${log.context.location}</span>
      </td>
    </tr>
  `).join('');
}

// ============================================================================
// USER MANAGEMENT FUNCTIONS
// ============================================================================

function openUserModal(userId = null) {
  const modal = document.getElementById('userModal');
  const title = document.getElementById('userModalTitle');
  const form = document.getElementById('userForm');
  
  form.reset();
  
  if (userId) {
    // Edit mode
    title.textContent = 'Edit User';
    const user = state.users.find(u => u.id === userId);
    if (user) {
      document.getElementById('userId').value = user.id;
      document.getElementById('userName').value = user.name;
      document.getElementById('userEmail').value = user.email;
      document.getElementById('userStatus').value = user.status;
      
      // Set selected roles
      const rolesSelect = document.getElementById('userRoles');
      Array.from(rolesSelect.options).forEach(option => {
        option.selected = user.roles.includes(parseInt(option.value));
      });
    }
  } else {
    // Add mode
    title.textContent = 'Add User';
  }
  
  modal.classList.add('active');
}

function closeUserModal() {
  document.getElementById('userModal').classList.remove('active');
}

function editUser(userId) {
  openUserModal(userId);
}

async function deleteUser(userId) {
  if (confirm('Are you sure you want to delete this user?')) {
    try {
      await API.users.delete(userId);
      renderUsersTable();
      updateDashboardStats();
      renderRecentActivities();
      showNotification('User deleted successfully', 'success');
    } catch (error) {
      showNotification('Error deleting user: ' + error.message, 'error');
    }
  }
}

async function saveUser() {
  const userId = document.getElementById('userId').value;
  const name = document.getElementById('userName').value;
  const email = document.getElementById('userEmail').value;
  const status = document.getElementById('userStatus').value;
  
  const rolesSelect = document.getElementById('userRoles');
  const roles = Array.from(rolesSelect.selectedOptions).map(opt => parseInt(opt.value));
  
  const userData = { name, email, roles, status };
  
  try {
    if (userId) {
      await API.users.update(parseInt(userId), userData);
      showNotification('User updated successfully', 'success');
    } else {
      await API.users.create(userData);
      showNotification('User created successfully', 'success');
    }
    
    closeUserModal();
    renderUsersTable();
    updateDashboardStats();
    renderRecentActivities();
  } catch (error) {
    showNotification('Error saving user: ' + error.message, 'error');
  }
}

// ============================================================================
// ROLE MANAGEMENT FUNCTIONS
// ============================================================================

function openRoleModal(roleId = null) {
  const modal = document.getElementById('roleModal');
  const title = document.getElementById('roleModalTitle');
  const form = document.getElementById('roleForm');
  
  form.reset();
  renderPermissionsGrid();
  
  if (roleId) {
    // Edit mode
    title.textContent = 'Edit Role';
    const role = state.roles.find(r => r.id === roleId);
    if (role) {
      document.getElementById('roleId').value = role.id;
      document.getElementById('roleName').value = role.name;
      
      // Check permissions
      role.permissions.forEach(permId => {
        const checkbox = document.querySelector(`input[name="permission"][value="${permId}"]`);
        if (checkbox) checkbox.checked = true;
      });
    }
  } else {
    // Add mode
    title.textContent = 'Add Role';
  }
  
  modal.classList.add('active');
}

function closeRoleModal() {
  document.getElementById('roleModal').classList.remove('active');
}

function renderPermissionsGrid() {
  const grid = document.getElementById('permissionsGrid');
  if (!grid) return;
  
  grid.innerHTML = state.permissions.map(perm => `
    <div class="permission-checkbox">
      <input type="checkbox" id="perm_${perm.id}" name="permission" value="${perm.id}">
      <label for="perm_${perm.id}">${perm.name}</label>
    </div>
  `).join('');
}

function editRole(roleId) {
  openRoleModal(roleId);
}

async function deleteRole(roleId) {
  if (confirm('Are you sure you want to delete this role? Users with this role will need to be reassigned.')) {
    try {
      await API.roles.delete(roleId);
      renderRolesGrid();
      updateDashboardStats();
      renderRecentActivities();
      showNotification('Role deleted successfully', 'success');
    } catch (error) {
      showNotification('Error deleting role: ' + error.message, 'error');
    }
  }
}

async function saveRole() {
  const roleId = document.getElementById('roleId').value;
  const name = document.getElementById('roleName').value;
  
  const permissionCheckboxes = document.querySelectorAll('input[name="permission"]:checked');
  const permissions = Array.from(permissionCheckboxes).map(cb => parseInt(cb.value));
  
  const roleData = { name, permissions };
  
  try {
    if (roleId) {
      await API.roles.update(parseInt(roleId), roleData);
      showNotification('Role updated successfully', 'success');
    } else {
      await API.roles.create(roleData);
      showNotification('Role created successfully', 'success');
    }
    
    closeRoleModal();
    renderRolesGrid();
    updateRoleOptions();
    updateDashboardStats();
    renderRecentActivities();
  } catch (error) {
    showNotification('Error saving role: ' + error.message, 'error');
  }
}

function updateRoleOptions() {
  const select = document.getElementById('userRoles');
  if (!select) return;
  
  select.innerHTML = state.roles.map(role => 
    `<option value="${role.id}">${role.name}</option>`
  ).join('');
}

// ============================================================================
// AUDIT LOG FUNCTIONS
// ============================================================================

function filterAuditLogs() {
  const searchTerm = document.getElementById('logSearchInput').value.toLowerCase();
  const actionFilter = document.getElementById('logActionFilter').value;
  
  let filtered = state.auditLogs;
  
  if (searchTerm) {
    filtered = filtered.filter(log => 
      log.actor.toLowerCase().includes(searchTerm) ||
      log.target.toLowerCase().includes(searchTerm) ||
      log.action.toLowerCase().includes(searchTerm)
    );
  }
  
  if (actionFilter) {
    filtered = filtered.filter(log => log.action === actionFilter);
  }
  
  renderAuditTable(filtered);
}

function clearAuditFilters() {
  document.getElementById('logSearchInput').value = '';
  document.getElementById('logActionFilter').value = '';
  renderAuditTable();
}

function exportAuditLogs() {
  const csv = [
    ['Timestamp', 'Actor', 'Action', 'Target', 'IP', 'Location'],
    ...state.auditLogs.map(log => [
      log.timestamp,
      log.actor,
      log.action,
      log.target,
      log.context.ip,
      log.context.location
    ])
  ].map(row => row.join(',')).join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `audit-logs-${new Date().toISOString()}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
  
  showNotification('Audit logs exported successfully', 'success');
}

// ============================================================================
// NAVIGATION & THEME FUNCTIONS
// ============================================================================

function navigateTo(pageName) {
  // Hide all pages
  document.querySelectorAll('.page-content').forEach(page => {
    page.style.display = 'none';
  });
  
  // Show selected page
  const targetPage = document.getElementById(`${pageName}Page`);
  if (targetPage) {
    targetPage.style.display = 'block';
  }
  
  // Update navigation active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  
  const activeNav = document.querySelector(`[data-page="${pageName}"]`);
  if (activeNav) {
    activeNav.classList.add('active');
  }
  
  // Update page title
  const titles = {
    dashboard: 'Dashboard',
    users: 'User Management',
    roles: 'Roles & Permissions',
    audit: 'Audit Logs'
  };
  document.getElementById('pageTitle').textContent = titles[pageName] || 'Dashboard';
  
  // Render page-specific content
  switch(pageName) {
    case 'dashboard':
      updateDashboardStats();
      renderRecentActivities();
      setTimeout(() => renderActivityChart(), 100);
      break;
    case 'users':
      renderUsersTable();
      break;
    case 'roles':
      renderRolesGrid();
      break;
    case 'audit':
      renderAuditTable();
      break;
  }
}

function toggleTheme() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', newTheme);
  
  const icon = document.querySelector('#themeToggle i');
  icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('active');
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    padding: 16px 24px;
    background-color: var(--color-${type === 'error' ? 'error' : 'success'});
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// ============================================================================
// INITIALIZATION & EVENT LISTENERS
// ============================================================================

function initializeApp() {
  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.getAttribute('data-page');
      navigateTo(page);
    });
  });
  
  // Theme toggle
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  
  // Mobile menu toggle
  document.getElementById('mobileMenuToggle').addEventListener('click', toggleSidebar);
  
  // User modal controls
  document.getElementById('addUserBtn').addEventListener('click', () => openUserModal());
  document.getElementById('closeUserModal').addEventListener('click', closeUserModal);
  document.getElementById('cancelUserBtn').addEventListener('click', closeUserModal);
  document.getElementById('saveUserBtn').addEventListener('click', saveUser);
  
  // Role modal controls
  document.getElementById('addRoleBtn').addEventListener('click', () => openRoleModal());
  document.getElementById('closeRoleModal').addEventListener('click', closeRoleModal);
  document.getElementById('cancelRoleBtn').addEventListener('click', closeRoleModal);
  document.getElementById('saveRoleBtn').addEventListener('click', saveRole);
  
  // Audit log controls
  document.getElementById('logSearchInput').addEventListener('input', filterAuditLogs);
  document.getElementById('logActionFilter').addEventListener('change', filterAuditLogs);
  document.getElementById('clearFiltersBtn').addEventListener('click', clearAuditFilters);
  document.getElementById('exportLogsBtn').addEventListener('click', exportAuditLogs);
  
  // Close modals on outside click
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.classList.remove('active');
    }
  });
  
  // Initialize role options
  updateRoleOptions();
  
  // Load initial page
  navigateTo('dashboard');
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// Make functions globally available for inline event handlers
window.editUser = editUser;
window.deleteUser = deleteUser;
window.editRole = editRole;
window.deleteRole = deleteRole;