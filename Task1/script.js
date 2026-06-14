// ===== IMAGE GALLERY — SCRIPT =====
(function () {
    'use strict';

    // --- Data ---
    const galleryItems = document.querySelectorAll('.gallery-item');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryCount = document.getElementById('galleryCount');

    // --- Lightbox Elements ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxCategory = document.getElementById('lightboxCategory');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxBackdrop = document.getElementById('lightboxBackdrop');
    const lightboxLoader = document.getElementById('lightboxLoader');
    const filterButtons = document.querySelectorAll('.img-filter-btn');

    let currentIndex = 0;
    let visibleItems = [];
    let currentFilter = 'none';

    // --- Category Filtering ---
    function filterGallery(category) {
        let count = 0;
        galleryItems.forEach((item) => {
            const itemCat = item.dataset.category;
            if (category === 'all' || itemCat === category) {
                item.classList.remove('hidden');
                item.style.animation = 'none';
                item.offsetHeight; // trigger reflow
                item.style.animation = '';
                count++;
            } else {
                item.classList.add('hidden');
            }
        });
        galleryCount.textContent = `Showing ${count} image${count !== 1 ? 's' : ''}`;
        updateVisibleItems();
    }

    function updateVisibleItems() {
        visibleItems = Array.from(galleryItems).filter(
            (item) => !item.classList.contains('hidden')
        );
    }

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            filterGallery(btn.dataset.category);
        });
    });

    // --- Lightbox ---
    function openLightbox(index) {
        currentIndex = index;
        updateLightboxContent();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        resetFilter();
    }

    function updateLightboxContent() {
        const item = visibleItems[currentIndex];
        if (!item) return;

        const img = item.querySelector('img');
        const title = item.querySelector('.item-overlay h3').textContent;
        const cat = item.querySelector('.item-overlay p').textContent;

        // Show loader
        lightboxLoader.classList.add('active');

        // Load high-res version
        const highResSrc = img.src.replace(/\/\d+\/\d+$/, '/1200/900');
        
        const tempImg = new Image();
        tempImg.onload = () => {
            lightboxImage.src = tempImg.src;
            lightboxLoader.classList.remove('active');
        };
        tempImg.onerror = () => {
            lightboxImage.src = img.src;
            lightboxLoader.classList.remove('active');
        };
        tempImg.src = highResSrc;

        lightboxImage.src = img.src; // show thumbnail immediately
        lightboxImage.alt = img.alt;
        lightboxTitle.textContent = title;
        lightboxCategory.textContent = cat;
        lightboxCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;

        // Reset filter for new image
        resetFilter();
    }

    function navigateLightbox(direction) {
        currentIndex =
            (currentIndex + direction + visibleItems.length) % visibleItems.length;
        updateLightboxContent();
    }

    // Click to open
    galleryItems.forEach((item) => {
        item.addEventListener('click', () => {
            updateVisibleItems();
            const idx = visibleItems.indexOf(item);
            if (idx !== -1) openLightbox(idx);
        });
    });

    // Close
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxBackdrop.addEventListener('click', closeLightbox);

    // Nav
    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(-1);
    });
    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(1);
    });

    // Keyboard Navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        switch (e.key) {
            case 'ArrowLeft':
                navigateLightbox(-1);
                break;
            case 'ArrowRight':
                navigateLightbox(1);
                break;
            case 'Escape':
                closeLightbox();
                break;
        }
    });

    // --- Image Filters ---
    function resetFilter() {
        currentFilter = 'none';
        lightboxImage.className = 'lightbox-image';
        filterButtons.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.filter === 'none');
        });
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            currentFilter = filter;

            filterButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            lightboxImage.className = 'lightbox-image';
            if (filter !== 'none') {
                lightboxImage.classList.add(`filter-${filter}`);
            }
        });
    });

    // --- Touch Swipe Support ---
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            navigateLightbox(diff > 0 ? 1 : -1);
        }
    }, { passive: true });

    // --- Initialize ---
    updateVisibleItems();
})();
