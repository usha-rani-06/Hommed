/* -------------------------------------------------------------
   HOMMED Honey Shared E-Commerce JS Engine
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Session Avatar Dropdown Handler
  // ==========================================
  const currentUserData = localStorage.getItem('currentUser');
  if (currentUserData) {
    try {
      const user = JSON.parse(currentUserData);
      if (user && user.isLoggedIn) {
        const profileBtn = document.getElementById('profile-btn');
        const profileSvg = document.getElementById('profile-svg');
        const profileInitials = document.getElementById('profile-initials');
        
        const dropdown = document.getElementById('profile-dropdown');
        const dropdownInitials = document.getElementById('dropdown-avatar-initials');
        const dropdownName = document.getElementById('dropdown-user-name');
        const dropdownEmail = document.getElementById('dropdown-user-email');
        const logoutBtn = document.getElementById('dropdown-logout-btn');

        const nameParts = user.name.trim().split(/\s+/);
        const initials = nameParts.length > 1 
          ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
          : user.name.substring(0, 2).toUpperCase();

        if (profileSvg) profileSvg.style.display = 'none';
        if (profileInitials) {
          profileInitials.textContent = initials;
          profileInitials.style.display = 'flex';
        }
        
        if (dropdownInitials) dropdownInitials.textContent = initials;
        if (dropdownName) dropdownName.textContent = user.name;
        if (dropdownEmail) dropdownEmail.textContent = user.email;

        if (profileBtn && dropdown) {
          profileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isCurrentlyDisplayed = dropdown.style.display === 'flex' || dropdown.classList.contains('dropdown-active');
            if (dropdown.style.display) {
              dropdown.style.display = isCurrentlyDisplayed ? 'none' : 'flex';
            } else {
              dropdown.classList.toggle('dropdown-active');
            }
          });

          document.addEventListener('click', (e) => {
            if (!profileBtn.contains(e.target) && !dropdown.contains(e.target)) {
              dropdown.style.display = 'none';
              dropdown.classList.remove('dropdown-active');
            }
          });
        }

        if (logoutBtn) {
          logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('authToken');
            window.location.reload();
          });
        }
      }
    } catch (e) {
      console.error("Error parsing user authentication data:", e);
    }
  }

  // ==========================================
  // 2. Comprehensive E-Commerce Catalog Data
  // ==========================================
  window.allProducts = {
    'prod-honey': { id: 'prod-honey', name: 'Hommed Natural Honey 100gm', price: 20.20, originalPrice: 24.99, rating: 4.8, image: 'honey dabba.png', category: 'honey', desc: 'Pure wild honey carefully sourced from local natural wildflower hives - unprocessed, rich, and wholesome.' },
    'prod-seeds': { id: 'prod-seeds', name: 'HOMMED Nutritious Seeds 200g', price: 14.90, originalPrice: 19.99, rating: 4.6, image: 'seeds.png', category: 'seeds', desc: 'A rich raw combination of pumpkin, sunflower, and flax seeds packing high daily plant protein and clean minerals.' },
    'prod-combo': { id: 'prod-combo', name: 'HOMMED Wellness Combo Hamper', price: 55.00, originalPrice: 64.99, rating: 4.9, image: 'combo.png', category: 'combos', desc: 'Our premium corporate gift pack. Bundles wildflower organic honey jars, dried figs, and nutritious seed mixes.' },
    'prod-anjeer': { id: 'prod-anjeer', name: 'HOMMED Dried Figs (Anjeer) 250g', price: 24.50, originalPrice: 29.99, rating: 4.7, image: 'anjeer.png', category: 'superfoods', desc: 'Premium quality soft sun-dried figs grown in our farm orchards. Extremely rich in fiber, minerals, and healthy sugars.' },
    'prod-saffron': { id: 'prod-saffron', name: 'HOMMED Saffron Infused Honey 250g', price: 32.00, originalPrice: 39.99, rating: 4.8, image: 'honey.png', category: 'honey', desc: 'Saffron threads infused into natural honey to deliver a warming luxury flavor profile and immunity support.' },
    'prod-honeycomb-tree': { id: 'prod-honeycomb-tree', name: 'HOMMED Honeycomb Tree Nectar 500g', price: 75.00, originalPrice: 89.99, rating: 4.9, image: 'honey in tree.png', category: 'honey', desc: 'Raw visual masterpiece containing pure, fresh woodland honeycomb sections directly sliced from woodland bee colonies.' },
    'prod-jamun': { id: 'prod-jamun', name: 'HOMMED Jamun Herbal Honey 250g', price: 22.80, originalPrice: 28.00, rating: 4.7, image: 'honey.png', category: 'honey', desc: 'Sourced from organic Jamun orchards, this dark, bitter-sweet honey is known for its incredible low glycemic index.' },
    'prod-sunflower': { id: 'prod-sunflower', name: 'HOMMED Roasted Sunflower Seeds 150g', price: 12.50, originalPrice: 15.99, rating: 4.5, image: 'seeds.png', category: 'seeds', desc: 'Gently dry-roasted sunflower seeds seasoned with organic sea salt, perfect as a crunchy superfood snack.' },
    'prod-pumpkin': { id: 'prod-pumpkin', name: 'HOMMED Raw Pumpkin Pepitas 150g', price: 13.80, originalPrice: 17.99, rating: 4.6, image: 'seeds.png', category: 'seeds', desc: 'Unsalted, raw green pumpkin seeds packing high natural magnesium, zinc, and essential fatty acids.' },
    'prod-almond-honey': { id: 'prod-almond-honey', name: 'HOMMED Almonds in Honey 300g', price: 28.00, originalPrice: 34.99, rating: 4.8, image: 'combo.png', category: 'combos', desc: 'Premium roasted almonds submerged in rich wildflower honey for a crunchy, healthy luxury treat.' },
    'prod-chia': { id: 'prod-chia', name: 'HOMMED Organic Chia Seeds 250g', price: 16.00, originalPrice: 19.99, rating: 4.7, image: 'seeds.png', category: 'superfoods', desc: 'Raw, high-fiber organic black chia seeds. Perfect for overnight puddings, shakes, or yogurt toppings.' },
    'prod-combo-duet': { id: 'prod-combo-duet', name: 'HOMMED Honey & Fig Duet', price: 38.00, originalPrice: 45.00, rating: 4.8, image: 'combo.png', category: 'combos', desc: 'A sophisticated duet pairing our signature wildflower honey jar alongside premium sun-dried figs in a luxury gold box.' }
  };

  // Cart State variables
  window.cart = JSON.parse(localStorage.getItem('cart')) || [];
  window.wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
  window.isCouponApplied = false;
  window.activeCheckoutItems = [];
  window.activeCheckoutTotal = 0;

  // DOM Selectors
  const cartBadge = document.getElementById('cart-badge');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-drawer-overlay');
  const cartCloseBtn = document.getElementById('cart-drawer-close');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartBagBtn = document.getElementById('cart-bag-btn');
  
  const cartSubtotalText = document.getElementById('cart-summary-subtotal');
  const cartShippingText = document.getElementById('cart-summary-shipping');
  const cartTotalText = document.getElementById('cart-summary-total');
  const cartFooter = document.getElementById('cart-drawer-footer');
  const cartEmptyState = document.getElementById('cart-empty-state');
  
  const progressText = document.getElementById('shipping-progress-text');
  const progressBarFill = document.getElementById('shipping-progress-fill');
  
  const cartRecsSection = document.getElementById('cart-recs-section');
  const cartRecsList = document.getElementById('cart-recs-list');
  const cartCheckoutBtn = document.getElementById('cart-checkout-btn');
  const cartEmptyShopBtn = document.getElementById('cart-empty-shop-btn');

  // Checkout elements
  const chkModalOverlay = document.getElementById('checkout-modal-overlay');
  const chkCloseBtn = document.getElementById('checkout-close-btn');
  const chkItemsSummary = document.getElementById('checkout-items-summary');
  const chkSubtotalText = document.getElementById('chk-subtotal');
  const chkDiscountRow = document.getElementById('chk-discount-row');
  const chkDiscountText = document.getElementById('chk-discount');
  const chkShippingText = document.getElementById('chk-shipping');
  const chkTaxText = document.getElementById('chk-tax');
  const chkTotalText = document.getElementById('chk-total');
  
  const couponInput = document.getElementById('coupon-input');
  const couponApplyBtn = document.getElementById('coupon-apply-btn');
  const couponFeedback = document.getElementById('coupon-feedback');
  
  const placeOrderBtn = document.getElementById('place-order-btn');
  const orderSuccessOverlay = document.getElementById('order-success-overlay');
  const successCtaBtn = document.getElementById('success-cta-btn');
  const successMessage = document.getElementById('success-message');

  // ==========================================
  // 3. Shared Drawer & Add-To-Cart Functions
  // ==========================================
  window.saveCart = function() {
    localStorage.setItem('cart', JSON.stringify(window.cart));
    window.renderCart();
    
    // Page specific callbacks if available
    if (typeof window.renderCatalog === 'function') window.renderCatalog();
    if (typeof window.calculateBundleTotal === 'function') window.calculateBundleTotal();
  };

  window.saveWishlist = function() {
    localStorage.setItem('wishlist', JSON.stringify(window.wishlist));
    window.renderWishlist();
    if (typeof window.renderCatalog === 'function') window.renderCatalog();
  };

  window.toggleWishlist = function(productId) {
    const idx = window.wishlist.indexOf(productId);
    if (idx > -1) {
      window.wishlist.splice(idx, 1);
    } else {
      window.wishlist.push(productId);
    }
    window.saveWishlist();
  };

  window.toggleWishlistDrawer = function(open) {
    const drawer = document.getElementById('wishlist-drawer');
    const overlay = document.getElementById('wishlist-drawer-overlay');
    if (!drawer) return;
    if (open) {
      drawer.classList.add('drawer-active');
      if (overlay) overlay.classList.add('overlay-active');
      drawer.setAttribute('aria-hidden', 'false');
    } else {
      drawer.classList.remove('drawer-active');
      if (overlay) overlay.classList.remove('overlay-active');
      drawer.setAttribute('aria-hidden', 'true');
    }
  };

  window.renderWishlist = function() {
    const badgeEl = document.getElementById('wishlist-badge');
    const count = window.wishlist.length;
    if (badgeEl) {
      badgeEl.textContent = count;
      badgeEl.style.display = count > 0 ? 'flex' : 'none';
    }

    if (typeof updateStaticWishlistButtonsState === 'function') {
      updateStaticWishlistButtonsState();
    }

    const isWishlistPage = window.location.pathname.includes('wishlist.html');
    if (isWishlistPage) {
      const emptyStateEl = document.getElementById('wishlist-empty-state');
      const gridEl = document.getElementById('wishlist-items-list');
      if (gridEl) {
        gridEl.innerHTML = '';
        if (count === 0) {
          if (emptyStateEl) emptyStateEl.style.display = 'flex';
          gridEl.style.display = 'none';
          return;
        }
        if (emptyStateEl) emptyStateEl.style.display = 'none';
        gridEl.style.display = 'grid';
        
        window.wishlist.forEach(id => {
          const prod = window.allProducts[id];
          if (!prod) return;
          
          const cardEl = document.createElement('div');
          cardEl.className = 'wishlist-page-card';
          cardEl.innerHTML = `
            <button type="button" class="wishlist-page-card-remove" data-id="${prod.id}" aria-label="Remove item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <a href="product-details.html?id=${prod.id}" class="wishlist-page-img-wrapper">
              <img src="${prod.image}" alt="${prod.name}">
            </a>
            <div class="wishlist-page-card-info">
              <a href="product-details.html?id=${prod.id}" class="wishlist-page-card-title">${prod.name}</a>
              <div class="wishlist-page-card-price-row">
                <span class="wishlist-page-card-price">$${prod.price.toFixed(2)}</span>
                <button type="button" class="wishlist-page-card-btn-add" data-id="${prod.id}">Add to Bag</button>
              </div>
            </div>
          `;
          gridEl.appendChild(cardEl);
        });
        
        // Bind button actions in grid
        gridEl.querySelectorAll('.wishlist-page-card-btn-add').forEach(btn => {
          btn.addEventListener('click', () => {
            const pid = btn.getAttribute('data-id');
            window.addToCart(pid, 1, false);
            window.toggleWishlist(pid);
            window.location.href = 'cart.html';
          });
        });
        
        gridEl.querySelectorAll('.wishlist-page-card-remove').forEach(btn => {
          btn.addEventListener('click', () => {
            const pid = btn.getAttribute('data-id');
            window.toggleWishlist(pid);
          });
        });
      }
      return;
    }

    const listEl = document.getElementById('wishlist-items-list');
    const emptyState = document.getElementById('wishlist-empty-state');
    if (!listEl) return;
    
    listEl.querySelectorAll('.wishlist-item').forEach(el => el.remove());
    
    if (count === 0) {
      if (emptyState) emptyState.style.display = 'flex';
      return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    
    window.wishlist.forEach(id => {
      const prod = window.allProducts[id];
      if (!prod) return;
      
      const itemEl = document.createElement('div');
      itemEl.className = 'wishlist-item';
      itemEl.innerHTML = `
        <img class="wishlist-item-img" src="${prod.image}" alt="${prod.name}">
        <div class="wishlist-item-details">
          <h4 class="wishlist-item-name">${prod.name}</h4>
          <div class="wishlist-item-price-row">
            <span class="wishlist-item-price">$${prod.price.toFixed(2)}</span>
            <button type="button" class="wishlist-add-to-cart-btn" data-id="${prod.id}">Add to Bag</button>
          </div>
        </div>
        <button type="button" class="wishlist-item-remove" data-id="${prod.id}" aria-label="Remove from wishlist">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;
      listEl.appendChild(itemEl);
    });
    
    listEl.querySelectorAll('.wishlist-add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        window.addToCart(id, 1, false);
        window.toggleWishlist(id);
        window.toggleWishlistDrawer(false);
        window.location.href = 'cart.html';
      });
    });
    
    listEl.querySelectorAll('.wishlist-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        window.toggleWishlist(id);
      });
    });
  };

  window.toggleCartDrawer = function(open) {
    if (!cartDrawer) return;
    if (open) {
      cartDrawer.classList.add('drawer-active');
      if (cartOverlay) cartOverlay.classList.add('overlay-active');
      cartDrawer.setAttribute('aria-hidden', 'false');
    } else {
      cartDrawer.classList.remove('drawer-active');
      if (cartOverlay) cartOverlay.classList.remove('overlay-active');
      cartDrawer.setAttribute('aria-hidden', 'true');
    }
  };

  window.addToCart = function(productId, qty = 1, showDrawer = true) {
    const item = window.allProducts[productId];
    if (!item) return;

    const existing = window.cart.find(c => c.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      window.cart.push({ ...item, qty });
    }
    
    window.saveCart();
    if (showDrawer) {
      window.location.href = 'cart.html';
    }
  };

  window.updateQty = function(productId, delta) {
    const existing = window.cart.find(c => c.id === productId);
    if (existing) {
      existing.qty += delta;
      if (existing.qty <= 0) {
        window.cart = window.cart.filter(c => c.id !== productId);
      }
      window.saveCart();
    }
  };

  window.removeFromCart = function(productId) {
    window.cart = window.cart.filter(c => c.id !== productId);
    window.saveCart();
  };

  window.renderRecommendations = function() {
    if (!cartRecsList) return;
    cartRecsList.innerHTML = '';
    
    const inCartIds = window.cart.map(item => item.id);
    const recProducts = Object.values(window.allProducts).filter(prod => !inCartIds.includes(prod.id));

    if (recProducts.length === 0 || window.cart.length === 0) {
      if (cartRecsSection) cartRecsSection.style.display = 'none';
      return;
    }

    if (cartRecsSection) cartRecsSection.style.display = 'block';
    recProducts.slice(0, 3).forEach(prod => {
      const card = document.createElement('div');
      card.className = 'rec-card';
      card.innerHTML = `
        <img src="${prod.image}" alt="${prod.name}">
        <h5 class="rec-title">${prod.name}</h5>
        <div class="rec-price-row">
          <span class="rec-price">$${prod.price.toFixed(2)}</span>
          <button type="button" class="rec-add-btn" data-rec-id="${prod.id}">+ Add</button>
        </div>
      `;
      cartRecsList.appendChild(card);
    });

    document.querySelectorAll('.rec-add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const prodId = btn.getAttribute('data-rec-id');
        btn.textContent = 'Adding...';
        setTimeout(() => {
          window.addToCart(prodId, 1);
        }, 300);
      });
    });
  };

  window.renderCart = function() {
    if (!cartItemsList) return;
    const items = cartItemsList.querySelectorAll('.cart-item');
    items.forEach(el => el.remove());

    const totalQty = window.cart.reduce((sum, item) => sum + item.qty, 0);
    if (totalQty === 0) {
      if (cartBadge) cartBadge.style.display = 'none';
      if (cartEmptyState) cartEmptyState.style.display = 'flex';
      if (cartFooter) cartFooter.style.display = 'none';
      if (cartRecsSection) cartRecsSection.style.display = 'none';
      if (progressText) progressText.innerHTML = 'Spend <strong>$50.00</strong> more for Free Shipping!';
      if (progressBarFill) progressBarFill.style.width = '0%';
      return;
    }

    if (cartBadge) {
      cartBadge.textContent = totalQty;
      cartBadge.style.display = 'flex';
    }
    if (cartEmptyState) cartEmptyState.style.display = 'none';
    if (cartFooter) cartFooter.style.display = 'block';

    window.cart.forEach(item => {
      let bulkDiscountLabel = '';
      if (item.qty >= 3) {
        bulkDiscountLabel = `<span class="cart-bulk-discount-label">✓ Bulk Tier: 10% Off Applied</span>`;
      } else if (item.qty === 2) {
        bulkDiscountLabel = `<span class="cart-bulk-discount-label">✓ Bulk Tier: 5% Off Applied</span>`;
      }

      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item cart-page-item';
      itemEl.innerHTML = `
        <img class="cart-item-img" src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
          <h4 class="cart-item-name">${item.name}</h4>
          <div class="cart-item-price-row">
            <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
            <div class="quantity-ctrl">
              <button type="button" class="qty-btn qty-minus" data-id="${item.id}">&minus;</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn qty-plus" data-id="${item.id}">&plus;</button>
            </div>
          </div>
          ${bulkDiscountLabel}
        </div>
        <button type="button" class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      `;
      cartItemsList.appendChild(itemEl);
    });

    let rawSubtotal = 0;
    let bulkDiscountTotal = 0;
    window.cart.forEach(item => {
      const cost = item.price * item.qty;
      rawSubtotal += cost;
      if (item.qty >= 3) {
        bulkDiscountTotal += cost * 0.10;
      } else if (item.qty === 2) {
        bulkDiscountTotal += cost * 0.05;
      }
    });

    const subtotal = rawSubtotal - bulkDiscountTotal;
    const freeShippingLimit = 50.00;
    
    if (progressText && progressBarFill) {
      if (subtotal >= freeShippingLimit) {
        progressText.innerHTML = '<strong>Congratulations!</strong> You have unlocked Free Shipping!';
        progressBarFill.style.width = '100%';
      } else {
        const diff = freeShippingLimit - subtotal;
        progressText.innerHTML = `Spend <strong>$${diff.toFixed(2)}</strong> more for Free Shipping!`;
        progressBarFill.style.width = `${(subtotal / freeShippingLimit) * 100}%`;
      }
    }

    const shipping = subtotal >= freeShippingLimit ? 0.00 : 5.00;
    const total = subtotal + shipping;

    if (cartSubtotalText) cartSubtotalText.textContent = `$${subtotal.toFixed(2)}`;
    if (cartShippingText) cartShippingText.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    if (cartTotalText) cartTotalText.textContent = `$${total.toFixed(2)}`;

    document.querySelectorAll('.qty-minus').forEach(btn => {
      btn.addEventListener('click', () => window.updateQty(btn.getAttribute('data-id'), -1));
    });
    document.querySelectorAll('.qty-plus').forEach(btn => {
      btn.addEventListener('click', () => window.updateQty(btn.getAttribute('data-id'), 1));
    });
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => window.removeFromCart(btn.getAttribute('data-id')));
    });

    window.renderRecommendations();
  };

  // ==========================================
  // 4. Secure Checkout Modal Logic
  // ==========================================
  window.openCheckout = function(directItem = null) {
    if (directItem) {
      localStorage.setItem('checkoutSource', 'buynow');
      localStorage.setItem('buyNowItem', JSON.stringify(directItem));
    } else {
      localStorage.setItem('checkoutSource', 'cart');
      localStorage.removeItem('buyNowItem');
    }
    window.location.href = 'checkout.html';
  };

  window.renderCheckoutSummary = function() {
    if (!chkItemsSummary) return;
    chkItemsSummary.innerHTML = '';
    
    let subtotal = 0;
    let bulkDiscountTotal = 0;
    
    window.activeCheckoutItems.forEach(item => {
      const itemCost = item.price * item.qty;
      subtotal += itemCost;
      
      let discountPct = 0;
      if (item.qty >= 3) {
        discountPct = 0.10;
      } else if (item.qty === 2) {
        discountPct = 0.05;
      }
      const itemBulkSaving = itemCost * discountPct;
      bulkDiscountTotal += itemBulkSaving;
      
      const row = document.createElement('div');
      row.className = 'summary-item-row';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.marginBottom = '10px';
      
      let bulkLabel = '';
      if (discountPct > 0) {
        bulkLabel = ` <span style="font-size: 11px; color: #2E7D32; font-weight: 700;">(Bulk -${Math.round(discountPct*100)}%)</span>`;
      }
      
      row.innerHTML = `
        <div class="summary-item-details" style="display: flex; gap: 8px; align-items: center;">
          <span class="summary-item-name" style="font-weight: 600;">${item.name}</span>
          <span class="summary-item-qty" style="color: #707070;">x${item.qty}</span>
          ${bulkLabel}
        </div>
        <span class="summary-item-price" style="font-weight: 600;">$${(itemCost - itemBulkSaving).toFixed(2)}</span>
      `;
      chkItemsSummary.appendChild(row);
    });

    const taxableAmount = subtotal - bulkDiscountTotal;
    let couponDiscount = 0;
    if (window.isCouponApplied) {
      couponDiscount = taxableAmount * 0.10;
      if (chkDiscountRow) chkDiscountRow.style.display = 'flex';
      if (chkDiscountText) chkDiscountText.textContent = `-$${couponDiscount.toFixed(2)}`;
    } else {
      if (chkDiscountRow) chkDiscountRow.style.display = 'none';
    }

    const finalSubtotal = taxableAmount - couponDiscount;
    const freeShippingLimit = 50.00;
    const shipping = finalSubtotal >= freeShippingLimit ? 0.00 : 5.00;
    
    const tax = finalSubtotal * 0.05;
    const payableTotal = finalSubtotal + shipping + tax;
    window.activeCheckoutTotal = payableTotal;

    if (chkSubtotalText) chkSubtotalText.textContent = `$${finalSubtotal.toFixed(2)}`;
    if (chkShippingText) chkShippingText.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    if (chkTaxText) chkTaxText.textContent = `$${tax.toFixed(2)}`;
    if (chkTotalText) chkTotalText.textContent = `$${payableTotal.toFixed(2)}`;
  };

  // ==========================================
  // 5. Shared Click Event Binds
  // ==========================================
  if (cartBagBtn) {
    cartBagBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'cart.html';
    });
  }

  if (cartCloseBtn) cartCloseBtn.addEventListener('click', () => window.toggleCartDrawer(false));
  if (cartOverlay) cartOverlay.addEventListener('click', () => window.toggleCartDrawer(false));
  
  if (cartEmptyShopBtn) {
    cartEmptyShopBtn.addEventListener('click', () => {
      window.toggleCartDrawer(false);
      if (window.location.pathname.includes('shop.html')) {
        const feat = document.getElementById('shop-products-grid');
        if (feat) feat.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = 'shop.html';
      }
    });
  }

  if (cartCheckoutBtn) cartCheckoutBtn.addEventListener('click', () => window.openCheckout(null));
  
  if (chkCloseBtn) {
    chkCloseBtn.addEventListener('click', () => {
      chkModalOverlay.classList.remove('modal-active');
      chkModalOverlay.setAttribute('aria-hidden', 'true');
    });
  }

  const payTabs = document.querySelectorAll('.payment-tab');
  payTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      payTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  if (couponApplyBtn) {
    couponApplyBtn.addEventListener('click', () => {
      if (!couponInput) return;
      const value = couponInput.value.trim().toUpperCase();
      if (value === 'HONEY10') {
        window.isCouponApplied = true;
        if (couponFeedback) {
          couponFeedback.textContent = 'Promo code applied! 10% Discount active.';
          couponFeedback.className = 'coupon-feedback success';
          couponFeedback.style.display = 'block';
        }
        window.renderCheckoutSummary();
      } else {
        if (couponFeedback) {
          couponFeedback.textContent = 'Invalid promo code. Try HONEY10!';
          couponFeedback.className = 'coupon-feedback error';
          couponFeedback.style.display = 'block';
        }
      }
    });
  }

  function persistCompletedOrder(order) {
    const loggedUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const storageKey = loggedUser ? `userOrders_${loggedUser.email.toLowerCase()}` : 'userOrders_guest';
    let currentOrders = JSON.parse(localStorage.getItem(storageKey)) || [];
    currentOrders.unshift(order);
    localStorage.setItem(storageKey, JSON.stringify(currentOrders));
  }

  function clearCheckedOutCartItems() {
    const checkingOutWholeCart = window.activeCheckoutItems.length === window.cart.length
      && window.activeCheckoutItems.every(item => window.cart.some(cartItem => cartItem.id === item.id && cartItem.qty === item.qty));

    if (checkingOutWholeCart) {
      window.cart = [];
    } else {
      const paidIds = window.activeCheckoutItems.map(item => item.id);
      window.cart = window.cart.filter(item => !paidIds.includes(item.id));
    }
    window.saveCart();
  }

  function showOrderSuccess(order) {
    if (successMessage) {
      successMessage.innerHTML = `Thank you for clean living. Your premium order <strong>${order.id}</strong> is packed and heading to your hive!`;
    }

    if (chkModalOverlay) {
      chkModalOverlay.classList.remove('modal-active');
      chkModalOverlay.setAttribute('aria-hidden', 'true');
    }

    clearCheckedOutCartItems();

    if (orderSuccessOverlay) {
      orderSuccessOverlay.classList.add('success-active');
      orderSuccessOverlay.style.display = 'flex';
    }
  }

  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', async () => {
      const cName = document.getElementById('chk-name').value.trim();
      const cEmail = document.getElementById('chk-email').value.trim();
      const cPhone = document.getElementById('chk-phone').value.trim();
      const cAddress = document.getElementById('chk-address').value.trim();

      if (!cName || !cEmail || !cAddress) {
        alert('Please enter your full name, email, and shipping address.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail)) {
        alert('Please enter a valid email address.');
        return;
      }

      placeOrderBtn.classList.add('btn-loading');

      try {
        if (!window.hommedApi) {
          throw new Error('The API client is not loaded.');
        }
        if (!window.Razorpay) {
          throw new Error('Razorpay Checkout could not load. Please check your internet connection.');
        }

        const razorpayOrder = await window.hommedApi.createRazorpayOrder({
          items: window.activeCheckoutItems,
          customer: {
            name: cName,
            email: cEmail,
            phone: cPhone,
            address: cAddress
          },
          couponCode: couponInput ? couponInput.value.trim() : ''
        });

        placeOrderBtn.classList.remove('btn-loading');

        const options = {
          key: razorpayOrder.key,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: 'HOMMED',
          description: 'Pure honey and wellness order',
          order_id: razorpayOrder.razorpayOrderId,
          prefill: {
            name: cName,
            email: cEmail,
            contact: cPhone
          },
          notes: {
            hommedOrderId: razorpayOrder.publicId,
            address: cAddress
          },
          theme: {
            color: '#9e6f06'
          },
          handler: async (response) => {
            try {
              const verified = await window.hommedApi.verifyPayment({
                orderId: razorpayOrder.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              });
              persistCompletedOrder(verified.order);
              showOrderSuccess(verified.order);
            } catch (err) {
              alert(err.message || 'Payment verification failed. Please contact support.');
            }
          },
          modal: {
            ondismiss: () => {
              placeOrderBtn.classList.remove('btn-loading');
            }
          }
        };

        const checkout = new window.Razorpay(options);
        checkout.open();
      } catch (err) {
        placeOrderBtn.classList.remove('btn-loading');
        alert(err.message || 'Unable to start payment. Please try again.');
      }
    });
  }

  if (successCtaBtn) {
    successCtaBtn.addEventListener('click', () => {
      orderSuccessOverlay.classList.remove('success-active');
      window.location.href = 'profile.html#orders';
    });
  }

  // Floating focus state bindings for fields
  const chkFields = document.querySelectorAll('.checkout-form-pane .input-field');
  chkFields.forEach(input => {
    const grp = input.closest('.form-group');
    if (!grp) return;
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

  // Wishlist Bindings
  const wishlistBagBtn = document.getElementById('wishlist-bag-btn');
  const wishlistCloseBtn = document.getElementById('wishlist-drawer-close');
  const wishlistOverlay = document.getElementById('wishlist-drawer-overlay');
  
  if (wishlistBagBtn) {
    wishlistBagBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'wishlist.html';
    });
  }
  
  if (wishlistCloseBtn) {
    wishlistCloseBtn.addEventListener('click', () => window.toggleWishlistDrawer(false));
  }
  
  if (wishlistOverlay) {
    wishlistOverlay.addEventListener('click', () => window.toggleWishlistDrawer(false));
  }

  // ==========================================
  // 6. Social Proof Activity Toasts Loop
  // ==========================================
  function initActivityToasts() {
    let toast = document.getElementById('activity-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'activity-toast';
      toast.className = 'activity-toast';
      document.body.appendChild(toast);
    }
    
    const firstNames = ["Aarav", "Kabir", "Meera", "Ananya", "Rohan", "Priya", "Vikram", "Gautam", "Siddharth", "Neha", "Arjun", "Zara"];
    const cities = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Gurugram"];
    const productList = Object.values(window.allProducts);
    
    function triggerActivityAlert() {
      if (toast.classList.contains('toast-show')) return;
      
      const randomName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const randomCity = cities[Math.floor(Math.random() * cities.length)];
      const randomProduct = productList[Math.floor(Math.random() * productList.length)];
      
      toast.innerHTML = `
        <img class="activity-toast-img" src="${randomProduct.image}" alt="${randomProduct.name}">
        <div class="activity-toast-content">
          <p class="activity-toast-text">
            <strong>${randomName}</strong> from ${randomCity} recently bought <strong>${randomProduct.name}</strong>!
          </p>
          <span class="activity-toast-time">Verified purchase • 2 minutes ago</span>
        </div>
      `;
      
      toast.classList.add('toast-show');
      
      setTimeout(() => {
        toast.classList.remove('toast-show');
      }, 6000);
    }
    
    setTimeout(triggerActivityAlert, 8000);
    setInterval(triggerActivityAlert, 45000); // Trigger every 45s for premium feeling
  }
  
  initActivityToasts();

  function bindStaticWishlistButtons() {
    document.querySelectorAll('.wishlist[data-id]').forEach(btn => {
      const id = btn.getAttribute('data-id');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.toggleWishlist(id);
      });
    });
  }

  function updateStaticWishlistButtonsState() {
    document.querySelectorAll('.wishlist[data-id]').forEach(btn => {
      const id = btn.getAttribute('data-id');
      btn.classList.toggle('active', window.wishlist.includes(id));
    });
  }

  function bindStaticCartButtons() {
    document.querySelectorAll('.cart-btn[data-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        window.addToCart(id, 1);
      });
    });

    document.querySelectorAll('.buy-btn[data-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const prod = window.allProducts[id];
        if (prod) {
          window.openCheckout({ ...prod, qty: 1 });
        }
      });
    });
  }

  bindStaticWishlistButtons();
  bindStaticCartButtons();

  // Standalone Workspace Pages Initializers
  const isCheckoutPage = window.location.pathname.includes('checkout.html');
  if (isCheckoutPage) {
    const checkoutSource = localStorage.getItem('checkoutSource') || 'cart';
    if (checkoutSource === 'buynow') {
      const buyNowData = localStorage.getItem('buyNowItem');
      if (buyNowData) {
        window.activeCheckoutItems = [JSON.parse(buyNowData)];
      } else {
        window.activeCheckoutItems = [];
      }
    } else {
      window.activeCheckoutItems = [...window.cart];
    }

    if (window.activeCheckoutItems.length === 0) {
      window.location.href = 'cart.html';
      return;
    }

    // Autofill user shipping credentials
    const currentUserData = localStorage.getItem('currentUser');
    if (currentUserData) {
      try {
        const activeUser = JSON.parse(currentUserData);
        if (activeUser) {
          if (document.getElementById('chk-name')) document.getElementById('chk-name').value = activeUser.name || '';
          if (document.getElementById('chk-email')) document.getElementById('chk-email').value = activeUser.email || '';
          if (document.getElementById('chk-phone')) document.getElementById('chk-phone').value = activeUser.phone || '';
          if (document.getElementById('chk-address')) document.getElementById('chk-address').value = activeUser.address || '';
          
          ['chk-name', 'chk-email', 'chk-phone', 'chk-address'].forEach(id => {
            const input = document.getElementById(id);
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
        }
      } catch (e) {
        console.error("Error reading currentUser during checkout setup:", e);
      }
    }

    window.isCouponApplied = false;
    const couponInput = document.getElementById('coupon-input');
    if (couponInput) couponInput.value = '';
    const couponFeedback = document.getElementById('coupon-feedback');
    if (couponFeedback) {
      couponFeedback.className = 'coupon-feedback';
      couponFeedback.style.display = 'none';
    }
    const chkDiscountRow = document.getElementById('chk-discount-row');
    if (chkDiscountRow) chkDiscountRow.style.display = 'none';

    window.renderCheckoutSummary();
  }

  // Render wishlist and cart details on load
  window.renderWishlist();
  window.renderCart();
});
