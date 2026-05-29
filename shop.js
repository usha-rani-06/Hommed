/* -------------------------------------------------------------
   HOMMED Honey Market catalog JavaScript
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  const productsGrid = document.getElementById('shop-products-grid');
  const sortSelect = document.getElementById('sort-select');
  const priceSlider = document.getElementById('price-range-slider');
  const priceMaxVal = document.getElementById('price-max-val');
  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  const mobileFilterTrigger = document.getElementById('mobile-filter-trigger');
  const filterSidebar = document.getElementById('filter-sidebar');

  // Search input selectors
  const searchInput = document.getElementById('shop-search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const searchStats = document.getElementById('search-stats');

  if (!productsGrid) return; // Exit if not on shop page

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ==========================================
  // 1. Dynamic Catalog Filtering & Sorting
  // ==========================================
  window.renderCatalog = function() {
    productsGrid.innerHTML = '';

    const activeCategories = Array.from(document.querySelectorAll('.category-filter:checked')).map(el => el.value);
    const maxPrice = priceSlider ? parseFloat(priceSlider.value) : 100;
    const ratingCheckboxes = Array.from(document.querySelectorAll('.rating-filter:checked')).map(el => parseFloat(el.value));
    const minRating = ratingCheckboxes.length > 0 ? Math.min(...ratingCheckboxes) : 0;
    const searchQuery = searchInput ? searchInput.value.trim().toLowerCase() : '';
    
    let filtered = Object.values(window.allProducts).filter(prod => {
      if (activeCategories.length > 0 && !activeCategories.includes(prod.category)) {
        return false;
      }
      if (prod.price > maxPrice) {
        return false;
      }
      if (prod.rating < minRating) {
        return false;
      }
      if (searchQuery && !prod.name.toLowerCase().includes(searchQuery) && !prod.desc.toLowerCase().includes(searchQuery)) {
        return false;
      }
      return true;
    });

    // Update search stats in real time
    if (searchStats) {
      if (searchQuery) {
        searchStats.innerHTML = `Found <strong>${filtered.length}</strong> matching results for "<strong>${escapeHtml(searchQuery)}</strong>"`;
      } else {
        searchStats.textContent = `Showing all ${filtered.length} premium products`;
      }
    }

    const sortVal = sortSelect ? sortSelect.value : 'popularity';
    if (sortVal === 'low-high') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortVal === 'high-low') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortVal === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    if (filtered.length === 0) {
      productsGrid.innerHTML = `
        <div class="shop-no-results">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <h3>No Products Found</h3>
          <p>Try widening your search terms, clearing active checkbox filters, or raising the price slider caps.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(prod => {
      const discountPct = Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100);
      const isWishlisted = window.wishlist && window.wishlist.includes(prod.id) ? 'active' : '';
      
      const card = document.createElement('article');
      card.className = 'shop-product-card';
      card.innerHTML = `
        <button class="shop-wishlist-btn ${isWishlisted}" data-id="${prod.id}" aria-label="Add to wishlist">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"></path>
          </svg>
        </button>
        <a href="product-details.html?id=${prod.id}" class="shop-card-img-link">
          <img src="${prod.image}" alt="${prod.name}">
          <span class="shop-rating-badge">${prod.rating} ★</span>
        </a>
        <div class="shop-card-info">
          <a href="product-details.html?id=${prod.id}" class="shop-card-title-link">${prod.name}</a>
          <p class="shop-card-desc">${prod.desc}</p>
          
          <div class="shop-price-block">
            <span class="shop-active-price">$${prod.price.toFixed(2)}</span>
            <span class="shop-compare-price">$${prod.originalPrice.toFixed(2)}</span>
            <span class="shop-discount-percentage">${discountPct}% OFF</span>
          </div>

          <div class="shop-card-actions">
            <button type="button" class="shop-card-btn shop-btn-cart" data-id="${prod.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <span>Add</span>
            </button>
            <button type="button" class="shop-card-btn shop-btn-buy" data-id="${prod.id}">Buy Now</button>
          </div>
        </div>
      `;
      productsGrid.appendChild(card);
    });

    // Bind action events inside grid
    document.querySelectorAll('.shop-btn-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        window.addToCart(id, 1);
      });
    });

    document.querySelectorAll('.shop-btn-buy').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const product = window.allProducts[id];
        if (product) {
          window.openCheckout({ ...product, qty: 1 });
        }
      });
    });

    document.querySelectorAll('.shop-wishlist-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        window.toggleWishlist(id);
      });
    });
  };

  // ==========================================
  // 2. Event Listeners for Filters
  // ==========================================
  document.querySelectorAll('.category-filter, .rating-filter').forEach(input => {
    input.addEventListener('change', window.renderCatalog);
  });

  if (priceSlider) {
    priceSlider.addEventListener('input', () => {
      if (priceMaxVal) priceMaxVal.textContent = priceSlider.value;
      window.renderCatalog();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', window.renderCatalog);
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
      document.querySelectorAll('.category-filter, .rating-filter').forEach(input => input.checked = false);
      if (priceSlider) {
        priceSlider.value = 100;
        if (priceMaxVal) priceMaxVal.textContent = 100;
      }
      if (sortSelect) sortSelect.value = 'popularity';
      
      // Reset search
      if (searchInput) {
        searchInput.value = '';
        if (clearSearchBtn) clearSearchBtn.style.display = 'none';
      }
      
      window.renderCatalog();
    });
  }

  // Bind Search & Smart Autocomplete Listeners
  const autocompleteBox = document.getElementById('search-autocomplete-dropdown');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      if (clearSearchBtn) {
        clearSearchBtn.style.display = searchInput.value.trim() !== '' ? 'block' : 'none';
      }
      
      const q = searchInput.value.trim().toLowerCase();
      if (!q || !autocompleteBox) {
        if (autocompleteBox) {
          autocompleteBox.innerHTML = '';
          autocompleteBox.style.display = 'none';
        }
        window.renderCatalog();
        return;
      }
      
      const matches = Object.values(window.allProducts).filter(prod => 
        prod.name.toLowerCase().includes(q) || prod.desc.toLowerCase().includes(q)
      );
      
      if (matches.length === 0) {
        autocompleteBox.innerHTML = '<div style="padding: 12px 20px; font-size: 13px; color: #8c8c8c; font-weight: 500;">No quick matches found</div>';
        autocompleteBox.style.display = 'flex';
        window.renderCatalog();
        return;
      }
      
      autocompleteBox.innerHTML = '';
      autocompleteBox.style.display = 'flex';
      
      matches.slice(0, 5).forEach(prod => {
        const row = document.createElement('a');
        row.href = '#';
        row.className = 'autocomplete-row';
        row.innerHTML = `
          <img src="${prod.image}" alt="${prod.name}">
          <div class="autocomplete-info">
            <span class="autocomplete-name">${prod.name}</span>
            <span class="autocomplete-desc">${prod.desc}</span>
          </div>
          <span class="autocomplete-price">$${prod.price.toFixed(2)}</span>
        `;
        
        row.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          searchInput.value = prod.name;
          autocompleteBox.style.display = 'none';
          if (clearSearchBtn) clearSearchBtn.style.display = 'block';
          window.renderCatalog();
        });
        
        autocompleteBox.appendChild(row);
      });
      
      window.renderCatalog();
    });
  }

  if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearSearchBtn.style.display = 'none';
      if (autocompleteBox) {
        autocompleteBox.innerHTML = '';
        autocompleteBox.style.display = 'none';
      }
      searchInput.focus();
      window.renderCatalog();
    });
  }

  if (autocompleteBox && searchInput) {
    // Hide autocomplete dropdown on clicking outside
    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !autocompleteBox.contains(e.target)) {
        autocompleteBox.style.display = 'none';
      }
    });

    // Re-show autocomplete dropdown if focused and has text
    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim() !== '') {
        autocompleteBox.style.display = 'flex';
      }
    });
  }

  // Mobile Filter Drawer Toggle
  if (mobileFilterTrigger && filterSidebar) {
    mobileFilterTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      filterSidebar.classList.toggle('sidebar-open');
      mobileFilterTrigger.classList.toggle('trigger-active');
    });

    document.addEventListener('click', (e) => {
      if (!filterSidebar.contains(e.target) && !mobileFilterTrigger.contains(e.target)) {
        filterSidebar.classList.remove('sidebar-open');
      }
    });
  }

  // Pre-load Category from URL parameters if passed
  function loadUrlCategory() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat) {
      const checkbox = document.querySelector(`.category-filter[value="${cat}"]`);
      if (checkbox) {
        checkbox.checked = true;
      }
    }
  }
  
  loadUrlCategory();
  window.renderCatalog();
});
