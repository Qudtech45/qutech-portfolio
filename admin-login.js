const loginForm = document.getElementById('login-form');
const loginButton = document.getElementById('login-button');
const loginError = document.getElementById('login-error');

(async () => {
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (user) window.location.replace('admin.html');
})();

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  loginError.hidden = true;
  loginButton.disabled = true;
  loginButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: document.getElementById('login-email').value.trim(),
    password: document.getElementById('login-password').value
  });

  if (error) {
    loginError.textContent = error.message || 'Sign in failed. Please check your details.';
    loginError.hidden = false;
    loginButton.disabled = false;
    loginButton.innerHTML = '<i class="fas fa-arrow-right-to-bracket"></i> Sign in';
    return;
  }

  window.location.replace('admin.html');
});
