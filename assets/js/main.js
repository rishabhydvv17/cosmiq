document.addEventListener('DOMContentLoaded', () => {
  initPageLoader();
  initCustomCursor();
  initScrollReveals();
  initMagneticButtons();
  initHeaderScroll();
  initMobileMenu();
});

/* --- Page Transition / Loader --- */
function initPageLoader() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.6s ease-out';
  
  // Fade in body
  setTimeout(() => {
    document.body.style.opacity = '1';
  }, 100);

  // Intercept links for fade-out transition
  const links = document.querySelectorAll('a:not([target="_blank"]):not([href^="#"]):not([href^="tel:"]):not([href^="mailto:"]):not([href^="https://wa.me"])');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      // Ignore if CMD/Ctrl clicked
      if (e.metaKey || e.ctrlKey) return;
      
      e.preventDefault();
      const targetUrl = link.href;
      
      document.body.style.opacity = '0';
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 500); // matches transition time
    });
  });
}

/* --- Custom Cursor --- */
function initCustomCursor() {
  // Create cursor elements dynamically
  const cursorDot = document.createElement('div');
  cursorDot.classList.add('custom-cursor');
  const cursorOutline = document.createElement('div');
  cursorOutline.classList.add('custom-cursor-outline');

  document.body.appendChild(cursorDot);
  document.body.appendChild(cursorOutline);

  let mouseX = 0, mouseY = 0;
  let outlineX = 0, outlineY = 0;
  
  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  // Smooth trailing logic for outline cursor
  function animateOutline() {
    // Easing formula: position += (target - position) * easing_factor
    outlineX += (mouseX - outlineX) * 0.15;
    outlineY += (mouseY - outlineY) * 0.15;

    cursorOutline.style.left = `${outlineX}px`;
    cursorOutline.style.top = `${outlineY}px`;

    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  // Hover states over interactive elements
  const hoverElements = document.querySelectorAll('a, button, .option-box, .filter-tab, .slider-handle-bar');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('hovering-link');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('hovering-link');
    });
  });

  // Dark background section cursors
  const darkSections = document.querySelectorAll('.doctor-section, .footer');
  darkSections.forEach(section => {
    section.addEventListener('mouseenter', () => {
      document.body.classList.add('hovering-dark');
    });
    section.addEventListener('mouseleave', () => {
      document.body.classList.remove('hovering-dark');
    });
  });
}

/* --- Scroll-triggered Reveals --- */
function initScrollReveals() {
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-active');
        observer.unobserve(entry.target); // trigger once
      }
    });
  }, observerOptions);

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });
}

/* --- Magnetic Buttons --- */
function initMagneticButtons() {
  const magneticButtons = document.querySelectorAll('.btn-magnetic, .btn-primary, .btn-secondary, .btn-terracotta, .btn-nav');
  
  magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      // Calculate mouse offset from center of button
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Translate button slightly (max 15px)
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      
      // If there is a text inside, translate it even more slightly for parallax depth
      const btnText = btn.querySelector('span');
      if (btnText) {
        btnText.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
      }
    });

    btn.addEventListener('mouseleave', () => {
      // Reset position
      btn.style.transform = '';
      const btnText = btn.querySelector('span');
      if (btnText) {
        btnText.style.transform = '';
      }
    });
  });
}

/* --- Header Scroll Transitions --- */
function initHeaderScroll() {
  const header = document.querySelector('.header-nav');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* --- Mobile Menu --- */
function initMobileMenu() {
  const menuToggle = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.mobile-menu-drawer');
  const drawerLinks = document.querySelectorAll('.mobile-nav-links a');

  if (!menuToggle || !drawer) return;

  function toggleMenu() {
    menuToggle.classList.toggle('active');
    drawer.classList.toggle('active');
    
    // Prevent scrolling behind menu
    if (drawer.classList.contains('active')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  menuToggle.addEventListener('click', toggleMenu);

  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      toggleMenu();
    });
  });
}
