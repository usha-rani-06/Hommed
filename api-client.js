(function () {
  const API_BASE = '';

  function getToken() {
    const user = readCurrentUser();
    return user && user.token ? user.token : localStorage.getItem('authToken') || '';
  }

  function readCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem('currentUser') || 'null');
    } catch (_err) {
      return null;
    }
  }

  async function request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || 'Request failed.');
    }
    return payload;
  }

  function persistSession(payload) {
    if (!payload || !payload.user || !payload.token) return;
    const session = { ...payload.user, token: payload.token, isLoggedIn: true };
    localStorage.setItem('authToken', payload.token);
    localStorage.setItem('currentUser', JSON.stringify(session));
  }

  window.hommedApi = {
    signup(data) {
      return request('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data)
      }).then((payload) => {
        persistSession(payload);
        return payload;
      });
    },
    login(data) {
      return request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      }).then((payload) => {
        persistSession(payload);
        return payload;
      });
    },
    updateMe(data) {
      return request('/api/me', {
        method: 'PUT',
        body: JSON.stringify(data)
      }).then((payload) => {
        const current = readCurrentUser() || {};
        const merged = { ...current, ...payload.user, token: getToken(), isLoggedIn: true };
        localStorage.setItem('currentUser', JSON.stringify(merged));
        return payload;
      });
    },
    getOrders() {
      return request('/api/orders');
    },
    createRazorpayOrder(data) {
      return request('/api/orders/razorpay', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    verifyPayment(data) {
      return request('/api/orders/verify-payment', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    }
  };
})();
