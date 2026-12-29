/* Pages module – adds top navigation and renders simple static pages */
(() => {
  const topNav = document.getElementById('top-nav');
  const links = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'features', label: 'Features' },
    { id: 'services', label: 'Services' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'login', label: 'Login' },
    { id: 'signup', label: 'Sign up' },
    { id: 'tenant-dashboard', label: 'Tenant Dashboard' },
    { id: 'super-admin', label: 'Super Admin' }
  ];

  const render = (html) => {
    const main = document.getElementById('main-content');
    main.innerHTML = html;
  };

  const homePage = () => render(`<h2>Welcome to WareSys</h2><p>Track goods moving in, out, and between warehouses. Managers and store‑keepers get real‑time visibility.</p>`);
  const aboutPage = () => render(`<h2>About WareSys</h2><p>WareSys helps organizations manage inventory across multiple locations, providing accurate stock levels and audit trails.</p>`);
  const featuresPage = () => render(`<h2>Features</h2><ul><li>Real‑time stock counts</li><li>Multi‑warehouse transfers</li><li>Audit logs</li><li>Role‑based dashboards</li></ul>`);
  const servicesPage = () => render(`<h2>Services</h2><p>Consulting, implementation, and support for warehouse optimization.</p>`);
  const pricingPage = () => render(`<h2>Pricing</h2><p>PKR 6,000 per month – Demo plan with full feature access.</p>`);
  const contactPage = () => {
    render(`
      <h2>Contact Us</h2>
      <form id="contact-form">
        <label>Name:<br><input type="text" name="name" required></label><br>
        <label>Email:<br><input type="email" name="email" required></label><br>
        <label>Message:<br><textarea name="message" required></textarea></label><br>
        <button type="submit">Send</button>
      </form>
      <div id="contact-msg" role="status" aria-live="polite"></div>
    `);
    document.getElementById('contact-form').addEventListener('submit', e => {
      e.preventDefault();
      const form = e.target;
      const entry = {
        id: Date.now(),
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        message: form.message.value.trim(),
        date: new Date().toISOString()
      };
      const stored = JSON.parse(localStorage.getItem('contact-messages') || '[]');
      stored.push(entry);
      localStorage.setItem('contact-messages', JSON.stringify(stored));
      document.getElementById('contact-msg').textContent = 'Your message has been saved. Thank you!';
      form.reset();
    });
  };
  const loginPage = () => {
    render(`
      <h2>Login (Demo)</h2>
      <form id="login-form">
        <label>Role:<br>
          <select name="role">
            <option value="manager">Manager</option>
            <option value="storekeeper">Store‑keeper</option>
          </select>
        </label><br>
        <button type="submit">Switch Role</button>
      </form>
      <div id="login-msg" role="status" aria-live="polite"></div>
    `);
    document.getElementById('login-form').addEventListener('submit', e => {
      e.preventDefault();
      const role = e.target.role.value;
      localStorage.setItem('user-role', role);
      document.getElementById('login-msg').textContent = `Role switched to ${role}.`;
    });
  };
  const signupPage = () => {
    render(`
      <h2>Sign up (Demo)</h2>
      <form id="signup-form">
        <label>Name:<br><input type="text" name="name" required></label><br>
        <label>Email:<br><input type="email" name="email" required></label><br>
        <label>Company:<br><input type="text" name="company" required></label><br>
        <button type="submit">Register</button>
      </form>
      <div id="signup-msg" role="status" aria-live="polite"></div>
    `);
    document.getElementById('signup-form').addEventListener('submit', e => {
      e.preventDefault();
      document.getElementById('signup-msg').textContent = 'Demo registration saved locally.';
    });
  };
  const tenantDashboardPage = () => {
    if (typeof showDashboard === 'function') {
      showDashboard();
    } else {
      render('<p>Dashboard function not available.</p>');
    }
  };
  const superAdminPage = () => {
    const tenants = JSON.parse(localStorage.getItem('tenants') || '[]');
    const plans = JSON.parse(localStorage.getItem('plans') || '[]');
    const subs = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    render(`
      <h2>Super Admin</h2>
      <p>Tenants: ${tenants.length}</p>
      <p>Plans: ${plans.length}</p>
      <p>Subscriptions: ${subs.length}</p>
    `);
  };

  const pageMap = {
    home: homePage,
    about: aboutPage,
    features: featuresPage,
    services: servicesPage,
    pricing: pricingPage,
    contact: contactPage,
    login: loginPage,
    signup: signupPage,
    'tenant-dashboard': tenantDashboardPage,
    'super-admin': superAdminPage
  };

  // Build navigation buttons
  links.forEach(l => {
    const btn = document.createElement('button');
    btn.textContent = l.label;
    btn.id = `nav-${l.id}`;
    btn.type = 'button';
    btn.onclick = () => {
      const fn = pageMap[l.id];
      if (fn) fn();
    };
    topNav.appendChild(btn);
  });

  // Default to Home on load
  homePage();
})();