// Auth functionality for login and registration

document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in
  checkAuthStatus();
  
  // Login form submission
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      const errorMsg = document.getElementById('login-error');
      const submitBtn = document.querySelector('#login-form button[type="submit"]');
      
      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Logging in...';
        errorMsg.textContent = '';
        
        await API.auth.login({ email, password });
        window.location.href = './index.html';
      } catch (error) {
        errorMsg.textContent = error.message || 'Login failed. Please check your credentials.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Login';
      }
    });
  }
  
  // Registration form submission
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('register-name').value;
      const email = document.getElementById('register-email').value;
      const password = document.getElementById('register-password').value;
      const confirmPassword = document.getElementById('register-confirm-password').value;
      const errorMsg = document.getElementById('register-error');
      const submitBtn = document.querySelector('#register-form button[type="submit"]');
      
      // Validate passwords match
      if (password !== confirmPassword) {
        errorMsg.textContent = 'Passwords do not match';
        return;
      }
      
      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Creating account...';
        errorMsg.textContent = '';
        
        await API.auth.register({ name, email, password });
        await API.auth.login({ email, password });
        window.location.href = './index.html';
      } catch (error) {
        errorMsg.textContent = error.message || 'Registration failed. Please try again.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Create Account';
      }
    });
  }
  
  // Logout functionality
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      API.auth.logout();
      window.location.href = './index.html';
    });
  }
});

// Check authentication status and update UI accordingly
async function checkAuthStatus() {
  try {
    const user = await API.auth.getProfile();
    
    if (user) {
      // User is logged in
      document.querySelectorAll('.auth-logged-out').forEach(el => el.style.display = 'none');
      document.querySelectorAll('.auth-logged-in').forEach(el => el.style.display = 'block');
      
      // Set user name if element exists
      const userNameEl = document.getElementById('user-name');
      if (userNameEl) {
        userNameEl.textContent = user.name;
      }
      
      // Show admin controls if user is admin
      if (user.isAdmin) {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'block');
      }
    } else {
      // User is not logged in
      document.querySelectorAll('.auth-logged-in').forEach(el => el.style.display = 'none');
      document.querySelectorAll('.auth-logged-out').forEach(el => el.style.display = 'block');
      document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    }
  } catch (error) {
    console.error('Error checking auth status:', error);
  }
}