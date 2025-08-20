// Shop page functionality

document.addEventListener('DOMContentLoaded', () => {
  // Initialize shop page
  initShop();
});

async function initShop() {
  try {
    // Get DOM elements
    const productGrid = document.getElementById('product-grid');
    const categorySelect = document.getElementById('category');
    const sortSelect = document.getElementById('sort');
    const searchInput = document.getElementById('search');
    
    // Set loading state
    productGrid.classList.add('is-loading');
    
    // Fetch initial products
    let products = await API.products.getAll();
    renderProducts(products);
    
    // Event listeners for filtering and sorting
    categorySelect.addEventListener('change', handleFiltersChange);
    sortSelect.addEventListener('change', handleFiltersChange);
    
    // Debounce search input
    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(handleFiltersChange, 300);
    });
    
    // Remove loading state
    productGrid.classList.remove('is-loading');
  } catch (error) {
    console.error('Error initializing shop:', error);
    const productGrid = document.getElementById('product-grid');
    productGrid.innerHTML = `<div class="error-message">Failed to load products. Please try again later.</div>`;
    productGrid.classList.remove('is-loading');
  }
}

async function handleFiltersChange() {
  const productGrid = document.getElementById('product-grid');
  const category = document.getElementById('category').value;
  const sort = document.getElementById('sort').value;
  const search = document.getElementById('search').value;
  
  try {
    // Set loading state
    productGrid.classList.add('is-loading');
    
    // Update URL parameters
    const url = new URL(window.location);
    if (category !== 'all') url.searchParams.set('category', category);
    else url.searchParams.delete('category');
    
    if (sort !== 'popularity') url.searchParams.set('sort', sort);
    else url.searchParams.delete('sort');
    
    if (search) url.searchParams.set('search', search);
    else url.searchParams.delete('search');
    
    window.history.replaceState({}, '', url);
    
    // Fetch filtered products
    const products = await API.products.getAll({ category, sort, search });
    renderProducts(products);
  } catch (error) {
    console.error('Error filtering products:', error);
    productGrid.innerHTML = `<div class="error-message">Failed to load products. Please try again later.</div>`;
  } finally {
    // Remove loading state
    productGrid.classList.remove('is-loading');
  }
}

function renderProducts(products) {
  const productGrid = document.getElementById('product-grid');
  
  if (!products || products.length === 0) {
    productGrid.innerHTML = `<div class="no-results">No products found. Try adjusting your filters.</div>`;
    return;
  }
  
  // Generate HTML for each product
  const productsHTML = products.map(product => {
    const stockClass = product.stock === 'in' ? 'in' : product.stock === 'low' ? 'low' : 'out';
    const stockText = product.stock === 'in' ? 'In stock' : product.stock === 'low' ? 'Low stock' : 'Out of stock';
    const isDisabled = product.stock === 'out' ? 'disabled aria-disabled="true"' : '';
    
    return `
      <article class="product-card" tabindex="0" data-id="${product._id}" data-title="${product.title}" data-category="${product.category}" data-price="${product.price}" data-rating="${product.rating}" data-stock="${product.stock}">
        <div class="product-media">
          <button class="wishlist" aria-pressed="false" aria-label="Add ${product.title} to wishlist">♥</button>
          <span class="stock ${stockClass}">${stockText}</span>
          <picture>
            <img src="${product.images[0]}" width="800" height="1000" alt="${product.title}" loading="lazy" />
          </picture>
        </div>
        <div class="product-content">
          <h3 class="product-title">${product.title}</h3>
          <div class="product-rating" aria-label="Rated ${product.rating} out of 5">
            <span class="stars" aria-hidden="true">★★★★★</span>
            <span class="rating-val">${product.rating}</span>
          </div>
          <div class="product-price">
            <span class="price">$${product.price}</span>
          </div>
          <div class="product-actions">
            <button class="btn btn-primary add-to-cart" data-id="${product._id}" ${isDisabled}>Add to Cart</button>
            <button class="btn btn-ghost quick-view" data-id="${product._id}">Quick View</button>
          </div>
          <label class="compare">
            <input type="checkbox" class="compare-toggle" data-id="${product._id}" ${product.stock === 'out' ? 'disabled' : ''} />
            <span>Compare</span>
          </label>
        </div>
      </article>
    `;
  }).join('');
  
  productGrid.innerHTML = productsHTML;
  
  // Add event listeners to new elements
  addProductEventListeners();
}

function addProductEventListeners() {
  // Wishlist toggle
  document.querySelectorAll('.wishlist').forEach(button => {
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      try {
        const productId = e.target.closest('.product-card').dataset.id;
        await API.auth.toggleWishlist(productId);
        
        // Toggle visual state
        const isActive = e.target.getAttribute('aria-pressed') === 'true';
        e.target.setAttribute('aria-pressed', !isActive);
      } catch (error) {
        if (error.message === 'Not authenticated') {
          window.location.href = './login.html?redirect=shop.html';
        } else {
          console.error('Error toggling wishlist:', error);
        }
      }
    });
  });
  
  // Add to cart
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      try {
        const productId = e.target.dataset.id;
        await API.cart.addItem(productId, 1);
        
        // Show success message
        showNotification('Product added to cart!', 'success');
        
        // Update cart count
        updateCartCount();
      } catch (error) {
        if (error.message === 'Not authenticated') {
          window.location.href = './login.html?redirect=shop.html';
        } else {
          showNotification('Failed to add product to cart', 'error');
          console.error('Error adding to cart:', error);
        }
      }
    });
  });
  
  // Quick view
  document.querySelectorAll('.quick-view').forEach(button => {
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const productId = e.target.dataset.id;
      openQuickView(productId);
    });
  });
  
  // Product card click
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      // Only navigate if not clicking on a button or input
      if (!e.target.closest('button') && !e.target.closest('input')) {
        const productId = card.dataset.id;
        window.location.href = `./product.html?id=${productId}`;
      }
    });
  });
}

async function openQuickView(productId) {
  try {
    const product = await API.products.getById(productId);
    
    // Create modal HTML
    const modalHTML = `
      <div class="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
        <div class="modal-content">
          <button class="close-modal" aria-label="Close quick view">&times;</button>
          <div class="modal-body">
            <div class="product-image">
              <img src="${product.images[0]}" alt="${product.title}" />
            </div>
            <div class="product-details">
              <h2 id="quick-view-title">${product.title}</h2>
              <div class="product-rating" aria-label="Rated ${product.rating} out of 5">
                <span class="stars" aria-hidden="true">★★★★★</span>
                <span class="rating-val">${product.rating}</span>
              </div>
              <div class="product-price">
                <span class="price">$${product.price}</span>
              </div>
              <p class="product-description">${product.description}</p>
              <div class="product-meta">
                <div class="stock ${product.stock}">
                  ${product.stock === 'in' ? 'In stock' : product.stock === 'low' ? 'Low stock' : 'Out of stock'}
                </div>
              </div>
              <div class="product-actions">
                <button class="btn btn-primary add-to-cart-modal" data-id="${product._id}" ${product.stock === 'out' ? 'disabled aria-disabled="true"' : ''}>Add to Cart</button>
                <a href="./product.html?id=${product._id}" class="btn btn-ghost">View Details</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Add modal to DOM
    const modalContainer = document.createElement('div');
    modalContainer.classList.add('modal-container');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);
    
    // Prevent body scrolling
    document.body.classList.add('modal-open');
    
    // Add event listeners
    const closeBtn = modalContainer.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => {
      document.body.removeChild(modalContainer);
      document.body.classList.remove('modal-open');
    });
    
    // Close on background click
    modalContainer.addEventListener('click', (e) => {
      if (e.target === modalContainer) {
        document.body.removeChild(modalContainer);
        document.body.classList.remove('modal-open');
      }
    });
    
    // Add to cart from modal
    const addToCartBtn = modalContainer.querySelector('.add-to-cart-modal');
    addToCartBtn.addEventListener('click', async () => {
      try {
        await API.cart.addItem(product._id, 1);
        showNotification('Product added to cart!', 'success');
        updateCartCount();
      } catch (error) {
        if (error.message === 'Not authenticated') {
          window.location.href = './login.html?redirect=shop.html';
        } else {
          showNotification('Failed to add product to cart', 'error');
          console.error('Error adding to cart:', error);
        }
      }
    });
  } catch (error) {
    console.error('Error opening quick view:', error);
    showNotification('Failed to load product details', 'error');
  }
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.classList.add('notification', type);
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

async function updateCartCount() {
  try {
    const cartData = await API.cart.get();
    const count = cartData.items.reduce((total, item) => total + item.quantity, 0);
    
    // Update cart count in header
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
      cartCountEl.textContent = count;
      cartCountEl.style.display = count > 0 ? 'block' : 'none';
    }
  } catch (error) {
    console.error('Error updating cart count:', error);
  }
}

// Add this function to your existing shop.js file

// Initialize product actions
function initProductActions() {
  // Add to cart buttons
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      const productId = button.dataset.id;
      
      try {
        // Check if user is logged in
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = `./login.html?redirect=shop`;
          return;
        }
        
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        
        await API.cart.addToCart(productId, 1);
        
        // Show success message
        const toast = document.createElement('div');
        toast.className = 'toast success';
        toast.innerHTML = `
          <i class="fas fa-check-circle"></i>
          <span>Product added to cart</span>
          <a href="./cart.html" class="btn btn-small">View Cart</a>
        `;
        document.body.appendChild(toast);
        
        // Remove toast after 3 seconds
        setTimeout(() => {
          toast.classList.add('hide');
          setTimeout(() => toast.remove(), 300);
        }, 3000);
        
      } catch (error) {
        console.error('Error adding to cart:', error);
        
        // Show error message
        const toast = document.createElement('div');
        toast.className = 'toast error';
        toast.innerHTML = `
          <i class="fas fa-exclamation-circle"></i>
          <span>${error.message || 'Failed to add product to cart'}</span>
        `;
        document.body.appendChild(toast);
        
        // Remove toast after 3 seconds
        setTimeout(() => {
          toast.classList.add('hide');
          setTimeout(() => toast.remove(), 300);
        }, 3000);
        
      } finally {
        button.disabled = false;
        button.innerHTML = 'Add to Cart';
      }
    });
  });
  
  // Quick view buttons
  document.querySelectorAll('.quick-view').forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = button.dataset.id;
      openQuickView(productId);
    });
  });
  
  // Wishlist buttons
  document.querySelectorAll('.wishlist').forEach(button => {
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      
      // Check if user is logged in
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = `./login.html?redirect=shop`;
        return;
      }
      
      const isActive = button.getAttribute('aria-pressed') === 'true';
      button.setAttribute('aria-pressed', !isActive);
      
      // Add wishlist functionality here
    });
  });
}

// Call this function after rendering products
async function renderProducts(products) {
  const productGrid = document.getElementById('product-grid');
  productGrid.innerHTML = '';
  
  products.forEach(product => {
    const productCard = document.createElement('article');
    productCard.className = 'product-card';
    productCard.tabIndex = 0;
    productCard.dataset.id = product._id;
    productCard.dataset.title = product.title;
    productCard.dataset.category = product.category;
    productCard.dataset.price = product.price;
    productCard.dataset.rating = product.rating;
    productCard.dataset.stock = product.stock;
    
    productCard.innerHTML = `
      <div class="product-media">
        <button class="wishlist" aria-pressed="false" aria-label="Add ${product.title} to wishlist">♥</button>
        <span class="stock ${product.stock}">${product.stock === 'in' ? 'In stock' : product.stock === 'low' ? 'Low stock' : 'Out of stock'}</span>
        <picture>
          <img src="${product.images[0]}" width="800" height="1000" alt="${product.title}" loading="lazy" />
        </picture>
      </div>
      <div class="product-content">
        <h3 class="product-title">${product.title}</h3>
        <div class="product-rating" aria-label="Rated ${product.rating} out of 5">
          <span class="stars" aria-hidden="true">★★★★★</span>
          <span class="rating-val">${product.rating}</span>
        </div>
        <div class="product-price">
          <span class="price">$${product.price}</span>
        </div>
        <div class="product-actions">
          <button class="btn btn-primary add-to-cart" data-id="${product._id}" ${product.stock === 'out' ? 'disabled aria-disabled="true"' : ''}>Add to Cart</button>
          <button class="btn btn-ghost quick-view" data-id="${product._id}">Quick View</button>
        </div>
        <label class="compare">
          <input type="checkbox" class="compare-toggle" data-id="${product._id}" ${product.stock === 'out' ? 'disabled' : ''} />
          <span>Compare</span>
        </label>
      </div>
    `;
    
    productGrid.appendChild(productCard);
  });
  
  // Initialize product actions
  initProductActions();
}