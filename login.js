/* -------------------------------------------------------------
   HOMMED Honey Authentication Portal JS
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const portalTabs = document.querySelector('.portal-tabs');
  const panelsWrapper = document.querySelector('.form-panels-wrapper');
  
  const panelLogin = document.getElementById('panel-login');
  const panelSignup = document.getElementById('panel-signup');

  // ==========================================
  // 1. Sliding Tab Panels Handler
  // ==========================================
  function switchToLogin() {
    if (!tabLogin || !tabSignup || !portalTabs || !panelsWrapper) return;
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    portalTabs.classList.remove('slide-right');
    panelsWrapper.classList.remove('slide-right');
    
    tabLogin.setAttribute('aria-selected', 'true');
    tabSignup.setAttribute('aria-selected', 'false');
    tabLogin.setAttribute('tabindex', '0');
    tabSignup.setAttribute('tabindex', '-1');
    
    if (panelLogin) panelLogin.setAttribute('aria-hidden', 'false');
    if (panelSignup) panelSignup.setAttribute('aria-hidden', 'true');
  }

  function switchToSignup() {
    if (!tabLogin || !tabSignup || !portalTabs || !panelsWrapper) return;
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    portalTabs.classList.add('slide-right');
    panelsWrapper.classList.add('slide-right');
    
    tabSignup.setAttribute('aria-selected', 'true');
    tabLogin.setAttribute('aria-selected', 'false');
    tabSignup.setAttribute('tabindex', '0');
    tabLogin.setAttribute('tabindex', '-1');
    
    if (panelSignup) panelSignup.setAttribute('aria-hidden', 'false');
    if (panelLogin) panelLogin.setAttribute('aria-hidden', 'true');
  }

  if (tabLogin) tabLogin.addEventListener('click', switchToLogin);
  if (tabSignup) tabSignup.addEventListener('click', switchToSignup);

  // Support arrow keys inside tab header for accessibility
  if (portalTabs) {
    portalTabs.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (document.activeElement === tabLogin) {
          if (tabSignup) {
            tabSignup.focus();
            switchToSignup();
          }
        } else if (document.activeElement === tabSignup) {
          if (tabLogin) {
            tabLogin.focus();
            switchToLogin();
          }
        }
      }
    });
  }

  // ==========================================
  // 2. Interactive Input Focus & Floating Labels
  // ==========================================
  const inputs = document.querySelectorAll('.input-field');
  
  function checkInputState(input) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    if (input.value.trim() !== "") {
      formGroup.classList.add('input-filled');
    } else {
      formGroup.classList.remove('input-filled');
    }
  }

  inputs.forEach(input => {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    // Initial state checking
    checkInputState(input);

    input.addEventListener('focus', () => {
      formGroup.classList.add('input-focused');
    });

    input.addEventListener('blur', () => {
      formGroup.classList.remove('input-focused');
      checkInputState(input);
    });

    // Trigger check when values are dynamically inserted (autofill, copy-paste)
    input.addEventListener('input', () => {
      checkInputState(input);
    });
  });

  // ==========================================
  // 3. Password Visibility Toggler
  // ==========================================
  const passTogglers = document.querySelectorAll('.password-toggle');
  passTogglers.forEach(toggler => {
    toggler.addEventListener('click', () => {
      const wrapper = toggler.closest('.password-wrapper');
      if (!wrapper) return;
      const input = wrapper.querySelector('.input-field');
      const eyeOpen = toggler.querySelector('.eye-open');
      const eyeClosed = toggler.querySelector('.eye-closed');
      if (!input) return;

      if (input.type === 'password') {
        input.type = 'text';
        if (eyeOpen) eyeOpen.style.display = 'none';
        if (eyeClosed) eyeClosed.style.display = 'block';
        toggler.setAttribute('aria-label', 'Hide password');
      } else {
        input.type = 'password';
        if (eyeOpen) eyeOpen.style.display = 'block';
        if (eyeClosed) eyeClosed.style.display = 'none';
        toggler.setAttribute('aria-label', 'Show password');
      }
      // Maintain cursor focus
      input.focus();
    });
  });

  // ==========================================
  // 4. Toast Notification Engine
  // ==========================================
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'success') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconMarkup = '';
    if (type === 'success') {
      iconMarkup = `
        <svg viewBox="0 0 24 24" aria-hidden="true" style="color: #4CAF50;">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
    } else {
      iconMarkup = `
        <svg viewBox="0 0 24 24" aria-hidden="true" style="color: #F44336;">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      `;
    }

    toast.innerHTML = `
      ${iconMarkup}
      <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger reflow for slide transition
    setTimeout(() => toast.classList.add('toast-show'), 50);
    
    // Auto-remove toast
    setTimeout(() => {
      toast.classList.remove('toast-show');
      // Wait for CSS transition ends
      toast.addEventListener('transitionend', () => {
        toast.remove();
      });
    }, 3200);
  }

  // ==========================================
  // 5. Simulated Form Submissions with Loading
  // ==========================================
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const loginBtn = document.getElementById('login-btn');
  const signupBtn = document.getElementById('signup-btn');

  // Email validation helper
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // LOGIN SUBMIT
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('login-email');
      const passInput = document.getElementById('login-password');

      if (!emailInput || !passInput) return;

      // Validation
      if (!emailInput.value.trim()) {
        showToast('Please enter your email address.', 'error');
        emailInput.focus();
        return;
      }
      if (!validateEmail(emailInput.value.trim())) {
        showToast('Please enter a valid email address.', 'error');
        emailInput.focus();
        return;
      }
      if (!passInput.value) {
        showToast('Please enter your password.', 'error');
        passInput.focus();
        return;
      }

      if (loginBtn) loginBtn.classList.add('btn-loading');

      try {
        const payload = await window.hommedApi.login({
          email: emailInput.value.trim().toLowerCase(),
          password: passInput.value
        });
        if (loginBtn) loginBtn.classList.remove('btn-loading');
        showToast(`Welcome back, ${payload.user.name}! Redirecting...`, 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1500);
      } catch (err) {
        if (loginBtn) loginBtn.classList.remove('btn-loading');
        showToast(err.message || 'Login failed. Please try again.', 'error');
      }
    });
  }

  // SIGNUP SUBMIT
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('signup-name');
      const emailInput = document.getElementById('signup-email');
      const passInput = document.getElementById('signup-password');
      const termsCheck = document.getElementById('signup-terms');

      if (!nameInput || !emailInput || !passInput || !termsCheck) return;

      // Validation
      if (!nameInput.value.trim()) {
        showToast('Please enter your full name.', 'error');
        nameInput.focus();
        return;
      }
      if (!emailInput.value.trim()) {
        showToast('Please enter your email address.', 'error');
        emailInput.focus();
        return;
      }
      if (!validateEmail(emailInput.value.trim())) {
        showToast('Please enter a valid email address.', 'error');
        emailInput.focus();
        return;
      }
      if (!passInput.value) {
        showToast('Please enter a password.', 'error');
        passInput.focus();
        return;
      }
      if (passInput.value.length < 6) {
        showToast('Password should be at least 6 characters long.', 'error');
        passInput.focus();
        return;
      }
      if (!termsCheck.checked) {
        showToast('You must agree to the Terms & Privacy policy.', 'error');
        return;
      }

      if (signupBtn) signupBtn.classList.add('btn-loading');

      try {
        await window.hommedApi.signup({
          name: nameInput.value.trim(),
          email: emailInput.value.trim().toLowerCase(),
          password: passInput.value
        });
        if (signupBtn) signupBtn.classList.remove('btn-loading');
        showToast('Account created successfully! Welcome to HOMMED.', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1500);
      } catch (err) {
        if (signupBtn) signupBtn.classList.remove('btn-loading');
        showToast(err.message || 'Signup failed. Please try again.', 'error');
      }
    });
  }

  // ==========================================
  // 6. Social Buttons mock clicks
  // ==========================================
  const socialButtons = document.querySelectorAll('.social-btn');
  socialButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const providerSpan = btn.querySelector('span');
      const provider = providerSpan ? providerSpan.innerText : "Google";
      showToast(`Connecting with ${provider}...`, 'success');
      
      // Simulating social callback
      setTimeout(() => {
        const userObj = {
          name: provider === "Google" ? "Gautam Sen" : "Farhan Khan",
          email: provider === "Google" ? "gautam.sen@gmail.com" : "farhan.khan@facebook.com",
          phone: "+91 99999 88888",
          address: "18 Hive Avenue, Blossom City",
          newsletter: true,
          smsNotification: true,
          isLoggedIn: true
        };
        localStorage.setItem('currentUser', JSON.stringify(userObj));
        localStorage.setItem('registeredUser_' + userObj.email, JSON.stringify(userObj));

        showToast(`Successfully logged in via ${provider}! Redirecting...`, 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1500);
      }, 1000);
    });
  });
  
});
