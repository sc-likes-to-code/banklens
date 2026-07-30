// BankLens Navigation & Theme Engine

const BankLensNavigation = {
  init() {
    this.setupActiveLinks();
    this.setupMobileMenu();
    this.setupThemeToggle();
    this.setupDateDisplay();
  },

  // Highlight active sidebar navigation links
  setupActiveLinks() {
    const currentPath = window.location.pathname;
    const links = document.querySelectorAll('.sidebar-menu-link');
    
    links.forEach(link => {
      const href = link.getAttribute('href');
      const li = link.closest('.sidebar-menu-item');
      
      if (!li) return;

      // Extract filename from href and pathname
      const pageName = href.split('/').pop();
      const pathName = currentPath.split('/').pop();

      // Matching cases: 
      // 1. Exact match (dashboard.html = dashboard.html)
      // 2. Fallback for root path (e.g. '/' or 'index.html' matches 'dashboard.html' or index)
      if (pathName === pageName || 
         (pathName === '' && pageName === 'dashboard.html') || 
         (pathName === 'index.html' && pageName === 'dashboard.html')) {
        li.classList.add('active');
      } else {
        li.classList.remove('active');
      }
    });
  },

  // Responsive Hamburger toggle Drawer logic
  setupMobileMenu() {
    const toggleBtn = document.querySelector('.menu-toggle-btn');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');

    if (!toggleBtn || !sidebar || !overlay) return;

    const openMenu = () => {
      sidebar.classList.add('show');
      overlay.classList.add('show');
    };

    const closeMenu = () => {
      sidebar.classList.remove('show');
      overlay.classList.remove('show');
    };

    toggleBtn.addEventListener('click', openMenu);
    overlay.addEventListener('click', closeMenu);
    
    // Close mobile drawer when resizing back to desktop sizes
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024) {
        closeMenu();
      }
    });

    // Support close on link click for tablets/mobiles
    const links = document.querySelectorAll('.sidebar-menu-link');
    links.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 1024) {
          closeMenu();
        }
      });
    });
  },

  // Theme Toggler (Light & Dark theme settings)
  setupThemeToggle() {
    const themeBtn = document.querySelector('.theme-toggle-btn');
    if (!themeBtn) return;

    // Load initial theme from localStorage
    const savedTheme = localStorage.getItem('banklens-theme') || 'light';
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-theme');
      this.updateThemeButtonUI(true);
    } else {
      document.body.classList.remove('dark-theme');
      this.updateThemeButtonUI(false);
    }

    themeBtn.addEventListener('click', () => {
      const isDark = document.body.classList.toggle('dark-theme');
      localStorage.setItem('banklens-theme', isDark ? 'dark' : 'light');
      this.updateThemeButtonUI(isDark);

      // Rebuild Chart.js canvas elements for theme adjustment
      if (window.BankLensCharts && typeof window.BankLensCharts.rebuildCharts === 'function') {
        window.BankLensCharts.rebuildCharts();
      }
    });

    // Support keyboard shortcut for toggling themes (Ctrl + /)
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault();
        themeBtn.click();
      }
    });
  },

  // Update theme button text & icon classes
  updateThemeButtonUI(isDark) {
    const label = document.querySelector('.theme-toggle-label');
    const icon = document.querySelector('.theme-toggle-icon');
    
    if (!label || !icon) return;

    if (isDark) {
      label.textContent = 'Light Mode';
      icon.setAttribute('data-lucide', 'sun');
    } else {
      label.textContent = 'Dark Mode';
      icon.setAttribute('data-lucide', 'moon');
    }

    // Trigger Lucide to re-render the dynamic icons
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  },

  // Setup Date string inside Sticky Navbar
  setupDateDisplay() {
    const dateContainer = document.querySelector('.navbar-date');
    if (!dateContainer) return;

    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    const today = new Date();
    dateContainer.textContent = today.toLocaleDateString('en-US', options);
  }
};

// Export to window
window.BankLensNavigation = BankLensNavigation;
