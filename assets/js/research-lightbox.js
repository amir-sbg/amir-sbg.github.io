(function() {
  function initializeResearchLightbox() {
    if (window.location.pathname.indexOf('/research-activities') === -1) return;

    var lightbox = document.createElement('div');
    lightbox.className = 'research-lightbox';
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.innerHTML = '<button class="research-lightbox-close" type="button" aria-label="Close enlarged image">&times;</button>' +
      '<div class="research-lightbox-stage" role="dialog" aria-modal="true" aria-label="Enlarged research activity image"><img class="research-lightbox-image" alt=""></div>';
    document.body.appendChild(lightbox);

    var lightboxImage = lightbox.querySelector('.research-lightbox-image');
    var closeLightbox = function() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('research-lightbox-open');
    };
    var openLightbox = function(image) {
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt || 'Enlarged research activity image';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('research-lightbox-open');
      lightbox.querySelector('.research-lightbox-close').focus();
    };

    document.querySelectorAll('.experience-card .experience-media-row img, .experience-card .experience-media-side img').forEach(function(image) {
      image.setAttribute('tabindex', '0');
      image.setAttribute('role', 'button');
      image.addEventListener('click', function() { openLightbox(image); });
      image.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(image);
        }
      });
    });

    lightbox.querySelector('.research-lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function(event) {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeResearchLightbox);
  } else {
    initializeResearchLightbox();
  }
})();
