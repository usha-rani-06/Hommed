/* -------------------------------------------------------------
   HOMMED Honey Product Details Page Specific JS
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  // Specs and properties catalogs details dictionary
  const specsCatalog = {
    'prod-honey': {
      ratingsCount: '150 Ratings & 65 Reviews',
      specs: {
        'Net Quantity': '100g',
        'Honey Type': 'Wildflower Natural Honey',
        'Organic Status': '100% Certified Organic',
        'Form Factor': 'Pure Liquid Nectar',
        'Shelf Life': '24 Months',
        'Sourcing State': 'Himachal Pradesh Orchards',
        'Certification': 'FSSAI Approved, Lab Verified'
      },
      frequentlyBoughtWith: 'prod-anjeer'
    },
    'prod-seeds': {
      ratingsCount: '98 Ratings & 34 Reviews',
      specs: {
        'Net Quantity': '200g',
        'Seed Mixture': 'Pumpkin, Sunflower, Flax seeds',
        'Seed Form': 'Raw and Unsalted',
        'Protein Content': '18.5g per 100g serving',
        'Shelf Life': '12 Months',
        'Pack Type': 'Ziplock Standing Pouch',
        'Dietary Claims': 'Gluten-Free, Rich in Omega-3'
      },
      frequentlyBoughtWith: 'prod-honey'
    },
    'prod-combo': {
      ratingsCount: '210 Ratings & 88 Reviews',
      specs: {
        'Hamper Contents': 'Wild Honey Jar, Dried Figs, Nutritious Seeds Pack',
        'Organic Status': 'Pure Farm-sourced Natural Goods',
        'Hamper Box Style': 'Gift-wrapped Premium Cardboard Box',
        'Shelf Life': '18 Months',
        'Ideal Occasions': 'Festivals, Corporate Gifting, Wellness Hampers',
        'Total Weight': '550g Pack Bundle'
      },
      frequentlyBoughtWith: 'prod-saffron'
    },
    'prod-anjeer': {
      ratingsCount: '135 Ratings & 49 Reviews',
      specs: {
        'Net Quantity': '250g',
        'Origin Valley': 'Premium Orchards Valley',
        'Fiber Index': 'Extremely High Plant Fiber',
        'Sugar Content': '100% Zero Added Sugar, Natural Fructose',
        'Shelf Life': '6 Months',
        'Nutrient Sourcing': 'Sun-dried Organically'
      },
      frequentlyBoughtWith: 'prod-honey'
    },
    'prod-saffron': {
      ratingsCount: '160 Ratings & 52 Reviews',
      specs: {
        'Net Quantity': '250g',
        'Ingredients': 'Pure Forest Wild Honey, Kashmiri Saffron threads',
        'Saffron Quality': 'Grade A Kashmiri Saffron',
        'Organic Status': 'Yes, Chemical-Free Infusion',
        'Shelf Life': '24 Months',
        'Taste Notes': 'Luxurious floral bouquet, deep warm undertones'
      },
      frequentlyBoughtWith: 'prod-anjeer'
    },
    'prod-honeycomb-tree': {
      ratingsCount: '80 Ratings & 30 Reviews',
      specs: {
        'Net Quantity': '500g',
        'Hive Sourcing': 'Directly Sliced Wildwood Colonies',
        'Honeycomb Condition': '100% Raw and Unfiltered honeycomb chunks',
        'Processing': 'Zero Heat Slicing, Natural Extraction',
        'Shelf Life': '36 Months',
        'Wax Edibility': '100% Edible Natural Beeswax'
      },
      frequentlyBoughtWith: 'prod-seeds'
    }
  };

  // ==========================================
  // 1. URL Parameter Parsing & Page Updates
  // ==========================================
  const urlParams = new URLSearchParams(window.location.search);
  let activeId = urlParams.get('id') || 'prod-honey';
  
  // Verify product is in both database structures
  if (!window.allProducts || !window.allProducts[activeId]) {
    activeId = 'prod-honey';
  }

  const currentProduct = window.allProducts[activeId];
  const pageSpecs = specsCatalog[activeId] || specsCatalog['prod-honey'];

  // DOM elements update logic
  const pageTitle = document.getElementById('page-title');
  const breadcrumbActive = document.getElementById('breadcrumb-active-name');
  const mainImage = document.getElementById('main-product-image');
  const viewportRating = document.getElementById('viewport-rating-text');
  const displayName = document.getElementById('product-display-name');
  const ratingsBadge = document.getElementById('rating-stars-badge');
  const ratingsCount = document.getElementById('ratings-count-display');
  const activePrice = document.getElementById('price-display-active');
  const comparePrice = document.getElementById('price-display-compare');
  const discountPctText = document.getElementById('price-display-discount');
  const displayDesc = document.getElementById('product-display-desc');
  const specsTableTbody = document.getElementById('specs-table-tbody');

  if (!displayName) return; // Exit if not on details page

  if (pageTitle) pageTitle.textContent = `${currentProduct.name} - HOMMED Honey`;
  if (breadcrumbActive) breadcrumbActive.textContent = currentProduct.name;
  if (mainImage) {
    mainImage.src = currentProduct.image;
    mainImage.alt = currentProduct.name;
  }
  if (viewportRating) viewportRating.textContent = `${currentProduct.rating} ★`;
  if (displayName) displayName.textContent = currentProduct.name;
  if (ratingsBadge) ratingsBadge.textContent = `${currentProduct.rating} ★`;
  if (ratingsCount) ratingsCount.textContent = pageSpecs.ratingsCount;
  if (activePrice) activePrice.textContent = `$${currentProduct.price.toFixed(2)}`;
  if (comparePrice) comparePrice.textContent = `$${currentProduct.originalPrice.toFixed(2)}`;
  
  const discountPct = Math.round(((currentProduct.originalPrice - currentProduct.price) / currentProduct.originalPrice) * 100);
  if (discountPctText) discountPctText.textContent = `${discountPct}% OFF`;
  if (displayDesc) displayDesc.textContent = currentProduct.desc;

  // Specs Table Rendering
  if (specsTableTbody) {
    specsTableTbody.innerHTML = '';
    Object.entries(pageSpecs.specs).forEach(([lbl, val]) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="spec-label">${lbl}</td>
        <td class="spec-value">${val}</td>
      `;
      specsTableTbody.appendChild(row);
    });
  }

  // ==========================================
  // 2. Frequently Bought Together Bundle Row
  // ==========================================
  const companionProduct = window.allProducts[pageSpecs.frequentlyBoughtWith];
  
  const bImgCurrent = document.getElementById('bundle-img-current');
  const bTitleCurrent = document.getElementById('bundle-title-current');
  const bPriceCurrent = document.getElementById('bundle-price-current');
  const bImgRec = document.getElementById('bundle-img-rec');
  const bTitleRec = document.getElementById('bundle-title-rec');
  const bPriceRec = document.getElementById('bundle-price-rec');
  const bRecCardContainer = document.getElementById('bundle-rec-card-container');
  const bPlusSymbol = document.querySelector('.bundle-plus-symbol');

  if (bImgCurrent) bImgCurrent.src = currentProduct.image;
  if (bTitleCurrent) bTitleCurrent.textContent = currentProduct.name;
  if (bPriceCurrent) bPriceCurrent.textContent = `$${currentProduct.price.toFixed(2)}`;

  if (companionProduct) {
    if (bImgRec) bImgRec.src = companionProduct.image;
    if (bTitleRec) bTitleRec.textContent = companionProduct.name;
    if (bPriceRec) bPriceRec.textContent = `$${companionProduct.price.toFixed(2)}`;
  } else {
    if (bRecCardContainer) bRecCardContainer.style.display = 'none';
    if (bPlusSymbol) bPlusSymbol.style.display = 'none';
  }

  const bundleChkRec = document.getElementById('bundle-chk-rec');
  const bundleTotalText = document.getElementById('bundle-total-price-text');
  
  window.calculateBundleTotal = function() {
    if (!bundleTotalText) return;
    let total = currentProduct.price;
    if (companionProduct && bundleChkRec && bundleChkRec.checked) {
      total += companionProduct.price;
    }
    bundleTotalText.textContent = `$${total.toFixed(2)}`;
  };
  
  if (bundleChkRec) {
    bundleChkRec.addEventListener('change', window.calculateBundleTotal);
  }
  window.calculateBundleTotal();

  // ==========================================
  // 3. ZIP Code Delivery Checker widget
  // ==========================================
  const deliveryInput = document.getElementById('delivery-pin-input');
  const deliveryBtn = document.getElementById('delivery-check-btn');
  const deliveryFeedback = document.getElementById('delivery-feedback');

  if (deliveryBtn && deliveryInput && deliveryFeedback) {
    deliveryBtn.addEventListener('click', () => {
      const pin = deliveryInput.value.trim();
      if (/^\d{5,6}$/.test(pin)) {
        deliveryFeedback.className = 'delivery-feedback success';
        if (pin.startsWith('1') || pin.startsWith('4') || pin.startsWith('9')) {
          deliveryFeedback.innerHTML = `🚚 <strong>Super Fast Delivery:</strong> Tomorrow by 3:00 PM! Cash on Delivery available.`;
        } else {
          deliveryFeedback.innerHTML = `🚚 <strong>Standard Delivery:</strong> In 2-3 business days. Free shipping eligibility active!`;
        }
      } else {
        deliveryFeedback.className = 'delivery-feedback error';
        deliveryFeedback.textContent = 'Please enter a valid 5 or 6 digit Pincode / Zip Code.';
      }
    });
  }

  // ==========================================
  // 4. Details Action Buttons
  // ==========================================
  const btnAddToCart = document.getElementById('btn-add-to-cart');
  const btnBuyNow = document.getElementById('btn-buy-now');
  const bundleAddBtn = document.getElementById('bundle-add-btn');

  if (btnAddToCart) {
    btnAddToCart.addEventListener('click', () => {
      window.addToCart(currentProduct.id, 1);
    });
  }

  if (btnBuyNow) {
    btnBuyNow.addEventListener('click', () => {
      window.openCheckout({ ...currentProduct, qty: 1 });
    });
  }

  if (bundleAddBtn) {
    bundleAddBtn.addEventListener('click', () => {
      // Add current product
      window.addToCart(currentProduct.id, 1, false);
      
      // If companion checked, add it too
      if (companionProduct && bundleChkRec && bundleChkRec.checked) {
        window.addToCart(companionProduct.id, 1, false);
      }
      
      // Refresh and slide-open
      window.saveCart();
      window.location.href = 'cart.html';
    });
  }
  // ==========================================
  // 5. Dynamic Shipping Countdown Timer
  // ==========================================
  const timerValue = document.getElementById('countdown-timer-value');
  if (timerValue) {
    function updateCountdown() {
      const now = new Date();
      const cutoff = new Date();
      cutoff.setHours(17, 0, 0, 0); // 5:00 PM cutoff
      
      if (now.getTime() >= cutoff.getTime()) {
        cutoff.setDate(cutoff.getDate() + 1);
      }
      
      const diffMs = cutoff.getTime() - now.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
      
      const hStr = String(hours).padStart(2, '0');
      const mStr = String(minutes).padStart(2, '0');
      const sStr = String(seconds).padStart(2, '0');
      
      timerValue.textContent = `${hStr}h ${mStr}m ${sStr}s`;
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }
});
