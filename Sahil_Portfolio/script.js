/* =========================================================
   Apex Admin — script.js
   Vanilla JavaScript for the login page and admin dashboard.
   • Login with demo credentials (admin / 1234)
   • Auth guard for admin.html
   • Users / Products CRUD, Orders management
   • Dashboard stats + Chart.js line chart
   • Everything is persisted in localStorage
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. Constants & small helpers
     --------------------------------------------------------- */
  const K = {
    auth: 'apex_auth',
    users: 'apex_users',
    products: 'apex_products',
    orders: 'apex_orders',
    settings: 'apex_settings',
    theme: 'apex_theme',
    remember: 'apex_remember_user'
  };

  const DEMO_USER = 'admin';
  const DEMO_PASS = '1234';

  const AVATAR_COLORS = ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#14b8a6'];

  // Tiny query helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Format a number as Indian Rupees
  const money = (n) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(n) || 0);

  // Random-ish unique id
  const uid = (prefix = 'id') =>
    prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Escape user input before putting it inside innerHTML
  const escapeHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  // Initials for avatars (e.g. "Aarav Sharma" -> "AS")
  const initials = (name) => String(name || '')
    .trim().split(/\s+/).slice(0, 2)
    .map((w) => w[0] || '').join('').toUpperCase() || 'U';

  // Stable color based on the name
  const avatarColor = (name) => {
    let h = 0;
    const str = String(name || '');
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
  };

  // Friendly date (YYYY-MM-DD -> 12 Jan 2026)
  const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // localStorage wrapper (fails silently if storage is blocked)
  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) { return false; }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
  };

  // Some browsers block localStorage on file:// pages. Detect it up-front so
  // the login page can explain the problem instead of redirecting forever.
  storage.available = (() => {
    try {
      const probe = '__apex_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  })();

  // Apply the saved theme as early as possible (works on both pages)
  document.documentElement.setAttribute('data-theme', storage.get(K.theme, 'light'));

  let chart = null;   // Chart.js instance (admin only)
  let state = null;   // Dashboard state (admin only)

  /* ---------------------------------------------------------
     2. Demo data seeding
     --------------------------------------------------------- */
  const dateMonthsAgo = (offset, day) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - offset);
    d.setDate(Math.min(day, 28));
    return d.toISOString().slice(0, 10);
  };

  function seed() {
    // Only seed when the key does not exist yet, so refresh keeps user edits.
    if (localStorage.getItem(K.users) === null) {
      storage.set(K.users, [
        { id: 'usr_1', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', role: 'Admin', status: 'Active', joined: dateMonthsAgo(5, 12) },
        { id: 'usr_2', name: 'Priya Verma', email: 'priya.verma@example.com', role: 'Manager', status: 'Active', joined: dateMonthsAgo(4, 8) },
        { id: 'usr_3', name: 'Rohan Mehta', email: 'rohan.mehta@example.com', role: 'Editor', status: 'Active', joined: dateMonthsAgo(4, 21) },
        { id: 'usr_4', name: 'Sneha Kapoor', email: 'sneha.kapoor@example.com', role: 'Viewer', status: 'Inactive', joined: dateMonthsAgo(3, 3) },
        { id: 'usr_5', name: 'Vikram Singh', email: 'vikram.singh@example.com', role: 'Manager', status: 'Active', joined: dateMonthsAgo(3, 17) },
        { id: 'usr_6', name: 'Ananya Nair', email: 'ananya.nair@example.com', role: 'Editor', status: 'Active', joined: dateMonthsAgo(2, 9) },
        { id: 'usr_7', name: 'Karan Malhotra', email: 'karan.malhotra@example.com', role: 'Viewer', status: 'Active', joined: dateMonthsAgo(2, 25) },
        { id: 'usr_8', name: 'Isha Gupta', email: 'isha.gupta@example.com', role: 'Editor', status: 'Inactive', joined: dateMonthsAgo(1, 14) },
        { id: 'usr_9', name: 'Arjun Reddy', email: 'arjun.reddy@example.com', role: 'Viewer', status: 'Active', joined: dateMonthsAgo(1, 27) },
        { id: 'usr_10', name: 'Neha Joshi', email: 'neha.joshi@example.com', role: 'Manager', status: 'Active', joined: dateMonthsAgo(0, 6) }
      ]);
    }

    if (localStorage.getItem(K.products) === null) {
      storage.set(K.products, [
        { id: 'prd_1', name: 'Wireless Headphones', category: 'Electronics', price: 2499, stock: 34 },
        { id: 'prd_2', name: 'Smart Watch', category: 'Wearables', price: 3999, stock: 18 },
        { id: 'prd_3', name: 'Laptop Stand', category: 'Accessories', price: 1299, stock: 52 },
        { id: 'prd_4', name: 'Coffee Mug', category: 'Home', price: 399, stock: 120 },
        { id: 'prd_5', name: 'Running Shoes', category: 'Fashion', price: 2999, stock: 26 },
        { id: 'prd_6', name: 'Bluetooth Speaker', category: 'Electronics', price: 1999, stock: 8 }
      ]);
    }

    if (localStorage.getItem(K.orders) === null) {
      storage.set(K.orders, [
        { id: 'ORD-1042', customer: 'Aarav Sharma', product: 'Wireless Headphones', amount: 2499, status: 'Completed', date: dateMonthsAgo(5, 4) },
        { id: 'ORD-1043', customer: 'Priya Verma', product: 'Smart Watch', amount: 3999, status: 'Completed', date: dateMonthsAgo(5, 19) },
        { id: 'ORD-1044', customer: 'Rohan Mehta', product: 'Laptop Stand', amount: 1299, status: 'Cancelled', date: dateMonthsAgo(4, 7) },
        { id: 'ORD-1045', customer: 'Sneha Kapoor', product: 'Coffee Mug', amount: 399, status: 'Completed', date: dateMonthsAgo(4, 22) },
        { id: 'ORD-1046', customer: 'Vikram Singh', product: 'Running Shoes', amount: 2999, status: 'Completed', date: dateMonthsAgo(3, 11) },
        { id: 'ORD-1047', customer: 'Ananya Nair', product: 'Bluetooth Speaker', amount: 1999, status: 'Pending', date: dateMonthsAgo(3, 26) },
        { id: 'ORD-1048', customer: 'Karan Malhotra', product: 'Wireless Headphones', amount: 2499, status: 'Completed', date: dateMonthsAgo(2, 5) },
        { id: 'ORD-1049', customer: 'Isha Gupta', product: 'Smart Watch', amount: 3999, status: 'Pending', date: dateMonthsAgo(2, 18) },
        { id: 'ORD-1050', customer: 'Arjun Reddy', product: 'Laptop Stand', amount: 1299, status: 'Completed', date: dateMonthsAgo(1, 9) },
        { id: 'ORD-1051', customer: 'Neha Joshi', product: 'Running Shoes', amount: 2999, status: 'Completed', date: dateMonthsAgo(1, 23) },
        { id: 'ORD-1052', customer: 'Aarav Sharma', product: 'Coffee Mug', amount: 399, status: 'Pending', date: dateMonthsAgo(0, 3) },
        { id: 'ORD-1053', customer: 'Priya Verma', product: 'Bluetooth Speaker', amount: 1999, status: 'Completed', date: dateMonthsAgo(0, 12) }
      ]);
    }

    if (localStorage.getItem(K.settings) === null) {
      storage.set(K.settings, { name: 'Admin', email: 'admin@apex.com', role: 'Super Admin' });
    }
  }

  /* ---------------------------------------------------------
     3. LOGIN PAGE
     --------------------------------------------------------- */
  function initLogin() {
    const form = $('#loginForm');
    const userInput = $('#username');
    const passInput = $('#password');
    const errorBox = $('#loginError');
    const remember = $('#remember');
    const toggle = $('#togglePassword');

    const showError = (msg) => {
      if (!errorBox) return;
      errorBox.textContent = msg;
      errorBox.classList.add('show');
    };

    // If admin.html sent us back, clear the stale flag and stay here instead
    // of bouncing between the two pages.
    const params = new URLSearchParams(window.location.search);
    if (params.get('noadmin') === '1') {
      storage.remove(K.auth);
      showError('Please sign in again to continue.');
    } else if (storage.get(K.auth, false)) {
      // Already signed in? Go straight to the dashboard.
      window.location.replace('admin.html');
      return;
    }

    if (!storage.available) {
      showError('Local storage is blocked. Run this project on a local server instead of opening the file directly.');
    }

    // Remember the last username (only the name, never the password)
    const savedUser = storage.get(K.remember, '');
    if (savedUser && userInput) {
      userInput.value = savedUser;
      if (remember) remember.checked = true;
    }

    // Show / hide password
    if (toggle) {
      toggle.addEventListener('click', () => {
        const show = passInput.type === 'password';
        passInput.type = show ? 'text' : 'password';
        toggle.classList.toggle('on', show);
        toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (errorBox) errorBox.classList.remove('show');

        if (!storage.available) {
          showError('Local storage is blocked. Run this project on a local server instead of opening the file directly.');
          return;
        }

        const username = userInput.value.trim();
        const password = passInput.value;

        if (!username || !password) {
          showError('Please enter both username and password.');
          return;
        }

        // Demo credentials check
        if (username === DEMO_USER && password === DEMO_PASS) {
          if (!storage.set(K.auth, true)) {
            showError('Could not save your session. Please enable local storage and try again.');
            return;
          }
          if (remember && remember.checked) storage.set(K.remember, username);
          else storage.remove(K.remember);
          window.location.href = 'admin.html';
          return;
        }

        showError('Invalid credentials. Use admin / 1234 to sign in.');
        passInput.value = '';
        passInput.focus();
      });
    }
  }

  /* ---------------------------------------------------------
     4. ADMIN DASHBOARD
     --------------------------------------------------------- */
  function initAdmin() {
    // ---- Auth guard: no session -> login page ----
    if (!storage.get(K.auth, false)) {
      window.location.replace('login.html?noadmin=1');
      return;
    }

    // ---- Demo data + state ----
    seed();
    state = {
      users: storage.get(K.users, []),
      products: storage.get(K.products, []),
      orders: storage.get(K.orders, []),
      settings: Object.assign({ name: 'Admin', email: 'admin@apex.com', role: 'Super Admin' }, storage.get(K.settings, {})),
      page: 'dashboard',
      userSearch: '',
      productSearch: '',
      orderSearch: '',
      userPage: 1,
      perPage: 5,
      editingUserId: null,
      editingProductId: null
    };

    // ---- Persist helpers ----
    const saveUsers = () => storage.set(K.users, state.users);
    const saveProducts = () => storage.set(K.products, state.products);
    const saveOrders = () => storage.set(K.orders, state.orders);
    const saveSettings = () => storage.set(K.settings, state.settings);

    // ---- DOM references ----
    const sidebar = $('#sidebar');
    const overlay = $('#sidebarOverlay');
    const menuBtn = $('#menuBtn');
    const sidebarClose = $('#sidebarClose');
    const themeToggle = $('#themeToggle');
    const globalSearch = $('#globalSearch');
    const pageTitle = $('#pageTitle');
    const pageSubtitle = $('#pageSubtitle');

    // ---- Page metadata ----
    const getPageInfo = (page) => ({
      dashboard: ['Dashboard', 'Welcome back, ' + (state.settings.name || 'Admin'), 'Search dashboard...'],
      users: ['Users', 'Manage your users and their roles', 'Search users...'],
      products: ['Products', 'Manage your product catalog', 'Search products...'],
      orders: ['Orders', 'Track and update customer orders', 'Search orders...'],
      settings: ['Settings', 'Customize your admin profile', 'Search...']
    }[page] || ['Dashboard', '', 'Search...']);

    // ---- Toast notifications ----
    let toastTimer = null;
    function toast(msg) {
      let el = $('#toast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'toast';
        el.className = 'toast';
        el.setAttribute('role', 'status');
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    // ---- Mobile sidebar ----
    const openSidebar = () => {
      sidebar.classList.add('open');
      overlay.classList.add('show');
    };
    const closeSidebar = () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    };
    if (menuBtn) menuBtn.addEventListener('click', openSidebar);
    if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
    if (overlay) overlay.addEventListener('click', closeSidebar);

    // ---- Theme handling ----
    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      storage.set(K.theme, theme);
      const sw = $('#settingsTheme');
      if (sw) sw.checked = theme === 'dark';
      if (chart) renderChart(); // recolour the chart grid / labels
    }
    applyTheme(storage.get(K.theme, 'light'));

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
      });
    }

    // ---- Navigation ----
    function navigate(page) {
      state.page = page;
      state.userPage = 1;

      // Sidebar active state
      $$('.nav-link[data-page]').forEach((link) => {
        link.classList.toggle('active', link.dataset.page === page);
      });

      // Show the right page section
      $$('.page').forEach((section) => {
        section.classList.toggle('active', section.id === 'page-' + page);
      });

      // Update the topbar title / subtitle / search hint
      const [title, subtitle, searchHint] = getPageInfo(page);
      if (pageTitle) pageTitle.textContent = title;
      if (pageSubtitle) pageSubtitle.textContent = subtitle;
      if (globalSearch) {
        globalSearch.value =
          page === 'users' ? state.userSearch :
          page === 'products' ? state.productSearch :
          page === 'orders' ? state.orderSearch : '';
        globalSearch.placeholder = searchHint;
      }

      renderPage();
      closeSidebar();
    }

    // Sidebar links
    $$('.nav-link[data-page]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(link.dataset.page);
      });
    });

    // "View all" style links inside the dashboard
    $$('[data-page-jump]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(link.dataset.pageJump);
      });
    });

    // ---- Render the active page ----
    function renderPage() {
      if (state.page === 'dashboard') renderDashboard();
      else if (state.page === 'users') renderUsers();
      else if (state.page === 'products') renderProducts();
      else if (state.page === 'orders') renderOrders();
      else if (state.page === 'settings') renderSettings();
    }

    // ---- Global search ----
    if (globalSearch) {
      globalSearch.addEventListener('input', () => {
        const value = globalSearch.value;
        if (state.page === 'users') {
          state.userSearch = value;
          state.userPage = 1;
          const us = $('#userSearch');
          if (us) us.value = value;
          renderUsers();
        } else if (state.page === 'products') {
          state.productSearch = value;
          const ps = $('#productSearch');
          if (ps) ps.value = value;
          renderProducts();
        } else if (state.page === 'orders') {
          state.orderSearch = value;
          const os = $('#orderSearch');
          if (os) os.value = value;
          renderOrders();
        }
      });
    }

    // ---- DASHBOARD ----
    function animateStat(el, value, isMoney) {
      if (!el) return;
      const duration = 700;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const current = Math.round(value * eased);
        el.textContent = isMoney ? money(current) : current;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    function renderDashboard() {
      const totalSales = state.orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
      const revenue = state.orders
        .filter((o) => o.status === 'Completed')
        .reduce((sum, o) => sum + Number(o.amount || 0), 0);

      animateStat($('[data-stat="users"]'), state.users.length, false);
      animateStat($('[data-stat="sales"]'), totalSales, true);
      animateStat($('[data-stat="orders"]'), state.orders.length, false);
      animateStat($('[data-stat="revenue"]'), revenue, true);

      // Recent orders (latest 5)
      const body = $('#recentOrdersBody');
      if (body) {
        const recent = state.orders
          .slice()
          .sort((a, b) => String(b.date).localeCompare(String(a.date)))
          .slice(0, 5);
        body.innerHTML = recent.length
          ? recent.map((o) => `
            <tr>
              <td><strong>${escapeHtml(o.id)}</strong></td>
              <td>${escapeHtml(o.customer)}</td>
              <td class="muted">${escapeHtml(o.product)}</td>
              <td>${money(o.amount)}</td>
              <td><span class="status ${escapeHtml(o.status.toLowerCase())}">${escapeHtml(o.status)}</span></td>
            </tr>`).join('')
          : '<tr><td colspan="5"><div class="empty">No orders yet.</div></td></tr>';
      }

      renderChart();
    }

    function renderChart() {
      const canvas = $('#salesChart');
      if (!canvas || !window.Chart) return;

      // Build totals for the last 6 months
      const labels = [];
      const totals = [];
      const now = new Date();

      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        labels.push(d.toLocaleString('en-US', { month: 'short' }));
        const total = state.orders
          .filter((o) => String(o.date || '').slice(0, 7) === key)
          .reduce((sum, o) => sum + Number(o.amount || 0), 0);
        totals.push(total);
      }

      // Read current theme colours from CSS variables
      const styles = getComputedStyle(document.documentElement);
      const gridColor = styles.getPropertyValue('--border').trim() || '#e5e7eb';
      const textColor = styles.getPropertyValue('--muted').trim() || '#6b7280';

      const ctx = canvas.getContext('2d');
      const gradient = ctx.createLinearGradient(0, 0, 0, 320);
      gradient.addColorStop(0, 'rgba(37, 99, 235, 0.35)');
      gradient.addColorStop(1, 'rgba(37, 99, 235, 0)');

      if (chart) chart.destroy();
      chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Revenue',
            data: totals,
            borderColor: '#2563eb',
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            borderWidth: 3,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#2563eb',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f1e3d',
              padding: 12,
              cornerRadius: 10,
              displayColors: false,
              callbacks: { label: (item) => ' ' + money(item.parsed.y) }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: textColor }
            },
            y: {
              beginAtZero: true,
              grid: { color: gridColor },
              ticks: { color: textColor, callback: (value) => '₹' + value }
            }
          },
          interaction: { intersect: false, mode: 'index' }
        }
      });
    }

    // ---- USERS ----
    function filteredUsers() {
      const q = state.userSearch.trim().toLowerCase();
      if (!q) return state.users;
      return state.users.filter((u) =>
        (u.name + ' ' + u.email + ' ' + u.role + ' ' + u.status).toLowerCase().includes(q)
      );
    }

    function renderUsers() {
      const list = filteredUsers()
        .slice()
        .sort((a, b) => String(b.joined).localeCompare(String(a.joined)));
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / state.perPage));
      if (state.userPage > pages) state.userPage = pages;
      const start = (state.userPage - 1) * state.perPage;
      const pageItems = list.slice(start, start + state.perPage);

      const body = $('#usersBody');
      if (body) {
        body.innerHTML = pageItems.length
          ? pageItems.map((u) => `
            <tr>
              <td>
                <div class="user-cell">
                  <span class="mini-avatar" style="background:${avatarColor(u.name)}">${escapeHtml(initials(u.name))}</span>
                  <strong>${escapeHtml(u.name)}</strong>
                </div>
              </td>
              <td class="muted">${escapeHtml(u.email)}</td>
              <td>${escapeHtml(u.role)}</td>
              <td><span class="status ${escapeHtml(u.status.toLowerCase())}">${escapeHtml(u.status)}</span></td>
              <td class="muted">${formatDate(u.joined)}</td>
              <td>
                <div class="row-actions">
                  <button class="row-btn" data-action="edit-user" data-id="${u.id}" aria-label="Edit user">
                    <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                  </button>
                  <button class="row-btn danger" data-action="delete-user" data-id="${u.id}" aria-label="Delete user">
                    <svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                  </button>
                </div>
              </td>
            </tr>`).join('')
          : '<tr><td colspan="6"><div class="empty">No users found.</div></td></tr>';
      }

      const info = $('#usersInfo');
      if (info) {
        info.textContent = total
          ? 'Showing ' + (start + 1) + '–' + Math.min(start + state.perPage, total) + ' of ' + total + ' users'
          : 'No users found';
      }
      const count = $('#usersCount');
      if (count) count.textContent = state.users.length + ' users · manage roles and access';

      renderPagination(pages);
    }

    function renderPagination(pages) {
      const box = $('#usersPagination');
      if (!box) return;
      box.innerHTML = '';

      const makeBtn = (label, targetPage, opts = {}) => {
        const btn = document.createElement('button');
        btn.className = 'page-btn' + (opts.active ? ' active' : '');
        btn.textContent = label;
        btn.disabled = !!opts.disabled;
        if (!opts.disabled && !opts.active) {
          btn.addEventListener('click', () => {
            state.userPage = targetPage;
            renderUsers();
          });
        }
        box.appendChild(btn);
      };

      makeBtn('‹', state.userPage - 1, { disabled: state.userPage === 1 });

      const maxButtons = 5;
      let startPage = Math.max(1, state.userPage - 2);
      let endPage = Math.min(pages, startPage + maxButtons - 1);
      startPage = Math.max(1, endPage - maxButtons + 1);
      for (let p = startPage; p <= endPage; p++) {
        makeBtn(String(p), p, { active: p === state.userPage });
      }

      makeBtn('›', state.userPage + 1, { disabled: state.userPage === pages });
    }

    // User search box
    const userSearch = $('#userSearch');
    if (userSearch) {
      userSearch.addEventListener('input', () => {
        state.userSearch = userSearch.value;
        state.userPage = 1;
        if (globalSearch) globalSearch.value = userSearch.value;
        renderUsers();
      });
    }

    // Open user modal (pass a user to edit, or null to add)
    function openUserModal(user) {
      state.editingUserId = user ? user.id : null;
      $('#userModalTitle').textContent = user ? 'Edit User' : 'Add User';
      $('#userId').value = user ? user.id : '';
      $('#userName').value = user ? user.name : '';
      $('#userEmail').value = user ? user.email : '';
      $('#userRole').value = user ? user.role : 'Viewer';
      $('#userStatus').value = user ? user.status : 'Active';
      openModal('userModal');
      setTimeout(() => $('#userName').focus(), 150);
    }

    const addUserBtn = $('#addUserBtn');
    if (addUserBtn) addUserBtn.addEventListener('click', () => openUserModal(null));

    // Save user (add or edit)
    const userForm = $('#userForm');
    if (userForm) {
      userForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#userName').value.trim();
        const email = $('#userEmail').value.trim();
        const role = $('#userRole').value;
        const status = $('#userStatus').value;

        if (!name || !email) {
          toast('Please fill in the name and email.');
          return;
        }

        if (state.editingUserId) {
          const user = state.users.find((u) => u.id === state.editingUserId);
          if (user) Object.assign(user, { name, email, role, status });
          toast('User updated successfully.');
        } else {
          state.users.unshift({
            id: uid('usr'),
            name,
            email,
            role,
            status,
            joined: new Date().toISOString().slice(0, 10)
          });
          toast('User added successfully.');
        }

        saveUsers();
        closeModal($('#userModal'));
        renderUsers();
      });
    }

    function deleteUser(id) {
      const user = state.users.find((u) => u.id === id);
      if (!user) return;
      if (!confirm('Delete user "' + user.name + '"? This cannot be undone.')) return;
      state.users = state.users.filter((u) => u.id !== id);
      saveUsers();
      renderUsers();
      toast('User deleted.');
    }

    // Users table actions (event delegation)
    const usersBody = $('#usersBody');
    if (usersBody) {
      usersBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const id = btn.dataset.id;
        if (btn.dataset.action === 'edit-user') openUserModal(state.users.find((u) => u.id === id));
        else if (btn.dataset.action === 'delete-user') deleteUser(id);
      });
    }

    // ---- PRODUCTS ----
    function filteredProducts() {
      const q = state.productSearch.trim().toLowerCase();
      if (!q) return state.products;
      return state.products.filter((p) =>
        (p.name + ' ' + p.category).toLowerCase().includes(q)
      );
    }

    function renderProducts() {
      const list = filteredProducts();
      const body = $('#productsBody');
      if (body) {
        body.innerHTML = list.length
          ? list.map((p) => `
            <tr>
              <td><strong>${escapeHtml(p.name)}</strong></td>
              <td class="muted">${escapeHtml(p.category)}</td>
              <td>${money(p.price)}</td>
              <td>${Number(p.stock) < 10
                ? '<span class="status inactive">' + Number(p.stock) + ' left</span>'
                : '<span class="status active">' + Number(p.stock) + '</span>'}</td>
              <td>
                <div class="row-actions">
                  <button class="row-btn" data-action="edit-product" data-id="${p.id}" aria-label="Edit product">
                    <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                  </button>
                  <button class="row-btn danger" data-action="delete-product" data-id="${p.id}" aria-label="Delete product">
                    <svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                  </button>
                </div>
              </td>
            </tr>`).join('')
          : '<tr><td colspan="5"><div class="empty">No products found.</div></td></tr>';
      }
      const count = $('#productsCount');
      if (count) count.textContent = state.products.length + ' products in your catalog';
    }

    const productSearch = $('#productSearch');
    if (productSearch) {
      productSearch.addEventListener('input', () => {
        state.productSearch = productSearch.value;
        if (globalSearch) globalSearch.value = productSearch.value;
        renderProducts();
      });
    }

    function openProductModal(product) {
      state.editingProductId = product ? product.id : null;
      $('#productModalTitle').textContent = product ? 'Edit Product' : 'Add Product';
      $('#productId').value = product ? product.id : '';
      $('#productName').value = product ? product.name : '';
      $('#productCategory').value = product ? product.category : '';
      $('#productPrice').value = product ? product.price : '';
      $('#productStock').value = product ? product.stock : '';
      openModal('productModal');
      setTimeout(() => $('#productName').focus(), 150);
    }

    const addProductBtn = $('#addProductBtn');
    if (addProductBtn) addProductBtn.addEventListener('click', () => openProductModal(null));

    const productForm = $('#productForm');
    if (productForm) {
      productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#productName').value.trim();
        const category = $('#productCategory').value.trim();
        const price = Number($('#productPrice').value);
        const stock = Number($('#productStock').value);

        if (!name || !category) {
          toast('Please fill in the product name and category.');
          return;
        }

        if (state.editingProductId) {
          const product = state.products.find((p) => p.id === state.editingProductId);
          if (product) Object.assign(product, { name, category, price, stock });
          toast('Product updated successfully.');
        } else {
          state.products.unshift({ id: uid('prd'), name, category, price, stock });
          toast('Product added successfully.');
        }

        saveProducts();
        closeModal($('#productModal'));
        renderProducts();
      });
    }

    function deleteProduct(id) {
      const product = state.products.find((p) => p.id === id);
      if (!product) return;
      if (!confirm('Delete product "' + product.name + '"?')) return;
      state.products = state.products.filter((p) => p.id !== id);
      saveProducts();
      renderProducts();
      toast('Product deleted.');
    }

    const productsBody = $('#productsBody');
    if (productsBody) {
      productsBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const id = btn.dataset.id;
        if (btn.dataset.action === 'edit-product') openProductModal(state.products.find((p) => p.id === id));
        else if (btn.dataset.action === 'delete-product') deleteProduct(id);
      });
    }

    // ---- ORDERS ----
    function filteredOrders() {
      const q = state.orderSearch.trim().toLowerCase();
      if (!q) return state.orders;
      return state.orders.filter((o) =>
        (o.id + ' ' + o.customer + ' ' + o.product + ' ' + o.status).toLowerCase().includes(q)
      );
    }

    function renderOrders() {
      const list = filteredOrders()
        .slice()
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));
      const body = $('#ordersBody');
      if (body) {
        body.innerHTML = list.length
          ? list.map((o) => {
            const options = ['Pending', 'Completed', 'Cancelled']
              .map((s) => '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + s + '</option>')
              .join('');
            return `
              <tr>
                <td><strong>${escapeHtml(o.id)}</strong></td>
                <td>${escapeHtml(o.customer)}</td>
                <td class="muted">${escapeHtml(o.product)}</td>
                <td>${money(o.amount)}</td>
                <td><select class="status-select" data-order="${o.id}" aria-label="Order status">${options}</select></td>
                <td class="muted">${formatDate(o.date)}</td>
                <td>
                  <div class="row-actions">
                    <button class="row-btn danger" data-action="delete-order" data-id="${o.id}" aria-label="Delete order">
                      <svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                    </button>
                  </div>
                </td>
              </tr>`;
          }).join('')
          : '<tr><td colspan="7"><div class="empty">No orders found.</div></td></tr>';
      }
      const count = $('#ordersCount');
      if (count) count.textContent = state.orders.length + ' orders recorded';
    }

    const orderSearch = $('#orderSearch');
    if (orderSearch) {
      orderSearch.addEventListener('input', () => {
        state.orderSearch = orderSearch.value;
        if (globalSearch) globalSearch.value = orderSearch.value;
        renderOrders();
      });
    }

    const ordersBody = $('#ordersBody');
    if (ordersBody) {
      // Update status
      ordersBody.addEventListener('change', (e) => {
        const select = e.target.closest('select[data-order]');
        if (!select) return;
        const order = state.orders.find((o) => o.id === select.dataset.order);
        if (order) {
          order.status = select.value;
          saveOrders();
          toast('Order ' + order.id + ' marked as ' + order.status + '.');
        }
      });

      // Delete order
      ordersBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action="delete-order"]');
        if (!btn) return;
        const order = state.orders.find((o) => o.id === btn.dataset.id);
        if (!order) return;
        if (!confirm('Delete order "' + order.id + '"?')) return;
        state.orders = state.orders.filter((o) => o.id !== btn.dataset.id);
        saveOrders();
        renderOrders();
        toast('Order deleted.');
      });
    }

    // ---- SETTINGS ----
    function renderSettings() {
      $('#settingName').value = state.settings.name || '';
      $('#settingEmail').value = state.settings.email || '';
      $('#settingRole').value = state.settings.role || 'Super Admin';
      const sw = $('#settingsTheme');
      if (sw) sw.checked = document.documentElement.getAttribute('data-theme') === 'dark';
    }

    const settingsForm = $('#settingsForm');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.settings = {
          name: $('#settingName').value.trim() || 'Admin',
          email: $('#settingEmail').value.trim(),
          role: $('#settingRole').value.trim() || 'Super Admin'
        };
        saveSettings();
        updateProfile();
        toast('Settings saved successfully.');
      });
    }

    const settingsTheme = $('#settingsTheme');
    if (settingsTheme) {
      settingsTheme.addEventListener('change', () => {
        applyTheme(settingsTheme.checked ? 'dark' : 'light');
      });
    }

    const resetData = $('#resetData');
    if (resetData) {
      resetData.addEventListener('click', () => {
        if (!confirm('Reset ALL data (users, products, orders, settings)? This cannot be undone.')) return;
        [K.users, K.products, K.orders, K.settings].forEach((key) => storage.remove(key));
        seed();
        toast('Data reset. Reloading...');
        setTimeout(() => window.location.reload(), 500);
      });
    }

    // ---- Profile display ----
    function updateProfile() {
      const name = state.settings.name || 'Admin';
      const nameEl = $('#adminName');
      const avatarEl = $('#adminAvatar');
      if (nameEl) nameEl.textContent = name;
      if (avatarEl) avatarEl.textContent = initials(name);
      if (state.page === 'dashboard' && pageSubtitle) {
        pageSubtitle.textContent = 'Welcome back, ' + name;
      }
    }

    // ---- Modals ----
    function openModal(id) {
      const modal = $('#' + id);
      if (!modal) return;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      if (!document.querySelector('.modal.open')) document.body.style.overflow = '';
    }

    // Wire up all close buttons and overlay clicks
    $$('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.closest('.modal')));
    });
    $$('.modal').forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') $$('.modal.open').forEach((m) => closeModal(m));
    });

    // ---- Notifications dropdown ----
    const notifBtn = $('#notifBtn');
    const notifPanel = $('#notifPanel');
    if (notifBtn && notifPanel) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle('open');
      });
      document.addEventListener('click', (e) => {
        if (!notifPanel.contains(e.target) && !notifBtn.contains(e.target)) {
          notifPanel.classList.remove('open');
        }
      });
    }

    // ---- Logout ----
    const logoutBtn = $('#logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (!confirm('Log out of the admin panel?')) return;
        storage.remove(K.auth);
        window.location.replace('login.html');
      });
    }

    // ---- First render ----
    updateProfile();
    navigate('dashboard');
  }

  /* ---------------------------------------------------------
     5. Boot: decide which page we are on
     --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    if ($('#loginForm')) initLogin();
    if ($('#app')) initAdmin();
  });
})();
