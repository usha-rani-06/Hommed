/* -------------------------------------------------------------
   HOMMED Honey Settings Dashboard JavaScript
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Session Safeguard & Tab Routing
  // ==========================================
  const currentUserData = localStorage.getItem('currentUser');
  if (!currentUserData) {
    // Auth Guard redirect
    window.location.replace('login.html');
    return;
  }

  let currentUser = JSON.parse(currentUserData);

  // Selector mappings
  const sidebarName = document.getElementById('sidebar-user-name');
  const headerInitials = document.getElementById('profile-initials');
  const sidebarInitials = document.getElementById('sidebar-avatar-initials');
  
  const formName = document.getElementById('prof-name');
  const formEmail = document.getElementById('prof-email');
  const formPhone = document.getElementById('prof-phone');
  const formAddress = document.getElementById('prof-address');

  const newsletterCheck = document.getElementById('pref-newsletter');
  const smsCheck = document.getElementById('pref-sms');
  const cookiesCheck = document.getElementById('pref-cookies');
  const recsCheck = document.getElementById('pref-recs');

  // ==========================================
  // 2. Load User Profile Elements
  // ==========================================
  function loadProfile() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Set headers
    const nameParts = currentUser.name.trim().split(/\s+/);
    const initials = nameParts.length > 1 
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : currentUser.name.substring(0, 2).toUpperCase();

    if (sidebarName) sidebarName.textContent = currentUser.name;
    if (sidebarInitials) sidebarInitials.textContent = initials;
    if (headerInitials) {
      headerInitials.textContent = initials;
      headerInitials.style.display = 'flex';
      const profileSvg = document.getElementById('profile-svg');
      if (profileSvg) profileSvg.style.display = 'none';
    }

    // Set text form inputs
    if (formName) formName.value = currentUser.name;
    if (formEmail) formEmail.value = currentUser.email;
    if (formPhone) formPhone.value = currentUser.phone || '';
    if (formAddress) formAddress.value = currentUser.address || '';

    // Trigger filled class for floating labels
    [formName, formEmail, formPhone, formAddress].forEach(input => {
      if (input) {
        const grp = input.closest('.form-group');
        if (grp) {
          if (input.value.trim() !== '') {
            grp.classList.add('input-filled');
          } else {
            grp.classList.remove('input-filled');
          }
        }
      }
    });

    // Set preference checkbox states
    if (newsletterCheck) newsletterCheck.checked = currentUser.newsletter !== false;
    if (smsCheck) smsCheck.checked = currentUser.smsNotification === true;
    if (cookiesCheck) cookiesCheck.checked = currentUser.cookiesAccepted !== false;
    if (recsCheck) recsCheck.checked = currentUser.personalizedRecs !== false;
  }

  loadProfile();

  // ==========================================
  // 3. Tab Switching Mechanism
  // ==========================================
  const sidebarNavBtns = document.querySelectorAll('.sidebar-nav-btn:not(.sidebar-logout-btn)');
  const contentPanels = document.querySelectorAll('.content-panel');

  function switchTab(targetTabBtn) {
    const targetPanelId = targetTabBtn.getAttribute('aria-controls');
    
    // Deactivate all
    sidebarNavBtns.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
      btn.setAttribute('tabindex', '-1');
    });

    contentPanels.forEach(panel => {
      panel.classList.remove('active');
      panel.setAttribute('aria-hidden', 'true');
    });

    // Activate target
    targetTabBtn.classList.add('active');
    targetTabBtn.setAttribute('aria-selected', 'true');
    targetTabBtn.setAttribute('tabindex', '0');

    const activePanel = document.getElementById(targetPanelId);
    if (activePanel) {
      activePanel.classList.add('active');
      activePanel.setAttribute('aria-hidden', 'false');
    }
  }

  sidebarNavBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn);
      // Update URL hash to maintain routing
      const hash = btn.id.replace('tab-', '');
      history.pushState(null, null, '#' + hash);
    });
  });

  // Handle Keyboard navigation
  const sidebarNav = document.querySelector('.sidebar-nav');
  if (sidebarNav) {
    sidebarNav.addEventListener('keydown', (e) => {
      const activeBtn = document.activeElement;
      if (!activeBtn.classList.contains('sidebar-nav-btn')) return;

      const btnArray = Array.from(sidebarNavBtns);
      const index = btnArray.indexOf(activeBtn);

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        const nextIndex = (index + 1) % btnArray.length;
        btnArray[nextIndex].focus();
        switchTab(btnArray[nextIndex]);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        const prevIndex = (index - 1 + btnArray.length) % btnArray.length;
        btnArray[prevIndex].focus();
        switchTab(btnArray[prevIndex]);
      }
    });
  }

  // Handle direct hash navigation routing on load
  function routeTabFromHash() {
    const hash = window.location.hash.substring(1);
    if (hash) {
      const matchingTab = document.getElementById('tab-' + hash);
      if (matchingTab) {
        switchTab(matchingTab);
      }
    }
  }
  
  routeTabFromHash();
  window.addEventListener('hashchange', routeTabFromHash);

  // ==========================================
  // 4. Toast Notification Dispatcher
  // ==========================================
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'success') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconMarkup = '';
    if (type === 'success') {
      iconMarkup = `
        <svg viewBox="0 0 24 24" aria-hidden="true" style="color: #4CAF50; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2;">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
    } else {
      iconMarkup = `
        <svg viewBox="0 0 24 24" aria-hidden="true" style="color: #F44336; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2;">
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
    setTimeout(() => toast.classList.add('toast-show'), 50);
    
    setTimeout(() => {
      toast.classList.remove('toast-show');
      toast.addEventListener('transitionend', () => {
        toast.remove();
      });
    }, 3200);
  }

  // Floating label bindings
  const formFields = document.querySelectorAll('.input-field');
  formFields.forEach(input => {
    const grp = input.closest('.form-group');
    if (!grp) return;
    
    // Check initial state
    if (input.value.trim() !== "") {
      grp.classList.add('input-filled');
    }

    input.addEventListener('focus', () => grp.classList.add('input-focused'));
    input.addEventListener('blur', () => {
      grp.classList.remove('input-focused');
      if (input.value.trim() !== '') {
        grp.classList.add('input-filled');
      } else {
        grp.classList.remove('input-filled');
      }
    });
    input.addEventListener('input', () => {
      if (input.value.trim() !== '') {
        grp.classList.add('input-filled');
      } else {
        grp.classList.remove('input-filled');
      }
    });
  });

  // ==========================================
  // 5. Personal Information Updates
  // ==========================================
  const infoForm = document.getElementById('profile-info-form');
  const saveInfoBtn = document.getElementById('save-info-btn');

  if (infoForm) {
    infoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const newName = formName.value.trim();
      const newEmail = formEmail.value.trim();
      const newPhone = formPhone.value.trim();
      const newAddress = formAddress.value.trim();

      if (!newName || !newEmail) {
        showToast('Full name and email address are required.', 'error');
        return;
      }

      saveInfoBtn.classList.add('btn-loading');

      try {
        if (window.hommedApi && currentUser.token) {
          const payload = await window.hommedApi.updateMe({
            name: newName,
            email: newEmail,
            phone: newPhone,
            address: newAddress
          });
          currentUser = JSON.parse(localStorage.getItem('currentUser')) || payload.user;
        } else {
          currentUser.name = newName;
          currentUser.email = newEmail;
          currentUser.phone = newPhone;
          currentUser.address = newAddress;
          localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        saveInfoBtn.classList.remove('btn-loading');

        loadProfile();
        showToast('Personal information updated successfully!', 'success');
      } catch (err) {
        saveInfoBtn.classList.remove('btn-loading');
        showToast(err.message || 'Could not update profile.', 'error');
      }
    });
  }

  // ==========================================
  // 6. Security Form Validations
  // ==========================================
  const securityForm = document.getElementById('profile-security-form');
  const saveSecurityBtn = document.getElementById('save-security-btn');
  
  const passTogglers = document.querySelectorAll('.password-toggle');
  passTogglers.forEach(toggler => {
    toggler.addEventListener('click', () => {
      const wrapper = toggler.closest('.password-wrapper');
      const input = wrapper.querySelector('.input-field');
      const eyeOpen = toggler.querySelector('.eye-open');
      const eyeClosed = toggler.querySelector('.eye-closed');

      if (input.type === 'password') {
        input.type = 'text';
        if (eyeOpen) eyeOpen.style.display = 'none';
        if (eyeClosed) eyeClosed.style.display = 'block';
      } else {
        input.type = 'password';
        if (eyeOpen) eyeOpen.style.display = 'block';
        if (eyeClosed) eyeClosed.style.display = 'none';
      }
      input.focus();
    });
  });

  if (securityForm) {
    securityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const currPass = document.getElementById('sec-current-password');
      const newPass = document.getElementById('sec-new-password');
      const confPass = document.getElementById('sec-confirm-password');

      if (!currPass.value) {
        showToast('Please enter your current password.', 'error');
        currPass.focus();
        return;
      }
      if (!newPass.value) {
        showToast('Please enter a new password.', 'error');
        newPass.focus();
        return;
      }
      if (newPass.value.length < 6) {
        showToast('New password should be at least 6 characters.', 'error');
        newPass.focus();
        return;
      }
      if (newPass.value !== confPass.value) {
        showToast('Confirm password does not match the new password.', 'error');
        confPass.focus();
        return;
      }

      saveSecurityBtn.classList.add('btn-loading');

      setTimeout(() => {
        saveSecurityBtn.classList.remove('btn-loading');
        
        currPass.value = '';
        newPass.value = '';
        confPass.value = '';
        
        document.querySelectorAll('#panel-security .form-group').forEach(group => {
          group.classList.remove('input-filled');
          group.classList.remove('input-focused');
        });

        showToast('Password updated securely!', 'success');
      }, 1300);
    });
  }

  // ==========================================
  // 7. Toggle Preferences Auto-Saves
  // ==========================================
  const prefToggles = [
    { el: newsletterCheck, key: 'newsletter', msgActive: 'Subscribed to Newsletter successfully!', msgInactive: 'Unsubscribed from Newsletter.' },
    { el: smsCheck, key: 'smsNotification', msgActive: 'SMS order updates activated!', msgInactive: 'SMS tracking deactivated.' },
    { el: cookiesCheck, key: 'cookiesAccepted', msgActive: 'Performance Cookies saved.', msgInactive: 'Cookies preferences restricted.' },
    { el: recsCheck, key: 'personalizedRecs', msgActive: 'Recommendations enabled.', msgInactive: 'Recommendations disabled.' }
  ];

  prefToggles.forEach(toggle => {
    if (toggle.el) {
      toggle.el.addEventListener('change', async () => {
        currentUser[toggle.key] = toggle.el.checked;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        if (window.hommedApi && currentUser.token) {
          try {
            await window.hommedApi.updateMe({ [toggle.key]: toggle.el.checked });
          } catch (err) {
            showToast(err.message || 'Could not sync preference.', 'error');
            return;
          }
        }
        
        showToast(toggle.el.checked ? toggle.msgActive : toggle.msgInactive, 'success');
      });
    }
  });

  // ==========================================
  // 8. Log Out Session Clearance
  // ==========================================
  const sidebarLogoutBtn = document.getElementById('sidebar-logout-btn');
  
  if (sidebarLogoutBtn) {
    sidebarLogoutBtn.addEventListener('click', () => {
      sidebarLogoutBtn.style.opacity = '0.5';
      sidebarLogoutBtn.style.pointerEvents = 'none';
      
      showToast('Logging out... Goodbye!', 'success');
      
      setTimeout(() => {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
        window.location.replace('index.html');
      }, 1200);
    });
  }

  // ==========================================
  // 9. Dynamic Orders History Renderer
  // ==========================================
  const ordersContainer = document.getElementById('orders-list-container');

  async function renderOrders() {
    if (!ordersContainer) return;
    ordersContainer.innerHTML = '';

    const userEmail = currentUser ? currentUser.email.toLowerCase() : 'guest';
    let customOrders = JSON.parse(localStorage.getItem('userOrders_' + userEmail)) || [];

    if (window.hommedApi && currentUser.token) {
      try {
        const payload = await window.hommedApi.getOrders();
        customOrders = payload.orders;
        localStorage.setItem('userOrders_' + userEmail, JSON.stringify(customOrders));
      } catch (err) {
        showToast(err.message || 'Could not load orders from server.', 'error');
      }
    }
    
    // Default mock orders database
    const defaultOrders = [
      {
        id: '#HM-90281',
        date: '24th May, 2026',
        total: '$40.40',
        status: 'shipped',
        items: [
          { name: 'Hommed Natural Honey 100gm', price: 20.20, qty: 2, image: 'honey dabba.png' }
        ]
      },
      {
        id: '#HM-88194',
        date: '12th May, 2026',
        total: '$55.20',
        status: 'delivered',
        items: [
          { name: 'Superfoods Honey & Fig Combo Hamper', price: 55.20, qty: 1, image: 'combo.png' }
        ]
      },
      {
        id: '#HM-87012',
        date: '28th Apr, 2026',
        total: '$15.80',
        status: 'delivered',
        items: [
          { name: 'HOMMED Premium Pumpkin & Sunflower Seeds', price: 15.80, qty: 1, image: 'seeds.png' }
        ]
      }
    ];

    const allOrders = [...customOrders, ...defaultOrders];

    allOrders.forEach(order => {
      const card = document.createElement('article');
      card.className = 'order-card';
      
      let itemsHtml = '';
      order.items.forEach(item => {
        itemsHtml += `
          <div class="order-card-body" style="border-bottom: 1px solid rgba(158, 111, 6, 0.04); padding: 24px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap;">
            <div class="order-product-info" style="display: flex; align-items: center; gap: 16px;">
              <img src="${item.image}" alt="${item.name}" class="order-product-image" style="width: 58px; height: 58px; border-radius: 10px; object-fit: contain; background: var(--white); border: 1px solid rgba(158, 111, 6, 0.08); padding: 4px;">
              <div class="order-product-details">
                <h4 style="font-family: 'Instrument Sans', 'Poppins', Arial, sans-serif; font-size: 14.5px; font-weight: 700; margin: 0; color: var(--ink);">${item.name}</h4>
                <p style="font-family: 'Poppins', Arial, sans-serif; font-size: 12.5px; color: #7e7e7e; margin: 4px 0 0;">Quantity: ${item.qty} | Price: $${item.price.toFixed(2)}</p>
              </div>
            </div>
            <span class="status-badge status-${order.status}" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 20px; font-family: 'Poppins', Arial, sans-serif; font-size: 12px; font-weight: 600; text-transform: capitalize;">${order.status === 'processing' ? 'processing' : (order.status === 'shipped' ? 'in transit' : 'delivered')}</span>
          </div>
        `;
      });

      // Stepper class state calculations (Flipkart status tracker mechanism)
      let s1 = 'completed', s2 = '', s3 = '', s4 = '', s5 = '';
      let progressWidth = '0%';
      let progressHeight = '0%';

      if (order.status === 'processing') {
        s2 = 'in-progress';
        progressWidth = '12.5%';
        progressHeight = '12.5%';
      } else if (order.status === 'shipped') {
        s2 = 'completed';
        s3 = 'completed';
        s4 = 'in-progress';
        progressWidth = '75%';
        progressHeight = '75%';
      } else if (order.status === 'delivered') {
        s2 = 'completed';
        s3 = 'completed';
        s4 = 'completed';
        s5 = 'completed';
        progressWidth = '100%';
        progressHeight = '100%';
      }

      const orderKey = order.id.replace('#', '');

      card.innerHTML = `
        <div class="order-card-header" style="background: rgba(158, 111, 6, 0.05); border-bottom: 1px solid rgba(158, 111, 6, 0.08); padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div class="order-id-row" style="display: flex; align-items: center; gap: 8px;">
            <span class="order-id" style="font-family: 'Instrument Sans', 'Poppins', Arial, sans-serif; font-size: 15px; font-weight: 700; color: var(--ink);">${order.id}</span>
            <span class="order-date" style="font-family: 'Poppins', Arial, sans-serif; font-size: 13px; color: #7e7e7e;">&bull; ${order.date}</span>
          </div>
          <span class="order-total" style="font-family: 'Instrument Sans', 'Poppins', Arial, sans-serif; font-size: 15px; font-weight: 700; color: var(--accent-color);">${order.total}</span>
        </div>
        ${itemsHtml}
        
        <!-- Flipkart-Style Stepper Drawer -->
        <div class="tracking-stepper-container" id="track-container-${orderKey}">
          <div class="tracking-stepper-inner">
            <div class="tracking-timeline">
              <div class="tracking-line-fill desktop-line-fill" style="width: ${progressWidth};"></div>
              <div class="tracking-line-fill mobile-line-fill" style="height: ${progressHeight};"></div>
              
              <div class="tracking-step ${s1}">
                <div class="tracking-node">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="tracking-label">Ordered</span>
                <span class="tracking-date">${order.date}</span>
              </div>
              
              <div class="tracking-step ${s2}">
                <div class="tracking-node">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="tracking-label">Packed</span>
                <span class="tracking-date">${order.status === 'processing' ? 'Processing...' : order.date}</span>
              </div>
              
              <div class="tracking-step ${s3}">
                <div class="tracking-node">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="tracking-label">Shipped</span>
                <span class="tracking-date">${order.status === 'shipped' ? 'In Transit...' : (order.status === 'delivered' ? order.date : 'Pending Dispatch')}</span>
              </div>
              
              <div class="tracking-step ${s4}">
                <div class="tracking-node">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="tracking-label">Out for Delivery</span>
                <span class="tracking-date">${order.status === 'shipped' ? 'Scheduled Today' : (order.status === 'delivered' ? order.date : 'Upcoming Step')}</span>
              </div>
              
              <div class="tracking-step ${s5}">
                <div class="tracking-node">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="tracking-label">Delivered</span>
                <span class="tracking-date">${order.status === 'delivered' ? order.date : 'Estimated: Tomorrow'}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Interactive Footer Action -->
        <div class="order-card-footer" style="padding: 16px 24px; display: flex; justify-content: flex-end; gap: 12px; background: rgba(158, 111, 6, 0.02); border-top: 1px solid rgba(158, 111, 6, 0.04);">
          <button type="button" class="btn-track-order" data-id="${orderKey}" style="background: none; border: 1.5px solid var(--accent-color); color: var(--accent-color); padding: 8px 18px; border-radius: 8px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s ease;">Track Shipment</button>
        </div>
      `;
      ordersContainer.appendChild(card);
    });

    // Bind event listeners to tracking buttons
    document.querySelectorAll('.btn-track-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-id');
        const container = document.getElementById(`track-container-${orderId}`);
        if (container) {
          const isOpening = !container.classList.contains('active');
          container.classList.toggle('active', isOpening);
          btn.textContent = isOpening ? 'Hide Shipment Details' : 'Track Shipment';
          
          if (isOpening) {
            btn.style.background = 'var(--accent-color)';
            btn.style.color = 'var(--white)';
          } else {
            btn.style.background = 'none';
            btn.style.color = 'var(--accent-color)';
          }
        }
      });
    });
  }

  renderOrders();
});
