/* =========================================================
   Portfolio Admin — auth.js
   Handles login, logout, session persistence and route guard.
   Demo credentials: admin / admin123
   ========================================================= */
(function () {
  'use strict';

  var SESSION_KEY = 'portfolio_admin_session';
  var PASS_KEY = 'portfolio_admin_password';
  var DEFAULT_USER = 'admin';
  var DEFAULT_PASS = 'admin123';

  function read(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  var Auth = {
    DEFAULT_USER: DEFAULT_USER,
    DEFAULT_PASS: DEFAULT_PASS,

    /** Current stored password (or the demo default). */
    getPassword: function () {
      return read(PASS_KEY, DEFAULT_PASS);
    },

    /** Change the admin password. */
    setPassword: function (newPassword) {
      return write(PASS_KEY, newPassword);
    },

    isLoggedIn: function () {
      try {
        return !!JSON.parse(read(SESSION_KEY, 'null'));
      } catch (e) {
        return false;
      }
    },

    /** Returns { user, loggedAt } or null. */
    session: function () {
      try {
        return JSON.parse(read(SESSION_KEY, 'null'));
      } catch (e) {
        return null;
      }
    },

    username: function () {
      var session = this.session();
      return (session && session.user) || 'Admin';
    },

    /**
     * Try to sign in.
     * @returns {{ok: boolean, message?: string}}
     */
    login: function (username, password) {
      username = String(username || '').trim();
      password = String(password || '');

      if (!username || !password) {
        return { ok: false, message: 'Please enter both username and password.' };
      }
      if (username !== DEFAULT_USER) {
        return { ok: false, message: 'Invalid username or password.' };
      }
      if (password !== this.getPassword()) {
        return { ok: false, message: 'Invalid username or password.' };
      }
      if (!write(SESSION_KEY, JSON.stringify({ user: username, loggedAt: new Date().toISOString() }))) {
        return { ok: false, message: 'Could not save your session. Please enable local storage.' };
      }
      return { ok: true };
    },

    logout: function () {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch (e) {
        /* ignore */
      }
      window.location.replace('login.html');
    },

    /** Redirect to the login page when there is no session. */
    requireAuth: function () {
      if (!this.isLoggedIn()) {
        window.location.replace('login.html');
        return false;
      }
      return true;
    }
  };

  window.Auth = Auth;

  /* ---------------------------------------------------------
     Login page behaviour (auto-runs only when #loginForm exists)
     --------------------------------------------------------- */
  function initLoginPage() {
    var form = document.getElementById('loginForm');
    if (!form) return;

    // Already signed in? Go straight to the dashboard.
    if (Auth.isLoggedIn()) {
      window.location.replace('index.html');
      return;
    }

    var userInput = document.getElementById('username');
    var passInput = document.getElementById('password');
    var toggle = document.getElementById('togglePassword');
    var errorBox = document.getElementById('loginError');

    function showError(message) {
      if (!errorBox) return;
      errorBox.textContent = message;
      errorBox.classList.add('show');
    }

    function clearError() {
      if (errorBox) errorBox.classList.remove('show');
    }

    if (toggle && passInput) {
      toggle.addEventListener('click', function () {
        var show = passInput.type === 'password';
        passInput.type = show ? 'text' : 'password';
        toggle.classList.toggle('on', show);
        toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearError();

      var result = Auth.login(userInput ? userInput.value : '', passInput ? passInput.value : '');
      if (!result.ok) {
        showError(result.message);
        if (passInput) {
          passInput.value = '';
          passInput.focus();
        }
        return;
      }

      var button = form.querySelector('button[type="submit"]');
      if (button) {
        button.disabled = true;
        button.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Signing in...';
      }
      window.location.replace('index.html');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoginPage);
  } else {
    initLoginPage();
  }
})();
