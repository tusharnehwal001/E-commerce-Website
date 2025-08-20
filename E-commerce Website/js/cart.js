// Cart functionality

document.addEventListener('DOMContentLoaded', () => {
  // Initialize cart page
  initCart();
});

async function initCart() {
  try {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = './login.html?redirect=cart';
      return;
    }
    
    // Get DOM elements
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    // Set loading state
    cartItemsContainer.innerHTML = '<div class="loading">Loading your cart...</div>';
    
    // Fetch cart items
    const cart = await API.cart.getCart();
    
    if (!cart || !cart.items || cart.items.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="empty-cart">
          <i class="fas fa-shopping-cart fa-3x"></i>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added any items to your cart yet.</p>
          <a href="./shop.html" class="btn btn-primary">Continue Shopping</a>
        </div>
      `;
      cartSummary.style.display = 'none';
      return;
    }
    
    // Render cart items
    renderCartItems(cart.items, cartItemsContainer);
    
    // Calculate and display summary
    updateCartSummary(cart.items, cartSummary);
    
    // Enable checkout button
    checkoutBtn.addEventListener('click', () => {
      window.location.href = './checkout.html';
    });
    
  } catch (error) {
    console.error('Error initializing cart:', error);
    const cartItemsContainer = document.getElementById('cart-items');
    cartItemsContainer.innerHTML = `<div class="error-message">Failed to load cart. Please try again later.</div>`;
  }
}

function renderCartItems(items, container) {
  container.innerHTML = '';
  
  items.forEach(item => {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
      <div class="cart-item-image">
        <img src="${item.product.images[0]}" alt="${item.product.title}" />
      </div>
      <div class="cart-item-details">
        <h3 class="cart-item-title">${item.product.title}</h3>
        <div class="cart-item-meta">
          ${item.size ? `<span class="cart-item-size">Size: ${item.size}</span>` : ''}
          ${item.color ? `<span class="cart-item-color">Color: ${item.color}</span>` : ''}
        </div>
        <div class="cart-item-price">$${item.product.price}</div>
      </div>
      <div class="cart-item-quantity">
        <button class="quantity-btn decrease" data-id="${item.product._id}" ${item.quantity <= 1 ? 'disabled' : ''}>
          <i class="fas fa-minus"></i>
        </button>
        <span class="quantity">${item.quantity}</span>
        <button class="quantity-btn increase" data-id="${item.product._id}">
          <i class="fas fa-plus"></i>
        </button>
      </div>
      <div class="cart-item-subtotal">
        $${(item.product.price * item.quantity).toFixed(2)}
      </div>
      <button class="cart-item-remove" data-id="${item.product._id}">
        <i class="fas fa-trash"></i>
      </button>
    `;
    
    container.appendChild(cartItem);
  });
  
  // Add event listeners for quantity buttons and remove buttons
  addCartEventListeners();
}

function updateCartSummary(items, container) {
  const subtotal = items.reduce((total, item) => {
    return total + (item.product.price * item.quantity);
  }, 0);
  
  const shipping = subtotal > 100 ? 0 : 10;
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + shipping + tax;
  
  container.querySelector('.summary-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  container.querySelector('.summary-shipping').textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
  container.querySelector('.summary-tax').textContent = `$${tax.toFixed(2)}`;
  container.querySelector('.summary-total').textContent = `$${total.toFixed(2)}`;
}

function addCartEventListeners() {
  // Quantity decrease buttons
  document.querySelectorAll('.quantity-btn.decrease').forEach(button => {
    button.addEventListener('click', async () => {
      const productId = button.dataset.id;
      try {
        await API.cart.updateQuantity(productId, -1);
        await initCart(); // Refresh cart
      } catch (error) {
        console.error('Error updating quantity:', error);
      }
    });
  });
  
  // Quantity increase buttons
  document.querySelectorAll('.quantity-btn.increase').forEach(button => {
    button.addEventListener('click', async () => {
      const productId = button.dataset.id;
      try {
        await API.cart.updateQuantity(productId, 1);
        await initCart(); // Refresh cart
      } catch (error) {
        console.error('Error updating quantity:', error);
      }
    });
  });
  
  // Remove buttons
  document.querySelectorAll('.cart-item-remove').forEach(button => {
    button.addEventListener('click', async () => {
      const productId = button.dataset.id;
      try {
        await API.cart.removeItem(productId);
        await initCart(); // Refresh cart
      } catch (error) {
        console.error('Error removing item:', error);
      }
    });
  });
}