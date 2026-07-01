document.addEventListener('DOMContentLoaded', () => {
  initBeforeAfterSliders();
  initGalleryFilters();
});

/* --- Before/After Image Slider Drag-to-Reveal --- */
function initBeforeAfterSliders() {
  const sliders = document.querySelectorAll('.slider-wrapper');
  
  sliders.forEach(slider => {
    const beforeOverlay = slider.querySelector('.slider-before-overlay');
    const handleBar = slider.querySelector('.slider-handle-bar');
    let isDragging = false;

    if (!beforeOverlay || !handleBar) return;

    function moveSlider(clientX) {
      const rect = slider.getBoundingClientRect();
      const offset = clientX - rect.left;
      let percentage = (offset / rect.width) * 100;
      
      // Boundary conditions
      if (percentage < 0) percentage = 0;
      if (percentage > 100) percentage = 100;

      beforeOverlay.style.width = `${percentage}%`;
      handleBar.style.left = `${percentage}%`;
    }

    // Desktop Mouse Events
    handleBar.addEventListener('mousedown', (e) => {
      isDragging = true;
      document.body.style.cursor = 'ew-resize';
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      document.body.style.cursor = '';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      moveSlider(e.clientX);
    });

    // Touch Devices
    handleBar.addEventListener('touchstart', () => {
      isDragging = true;
    });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      if (e.touches.length > 0) {
        moveSlider(e.touches[0].clientX);
      }
    });

    // Handle clicks directly on the slider container
    slider.addEventListener('click', (e) => {
      // Don't trigger if dragging ended
      if (e.target.closest('.slider-handle-bar')) return;
      moveSlider(e.clientX);
    });
  });
}

/* --- Gallery Filter Categories --- */
function initGalleryFilters() {
  const filterTabs = document.querySelectorAll('.filter-tab');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (filterTabs.length === 0 || galleryItems.length === 0) return;

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Toggle Active Tab
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filterValue = tab.getAttribute('data-filter');

      // Filter elements
      galleryItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        
        if (filterValue === 'all' || itemCategory === filterValue) {
          item.style.display = 'flex';
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          setTimeout(() => {
            item.style.display = 'none';
          }, 300); // match transition speed
        }
      });
    });
  });
}
