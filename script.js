/* ---- LOADER ---- */
(function() {
    const loader = document.getElementById('loader');
    const pctEl = document.getElementById('loader-pct');
    let count = 0;
    const iv = setInterval(() => {
      count += Math.floor(Math.random() * 12) + 4;
      if (count >= 100) { count = 100; clearInterval(iv); }
      if (pctEl) pctEl.textContent = count + '%';
      if (count === 100) {
        setTimeout(() => { if (loader) loader.classList.add('hidden'); }, 300);
      }
    }, 60);
  })();
  
  /* ---- CURSOR ---- */
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  function animCursor() {
    if (dot) { dot.style.left = mx + 'px'; dot.style.top = my + 'px'; }
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    if (ring) { ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; }
    requestAnimationFrame(animCursor);
  }
  animCursor();
  
  /* ---- PARTICLES ---- */
  (function() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = window.innerWidth, H = window.innerHeight;
    canvas.width = W; canvas.height = H;
    const PARTICLE_COUNT = Math.min(80, Math.floor(W * 0.04));
    const particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.5 + 0.1
      });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(26,111,255,${p.alpha})`;
        ctx.fill();
      });
      // connect nearby
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(26,111,255,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener('resize', () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W; canvas.height = H;
    });
  })();
  
  /* ---- NAVBAR SCROLL ---- */
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('progress-bar');
  const backTop = document.getElementById('back-top');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (navbar) { scrollY > 60 ? navbar.classList.add('scrolled') : navbar.classList.remove('scrolled'); }
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.width = (scrollY / docH * 100) + '%';
    if (backTop) { scrollY > 400 ? backTop.classList.add('show') : backTop.classList.remove('show'); }
  });
  if (backTop) backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  
  /* ---- MOBILE MENU ---- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileClose = document.getElementById('mobile-close');
  if (hamburger) hamburger.addEventListener('click', () => { if(mobileMenu) mobileMenu.classList.add('open'); });
  if (mobileClose) mobileClose.addEventListener('click', () => { if(mobileMenu) mobileMenu.classList.remove('open'); });
  document.querySelectorAll('.mobile-link').forEach(l => {
    l.addEventListener('click', () => { if(mobileMenu) mobileMenu.classList.remove('open'); });
  });
  
  /* ---- THEME TOGGLE ---- */
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  let isDark = true;
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      isDark = !isDark;
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      if (themeIcon) { themeIcon.className = isDark ? 'fas fa-moon' : 'fas fa-sun'; }
    });
  }
  
  /* ---- SCROLL REVEAL ---- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObs.observe(el));
  
  /* ---- SKILL BARS ---- */
  const skillObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.skill-fill').forEach(fill => {
          const w = fill.getAttribute('data-width');
          fill.style.width = w + '%';
        });
        skillObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  const skillsSection = document.querySelector('.skills-list');
  if (skillsSection) skillObs.observe(skillsSection);
  
  /* ---- FAQ ACCORDION ---- */
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
  
  /* ---- PORTFOLIO FILTERS ---- */
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      document.querySelectorAll('.portfolio-card').forEach(card => {
        const cat = card.getAttribute('data-cat');
        if (filter === 'all' || cat === filter) {
          card.style.display = '';
          card.removeAttribute('data-hidden');
        } else {
          card.style.display = 'none';
          card.setAttribute('data-hidden', 'true');
        }
      });
    });
  });
  emailjs.init({
  publicKey: 'iAQIOwG1ovyZGw_zd'
});
  
  /* ---- CONTACT FORM VALIDATION ---- */
  const contactForm = document.getElementById('contact-form');
  const formSubmit = document.getElementById('form-submit');

if (contactForm && formSubmit) {
  contactForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const name = document.getElementById('cf-name');
    const email = document.getElementById('cf-email');
    const phone = document.getElementById('cf-phone');
    const service = document.getElementById('cf-service');
    const msg = document.getElementById('cf-msg');
    const success = document.getElementById('form-success');
    const submitError = document.getElementById('form-submit-error');

    let valid = true;

    const showError = (fieldId, errorId) => {
      document.getElementById(fieldId).classList.add('error');
      document.getElementById(errorId).classList.add('show');
    };

    [['cf-name', 'err-name'], ['cf-email', 'err-email'], ['cf-service', 'err-service'], ['cf-msg', 'err-msg']]
      .forEach(([fieldId, errorId]) => {
        document.getElementById(fieldId).classList.remove('error');
        document.getElementById(errorId).classList.remove('show');
      });
    if (submitError) {
      submitError.textContent = '';
      submitError.classList.remove('show');
    }
    if (success) success.classList.remove('show');

    // Get the actual values
    const nameValue = name.value.trim();
    const emailValue = email.value.trim();
    const phoneValue = phone.value.trim();
    const serviceValue = service.value;
    const messageValue = msg.value.trim();

    // Validation
    if (!nameValue) {
      showError('cf-name', 'err-name');
      valid = false;
    }

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValue || !emailRx.test(emailValue)) {
      showError('cf-email', 'err-email');
      valid = false;
    }

    if (!serviceValue) {
      showError('cf-service', 'err-service');
      valid = false;
    }

    if (!messageValue) {
      showError('cf-msg', 'err-msg');
      valid = false;
    }

    if (!valid) return;

    // Loading
    formSubmit.disabled = true;
    formSubmit.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {

      console.log('Sending:', {
        name: nameValue,
        email: emailValue,
        phone: phoneValue,
        service: serviceValue,
        message: messageValue
      });

      const { error } = await supabaseClient
        .from('contact_messages')
        .insert([{
          name: nameValue,
          email: emailValue,
          phone: phoneValue,
          service: serviceValue,
          message: messageValue
        }]);

      if (error) {
        console.error('Supabase insert error:', error);
        throw error;
      }

      let emailError = null;
      try {
        await emailjs.send('service_ici4ua2', 'template_i938vzc', {
          name: nameValue,
          email: emailValue,
          phone: phoneValue,
          service: serviceValue,
          message: messageValue
        });
      } catch (error) {
        console.error('EmailJS notification error:', error);
        emailError = error;
      }

      // Success
      if (success) {
        success.classList.add('show');
      }

      if (emailError && submitError) {
        submitError.textContent = 'Your message was saved, but the email notification could not be sent.';
        submitError.classList.add('show');
      }

      formSubmit.innerHTML =
        '<i class="fas fa-check"></i> Sent!';

      // Clear fields
      name.value = '';
      email.value = '';
      phone.value = '';
      service.value = '';
      msg.value = '';

      // Reset after 4 seconds
      setTimeout(() => {

        formSubmit.innerHTML =
          '<i class="fas fa-paper-plane"></i> Send Message';

        formSubmit.disabled = false;

        if (success) {
          success.classList.remove('show');
        }

      }, 4000);

    } catch (error) {

      console.error('Message submission failed:', error);

      formSubmit.disabled = false;

      formSubmit.innerHTML =
        '<i class="fas fa-exclamation-circle"></i> Try Again';

      if (submitError) {
        submitError.textContent = 'Your message could not be sent. Please try again.';
        submitError.classList.add('show');
      }
    }
  });
}
  /* ---- ACTIVE NAV HIGHLIGHT ---- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
    navLinks.forEach(a => {
      a.style.color = '';
      if (a.getAttribute('href') === '#' + cur) a.style.color = 'var(--blue-bright)';
    });
  }, { passive: true });