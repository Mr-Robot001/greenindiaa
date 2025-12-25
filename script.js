// Fade-in on scroll using IntersectionObserver
(function(){
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  var revealEls = document.querySelectorAll('.reveal');
  for (var i=0;i<revealEls.length;i++) observer.observe(revealEls[i]);
})();

// Back to Top button
(function(){
  var btn = document.getElementById('backToTop');
  if (!btn) return;
  function toggle(){
    if (window.scrollY > 250) {
      btn.style.display = 'block';
    } else {
      btn.style.display = 'none';
    }
  }
  window.addEventListener('scroll', toggle);
  toggle();
  btn.addEventListener('click', function(){
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// Scroll progress bar
(function(){
  var bar = document.querySelector('#scrollProgress .bar');
  if (!bar) return;
  function update(){
    var doc = document.documentElement;
    var scrollTop = doc.scrollTop || document.body.scrollTop;
    var scrollHeight = doc.scrollHeight - doc.clientHeight;
    var pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// Plant a Tree counter with localStorage persistence
(function(){
  var display = document.getElementById('treeCount');
  var button = document.getElementById('plantTreeBtn');
  if (!display || !button) return;

  var KEY = 'greenindia_tree_count_v1';
  var count = parseInt(localStorage.getItem(KEY) || '0', 10);
  if (isNaN(count)) count = 0;

  function render(){
    display.textContent = count.toLocaleString();
  }
  render();

  button.addEventListener('click', function(){
    count += 1;
    localStorage.setItem(KEY, String(count));
    render();
    button.classList.add('pulse');
    setTimeout(function(){ button.classList.remove('pulse'); }, 250);
  });
})();

// In-page navigation (smooth scroll + active state)
(function(){
  var links = document.querySelectorAll('.site-nav .nav-links a[href^="#"]');
  if (!links.length) return;

  var sections = [];
  for (var i=0; i<links.length; i++){
    (function(link){
      var targetId = link.getAttribute('href').slice(1);
      var section = document.getElementById(targetId);
      if (!section) return;
      sections.push({ id: targetId, el: section, link: link });

      link.addEventListener('click', function(e){
        if (!section) return;
        e.preventDefault();
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    })(links[i]);
  }
  if (!sections.length) return;

  function onScroll(){
    var scrollPos = window.scrollY + 150;
    var currentId = sections[0].id;
    for (var i=0; i<sections.length; i++){
      if (scrollPos >= sections[i].el.offsetTop - 140){
        currentId = sections[i].id;
      }
    }
    for (var j=0; j<sections.length; j++){
      if (sections[j].id === currentId){
        sections[j].link.classList.add('active');
      } else {
        sections[j].link.classList.remove('active');
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();

// Theme toggle (light/dark mode with persistence)
(function(){
  var btn = document.getElementById('themeToggle');
  if (!btn) return;
  var KEY = 'greenindia_theme_v1';
  var stored = localStorage.getItem(KEY);
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var current = stored || (prefersDark ? 'dark' : 'light');

  function render(theme){
    var isDark = theme === 'dark';
    document.body.classList.toggle('theme-dark', isDark);
    btn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  }

  btn.addEventListener('click', function(){
    current = (current === 'dark') ? 'light' : 'dark';
    localStorage.setItem(KEY, current);
    render(current);
  });

  render(current);
})();

// Impact chart (Chart.js)
(function(){
  var canvas = document.getElementById('impactChart');
  if (!canvas || typeof Chart === 'undefined') return;
  var ctx = canvas.getContext('2d');
  var impactChart;

  function createChart(theme){
    if (impactChart) {
      impactChart.destroy();
    }
    var isDark = theme === 'dark';
    var textColor = isDark ? '#e3f2e7' : '#2c3a32';
    var gridColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.05)';
    var tooltipBg = isDark ? '#0f2016' : '#ffffff';
    var tooltipTitle = isDark ? '#e3f2e7' : '#1c2a22';
    var tooltipBody = isDark ? '#d8f5e4' : '#1c2a22';

    var gradientTrees = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradientTrees.addColorStop(0, isDark ? 'rgba(155,231,177,0.85)' : 'rgba(46,125,50,0.8)');
    gradientTrees.addColorStop(1, isDark ? 'rgba(26,73,46,0.2)' : 'rgba(46,125,50,0.2)');

    var gradientPollution = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradientPollution.addColorStop(0, isDark ? 'rgba(255,183,131,0.9)' : 'rgba(255,138,101,0.9)');
    gradientPollution.addColorStop(1, isDark ? 'rgba(109,51,34,0.25)' : 'rgba(255,204,188,0.2)');

    impactChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['2021', '2022', '2023', '2024'],
        datasets: [
          {
            label: 'Pollution Reduction (%)',
            data: [12, 18, 24, 33],
            borderColor: isDark ? '#ffb783' : '#ff8a65',
            backgroundColor: gradientPollution,
            borderWidth: 3,
            tension: 0.35,
            fill: true,
            pointRadius: 4,
            pointBackgroundColor: isDark ? '#ffb783' : '#ff7043'
          },
          {
            label: 'Tree Planting Growth (k saplings)',
            data: [50, 78, 120, 185],
            borderColor: isDark ? '#9be7b1' : '#2e7d32',
            backgroundColor: gradientTrees,
            borderWidth: 3,
            tension: 0.35,
            fill: true,
            pointRadius: 4,
            pointBackgroundColor: isDark ? '#9be7b1' : '#1b5e20'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: { color: textColor, font: { family: 'Poppins', size: 12 } }
          },
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: tooltipTitle,
            bodyColor: tooltipBody,
            borderColor: isDark ? '#9be7b1' : '#2e7d32',
            borderWidth: 1,
            titleFont: { family: 'Poppins', size: 13 },
            bodyFont: { family: 'Open Sans', size: 12 }
          }
        },
        scales: {
          x: {
            ticks: { color: textColor },
            grid: { color: gridColor }
          },
          y: {
            beginAtZero: true,
            ticks: { color: textColor },
            grid: { color: gridColor }
          }
        }
      }
    });
  }

  function init(){
    var currentTheme = document.body.classList.contains('theme-dark') ? 'dark' : 'light';
    createChart(currentTheme);
    window.addEventListener('themechange', function(e){
      createChart(e.detail);
    });
  }

  init();
})();

// Cursor trail animation
(function(){
  var trail = document.querySelector('.cursor-trail');
  if (!trail) return;
  var dots = trail.querySelectorAll('span');
  var lastX = 0;
  var lastY = 0;
  var ticking = false;

  function moveTrail(x, y){
    dots.forEach(function(dot, index){
      var delay = index * 50;
      setTimeout(function(){
        dot.style.left = x + 'px';
        dot.style.top = y + 'px';
        dot.style.opacity = 0.8;
      }, delay);
    });
  }

  function onMouseMove(e){
    lastX = e.clientX;
    lastY = e.clientY;
    if (!ticking){
      window.requestAnimationFrame(function(){
        moveTrail(lastX, lastY);
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('mousemove', onMouseMove, { passive: true });
})();

// Contact form validation (simple required checks)
(function(){
  var form = document.getElementById('contactForm');
  if (!form) return;
  function showError(input, message){
    input.classList.add('is-invalid');
    var small = input.nextElementSibling;
    if (!small || !small.classList || !small.classList.contains('invalid-feedback')){
      small = document.createElement('div');
      small.className = 'invalid-feedback';
      input.parentNode.insertBefore(small, input.nextSibling);
    }
    small.textContent = message;
  }
  function clearError(input){
    input.classList.remove('is-invalid');
    var small = input.nextElementSibling;
    if (small && small.classList && small.classList.contains('invalid-feedback')){
      small.textContent = '';
    }
  }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var inputs = form.querySelectorAll('input, textarea');
    var hasError = false;
    for (var i=0;i<inputs.length;i++){
      var el = inputs[i];
      if (!el.value || el.value.trim() === ''){
        hasError = true;
        showError(el, 'This field is required.');
      } else {
        clearError(el);
      }
    }
    if (!hasError){
      alert('Thanks! Your message has been recorded.');
      form.reset();
      var invalids = form.querySelectorAll('.is-invalid');
      for (var j=0;j<invalids.length;j++){ invalids[j].classList.remove('is-invalid'); }
      var feedbacks = form.querySelectorAll('.invalid-feedback');
      for (var k=0;k<feedbacks.length;k++){ feedbacks[k].textContent = ''; }
    }
  });
})();

// Mobile menu toggle
(function(){
  var toggle = document.getElementById('mobileMenuToggle');
  var navLinks = document.getElementById('navLinks');
  if (!toggle || !navLinks) return;
  
  var icon = toggle.querySelector('i');
  
  toggle.addEventListener('click', function(){
    navLinks.classList.toggle('active');
    if (navLinks.classList.contains('active')) {
      icon.classList.remove('fa-bars');
      icon.classList.add('fa-times');
    } else {
      icon.classList.remove('fa-times');
      icon.classList.add('fa-bars');
    }
  });
  
  // Close menu when clicking on a link
  var links = navLinks.querySelectorAll('a');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', function(){
      navLinks.classList.remove('active');
      if (icon) {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
      }
    });
  }
})();

// Introduction Overlay with 10-second timer
(function(){
  var timerInterval = null;
  var isInitialized = false;
  
  function initIntro() {
    // Prevent multiple initializations
    if (isInitialized) return;
    isInitialized = true;
    
    var introOverlay = document.getElementById('introOverlay');
    if (!introOverlay) {
      console.log('Intro overlay not found');
      return;
    }
    
    var KEY = 'greenindia_intro_shown_v1';
    var hasSeenIntro = localStorage.getItem(KEY);
    
    // Check if intro has been shown before
    if (hasSeenIntro === 'true') {
      introOverlay.classList.add('hidden');
      document.body.style.overflow = '';
      return;
    }
    
    // Ensure overlay is visible
    introOverlay.classList.remove('hidden');
    
    var timeLeft = 10;
    var timerCount = document.getElementById('timerCount');
    var timerText = document.getElementById('timerText');
    var progressFill = document.getElementById('progressFill');
    var skipButton = document.getElementById('skipButton');
    
    if (!timerCount || !timerText || !progressFill || !skipButton) {
      console.error('Intro timer elements not found');
      return;
    }
    
    // Initialize display
    timerCount.textContent = timeLeft;
    timerText.textContent = timeLeft;
    progressFill.style.width = '0%';
    
    function updateTimer() {
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        hideIntro();
        return;
      }
      
      timerCount.textContent = timeLeft;
      timerText.textContent = timeLeft;
      progressFill.style.width = ((10 - timeLeft) / 10 * 100) + '%';
      
      timeLeft--;
    }
    
    function hideIntro() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      introOverlay.classList.add('hidden');
      localStorage.setItem(KEY, 'true');
      // Allow body to scroll
      document.body.style.overflow = '';
    }
    
    skipButton.addEventListener('click', function(){
      hideIntro();
    });
    
    // Prevent body scroll while intro is showing
    document.body.style.overflow = 'hidden';
    
    // Start the timer after a short delay to ensure everything is ready
    setTimeout(function() {
      timerInterval = setInterval(updateTimer, 1000);
    }, 500);
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(initIntro, 200);
    });
  } else {
    // DOM is already loaded
    setTimeout(initIntro, 200);
  }
})();


