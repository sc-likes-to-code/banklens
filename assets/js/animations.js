// BankLens Animations & Interactive Transitions Engine

const BankLensAnimations = {
  init() {
    this.handleSkeletonTransition();
    this.setupIntersectionObserver();
  },

  // Simulate skeleton screen load delays
  handleSkeletonTransition() {
    const skeletons = document.querySelectorAll('.skeleton-wrapper');
    const realContent = document.querySelectorAll('.content-loaded-wrapper');

    if (skeletons.length === 0) {
      // If no skeletons, initialize counters immediately
      this.animateCounters();
      return;
    }

    // Hide real content initial state
    realContent.forEach(el => el.classList.add('hidden'));

    // Trigger skeleton hide after a realistic mock server latency (800ms)
    setTimeout(() => {
      skeletons.forEach(el => el.classList.add('hidden'));
      realContent.forEach(el => {
        el.classList.remove('hidden');
        el.classList.add('animated', 'slide-up');
      });

      // After content is visible, animate counters and chart renderings
      this.animateCounters();

      // Trigger chart animations specifically after showing content
      if (window.BankLensCharts && typeof window.BankLensCharts.rebuildCharts === 'function') {
        window.BankLensCharts.rebuildCharts();
      }
    }, 750);
  },

  // Number Counter Increment Animation
  animateCounters() {
    const counters = document.querySelectorAll('.counter-val');
    
    counters.forEach(counter => {
      const targetStr = counter.getAttribute('data-target');
      if (!targetStr) return;

      const target = parseFloat(targetStr);
      const isPercent = counter.getAttribute('data-percent') === 'true';
      const isCurrency = counter.getAttribute('data-currency') === 'true';
      
      let start = 0;
      const duration = 1200; // 1.2 seconds animation
      const startTime = performance.now();

      // Format utility helper inside animations
      const formatNum = (val) => {
        if (isPercent) {
          return val.toFixed(2) + '%';
        }
        if (isCurrency) {
          return '$' + Math.floor(val).toLocaleString('en-US');
        }
        return Math.floor(val).toLocaleString('en-US');
      };

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing out quadratic function
        const easeProgress = progress * (2 - progress);
        
        const currentValue = start + easeProgress * (target - start);
        counter.textContent = formatNum(currentValue);

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = formatNum(target);
        }
      };

      requestAnimationFrame(updateCounter);
    });
  },

  // Intersection Observer for scroll reveal animations
  setupIntersectionObserver() {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated', 'slide-up');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    revealElements.forEach(el => observer.observe(el));
  }
};

// Export to window
window.BankLensAnimations = BankLensAnimations;
