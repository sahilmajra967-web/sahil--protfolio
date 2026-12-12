/* =========================================================
   Portfolio Admin — auth.js
   Password is NEVER stored in plain text. Only its SHA-256
   hash (Web Crypto API, with a pure-JS fallback) is kept in
   localStorage. First visit runs a one-time password setup.
   5 wrong attempts lock the login for 5 minutes.

   NOTE: this is basic client-side protection only — anyone
   with browser devtools can read/clear localStorage on a
   static site. Real security needs a server.
   ========================================================= */
(function () {
  'use strict';

  var SESSION_KEY = 'portfolio_admin_session';
  var HASH_KEY = 'portfolio_admin_password_hash';
  var LEGACY_PLAIN_KEY = 'portfolio_admin_password'; // old plain value: migrated to hash, then deleted
  var ATTEMPTS_KEY = 'portfolio_admin_attempts';
  var LOCK_KEY = 'portfolio_admin_locked_until';
  var DEFAULT_USER = 'admin';
  var MAX_ATTEMPTS = 5;
  var LOCK_MS = 5 * 60 * 1000;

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

  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  /* ---------------------------------------------------------
     SHA-256 (pure JS fallback, same output as Web Crypto).
     Used only when crypto.subtle is unavailable (e.g. file://).
     --------------------------------------------------------- */
  function sha256Pure(message) {
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = [];
    var str = String(message);
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
        var cp = 0x10000 + ((code - 0xd800) << 10) + (str.charCodeAt(++i) - 0xdc00);
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    var high = Math.floor(bitLen / 4294967296);
    var low = bitLen >>> 0;
    bytes.push(
      (high >>> 24) & 0xff, (high >>> 16) & 0xff, (high >>> 8) & 0xff, high & 0xff,
      (low >>> 24) & 0xff, (low >>> 16) & 0xff, (low >>> 8) & 0xff, low & 0xff
    );

    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    var w = new Array(64);
    var chunk, a, b, c, d, e, f, g, h, S1, ch, temp1, S0, maj, temp2;
    for (chunk = 0; chunk < bytes.length; chunk += 64) {
      var t;
      for (t = 0; t < 16; t++) {
        var j = chunk + t * 4;
        w[t] = (bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3];
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      a = H[0]; b = H[1]; c = H[2]; d = H[3]; e = H[4]; f = H[5]; g = H[6]; h = H[7];
      for (t = 0; t < 64; t++) {
        S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        ch = (e & f) ^ (~e & g);
        temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
        S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        maj = (a & b) ^ (a & c) ^ (b & c);
        temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (var k = 0; k < 8; k++) {
      out += ('00000000' + (H[k] >>> 0).toString(16)).slice(-8);
    }
    return out;
  }

  function hashPassword(password) {
    var text = String(password == null ? '' : password);
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ('0' + b.toString(16)).slice(-2);
        }).join('');
      }).catch(function () { return sha256Pure(text); });
    }
    return Promise.resolve(sha256Pure(text));
  }

  /* ---------------------------------------------------------
     Lockout: 5 failed attempts -> locked for LOCK_MS
     --------------------------------------------------------- */
  function getAttempts() {
    var n = parseInt(read(ATTEMPTS_KEY, '0'), 10);
    return isNaN(n) || n < 0 ? 0 : n;
  }

  function getLockedUntil() {
    var n = parseInt(read(LOCK_KEY, '0'), 10);
    return isNaN(n) ? 0 : n;
  }

  function isLocked() {
    return getLockedUntil() > Date.now();
  }

  function lockRemainingMs() {
    return Math.max(0, getLockedUntil() - Date.now());
  }

  function lockedMessage() {
    var mins = Math.ceil(lockRemainingMs() / 60000);
    return 'Too many failed attempts. Please try again in ' + mins + ' minute' + (mins === 1 ? '' : 's') + '.';
  }

  function clearLockout() {
    remove(ATTEMPTS_KEY);
    remove(LOCK_KEY);
  }

  /* ---------------------------------------------------------
     Migration: an old plain-text password (if one was ever
     saved by an older version) is hashed once, then deleted.
     --------------------------------------------------------- */
  function migrateLegacyPlaintext() {
    var legacy = read(LEGACY_PLAIN_KEY, null);
    if (legacy === null) return Promise.resolve();
    remove(LEGACY_PLAIN_KEY);
    if (read(HASH_KEY, '')) return Promise.resolve();
    return hashPassword(legacy).then(function (hash) {
      write(HASH_KEY, hash);
    }).catch(function () { /* ignore */ });
  }

  var Auth = {
    DEFAULT_USER: DEFAULT_USER,
    MAX_ATTEMPTS: MAX_ATTEMPTS,
    LOCK_MS: LOCK_MS,

    hashPassword: hashPassword,
    _sha256Pure: sha256Pure,

    hasPasswordSet: function () {
      return !!read(HASH_KEY, '');
    },

    getPasswordHash: function () {
      return read(HASH_KEY, '');
    },

    /** Verify a password against the stored SHA-256 hash. */
    verifyPassword: function (password) {
      var stored = read(HASH_KEY, '');
      if (!stored) return Promise.resolve(false);
      return hashPassword(password).then(function (candidate) {
        if (candidate.length !== stored.length) return false;
        var diff = 0;
        for (var i = 0; i < candidate.length; i++) {
          diff |= candidate.charCodeAt(i) ^ stored.charCodeAt(i);
        }
        return diff === 0;
      });
    },

    /** Save a new password as SHA-256 hash only. Returns Promise<boolean>. */
    setPassword: function (newPassword) {
      return hashPassword(newPassword).then(function (hash) {
        if (!write(HASH_KEY, hash)) return false;
        remove(LEGACY_PLAIN_KEY);
        clearLockout();
        return true;
      });
    },

    getAttempts: getAttempts,
    isLocked: isLocked,
    lockRemainingMs: lockRemainingMs,

    recordFailedAttempt: function () {
      var attempts = getAttempts() + 1;
      write(ATTEMPTS_KEY, String(attempts));
      if (attempts >= MAX_ATTEMPTS) {
        write(LOCK_KEY, String(Date.now() + LOCK_MS));
      }
      return attempts;
    },

    isLoggedIn: function () {
      try {
        return !!JSON.parse(read(SESSION_KEY, 'null'));
      } catch (e) {
        return false;
      }
    },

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
     * Try to sign in (async — hashing is async with Web Crypto).
     * @returns Promise<{ok:boolean, message?:string, locked?:boolean, setup?:boolean}>
     */
    login: function (username, password) {
      username = String(username || '').trim();
      password = String(password || '');

      if (isLocked()) {
        return Promise.resolve({ ok: false, locked: true, message: lockedMessage() });
      }
      if (!username || !password) {
        return Promise.resolve({ ok: false, message: 'Please enter both username and password.' });
      }
      if (!read(HASH_KEY, '')) {
        return Promise.resolve({ ok: false, setup: true, message: 'No password set yet. Please create one first.' });
      }

      var self = this;
      return this.verifyPassword(password).then(function (passwordOk) {
        if (username !== DEFAULT_USER || !passwordOk) {
          var attempts = self.recordFailedAttempt();
          if (isLocked()) {
            return { ok: false, locked: true, message: lockedMessage() };
          }
          var left = MAX_ATTEMPTS - attempts;
          return {
            ok: false,
            message: 'Invalid username or password.' +
              (left > 0 ? ' ' + left + ' attempt' + (left === 1 ? '' : 's') + ' left.' : '')
          };
        }
        clearLockout();
        if (!write(SESSION_KEY, JSON.stringify({ user: username, loggedAt: new Date().toISOString() }))) {
          return { ok: false, message: 'Could not save your session. Please enable local storage.' };
        }
        return { ok: true };
      });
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
  migrateLegacyPlaintext();

  /* ---------------------------------------------------------
     Login page behaviour (auto-runs only when #loginForm exists)
     --------------------------------------------------------- */
  function initLoginPage() {
    var form = document.getElementById('loginForm');
    if (!form) return;

    if (Auth.isLoggedIn()) {
      window.location.replace('index.html');
      return;
    }

    var userInput = document.getElementById('username');
    var passInput = document.getElementById('password');
    var confirmInput = document.getElementById('confirm');
    var confirmRow = document.getElementById('confirmRow');
    var toggle = document.getElementById('togglePassword');
    var errorBox = document.getElementById('loginError');
    var submitBtn = form.querySelector('button[type="submit"]');
    var heading = form.closest('.login-card') ? form.closest('.login-card').querySelector('h2') : null;
    var subheading = form.closest('.login-card') ? form.closest('.login-card').querySelector('.login-card-head p') : null;
    var hint = document.querySelector('.login-hint');

    var setupMode = !Auth.hasPasswordSet();
    var submitting = false;

    if (setupMode) {
      if (confirmRow) confirmRow.hidden = false;
      if (heading) heading.textContent = 'Create your password';
      if (subheading) subheading.textContent = 'First time here? Choose an admin password to continue.';
      if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-key"></i> Create password & login';
      if (hint) hint.textContent = 'First-time setup — your password is saved only as a SHA-256 hash in this browser.';
    } else if (hint) {
      hint.textContent = 'Protected area — your password is stored only as a SHA-256 hash in this browser.';
    }

    function showError(message) {
      if (!errorBox) return;
      errorBox.textContent = message;
      errorBox.classList.add('show');
    }

    function clearError() {
      if (errorBox) errorBox.classList.remove('show');
    }

    function setBusy(busy) {
      submitting = busy;
      if (submitBtn) {
        submitBtn.disabled = busy;
        if (busy) submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Please wait...';
      }
      if (userInput) userInput.disabled = busy;
      if (passInput) passInput.disabled = busy;
      if (confirmInput) confirmInput.disabled = busy;
    }

    function updateLockUI() {
      var locked = Auth.isLocked();
      if (locked) {
        showError(lockedMessage());
        if (submitBtn) submitBtn.disabled = true;
        if (userInput) userInput.disabled = true;
        if (passInput) passInput.disabled = true;
        if (confirmInput) confirmInput.disabled = true;
      } else if (!submitting) {
        clearError();
        if (submitBtn) submitBtn.disabled = false;
        if (userInput) userInput.disabled = false;
        if (passInput) passInput.disabled = false;
        if (confirmInput) confirmInput.disabled = false;
      }
      return locked;
    }

    if (Auth.isLocked()) updateLockUI();
    setInterval(updateLockUI, 15000);

    if (toggle && passInput) {
      toggle.addEventListener('click', function () {
        var show = passInput.type === 'password';
        passInput.type = show ? 'text' : 'password';
        if (confirmInput) confirmInput.type = passInput.type;
        toggle.classList.toggle('on', show);
        toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (submitting) return;
      clearError();

      if (updateLockUI()) return;

      var username = userInput ? userInput.value : '';
      var password = passInput ? passInput.value : '';

      if (setupMode) {
        var confirm = confirmInput ? confirmInput.value : '';
        if (!username.trim()) { showError('Please enter a username.'); return; }
        if (username.trim() !== Auth.DEFAULT_USER) { showError('Username must be "' + Auth.DEFAULT_USER + '".'); return; }
        if (!password || password.length < 6) { showError('Password must be at least 6 characters.'); return; }
        if (confirm !== password) { showError('Passwords do not match.'); return; }
        setBusy(true);
        Auth.setPassword(password).then(function (saved) {
          if (!saved) {
            setBusy(false);
            showError('Could not save your password. Please enable local storage.');
            return;
          }
          return Auth.login(username, password);
        }).then(function (result) {
          if (result && result.ok) {
            window.location.replace('index.html');
            return;
          }
          setBusy(false);
          showError((result && result.message) || 'Could not sign in. Please try again.');
        }).catch(function () {
          setBusy(false);
          showError('Something went wrong. Please try again.');
        });
        return;
      }

      setBusy(true);
      Auth.login(username, password).then(function (result) {
        if (result.ok) {
          window.location.replace('index.html');
          return;
        }
        setBusy(false);
        showError(result.message);
        updateLockUI();
        if (passInput) {
          passInput.value = '';
          passInput.focus();
        }
      }).catch(function () {
        setBusy(false);
        showError('Something went wrong. Please try again.');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoginPage);
  } else {
    initLoginPage();
  }
})();
