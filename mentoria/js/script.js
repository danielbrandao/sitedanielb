const navbar = document.querySelector('.navbar');
const revealItems = document.querySelectorAll('.reveal');
const whatsappButton = document.querySelector('.floating-whatsapp');

const toggleNavbar = () => {
  if (window.scrollY > 24) {
    navbar.classList.add('is-scrolled');
  } else {
    navbar.classList.remove('is-scrolled');
  }
};

toggleNavbar();
window.addEventListener('scroll', toggleNavbar, { passive: true });

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealItems.forEach((item) => observer.observe(item));

if (whatsappButton) {
  whatsappButton.addEventListener('click', () => {
    whatsappButton.classList.add('is-active');
    setTimeout(() => whatsappButton.classList.remove('is-active'), 240);
  });
}

const diagnosticModal = document.querySelector('#diagnostic-modal');

if (diagnosticModal instanceof HTMLDialogElement) {
  const closeDiagnosticModal = diagnosticModal.querySelector('[data-diagnostic-modal-close]');
  let lastDiagnosticTrigger = null;

  document.querySelectorAll('[data-diagnostic-modal]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      lastDiagnosticTrigger = trigger;

      diagnosticModal.showModal();
    });
  });

  closeDiagnosticModal.addEventListener('click', () => diagnosticModal.close());
  diagnosticModal.addEventListener('click', (event) => {
    if (event.target === diagnosticModal) {
      diagnosticModal.close();
    }
  });
  diagnosticModal.addEventListener('close', () => lastDiagnosticTrigger?.focus());
}

const testimonialViewport = document.querySelector('[data-testimonial-viewport]');

if (testimonialViewport instanceof HTMLElement) {
  const testimonialTrack = testimonialViewport.querySelector('.testimonial-grid');
  const previousButton = document.querySelector('[data-testimonial-prev]');
  const nextButton = document.querySelector('[data-testimonial-next]');
  const mobileTestimonials = window.matchMedia('(max-width: 720px)');

  if (
    testimonialTrack instanceof HTMLElement &&
    previousButton instanceof HTMLButtonElement &&
    nextButton instanceof HTMLButtonElement
  ) {
    const testimonialCards = Array.from(testimonialTrack.querySelectorAll('.testimonial-card'));
    const loopCardCount = 2;
    let normalizeTimer;

    const removeClonedCards = () => {
      testimonialTrack.querySelectorAll('[data-testimonial-clone]').forEach((card) => card.remove());
    };

    const cloneCard = (card) => {
      const clone = card.cloneNode(true);
      clone.dataset.testimonialClone = 'true';
      clone.setAttribute('aria-hidden', 'true');
      clone.classList.add('is-visible');
      return clone;
    };

    const updateCarouselSemantics = (isMobile) => {
      if (isMobile) {
        testimonialViewport.removeAttribute('aria-roledescription');
        testimonialViewport.removeAttribute('tabindex');
        testimonialCards.forEach((card) => {
          card.removeAttribute('role');
          card.removeAttribute('aria-roledescription');
          card.removeAttribute('aria-label');
        });
        return;
      }

      testimonialViewport.setAttribute('aria-roledescription', 'carrossel');
      testimonialViewport.setAttribute('tabindex', '0');
      testimonialCards.forEach((card, index) => {
        card.setAttribute('role', 'group');
        card.setAttribute('aria-roledescription', 'slide');
        card.setAttribute('aria-label', `Depoimento ${index + 1} de ${testimonialCards.length}`);
      });
    };

    const updateTestimonialControls = () => {
      const maxScroll = testimonialViewport.scrollWidth - testimonialViewport.clientWidth;
      const canScroll = !mobileTestimonials.matches && maxScroll > 1;
      previousButton.disabled = !canScroll;
      nextButton.disabled = !canScroll;
    };

    const getCardStep = () => {
      const firstCard = testimonialCards[0];
      if (!(firstCard instanceof HTMLElement)) return 0;
      const maxScroll = testimonialViewport.scrollWidth - testimonialViewport.clientWidth;
      const gap = Number.parseFloat(getComputedStyle(testimonialTrack).gap) || 0;
      return maxScroll > 1 ? firstCard.getBoundingClientRect().width + gap : 0;
    };

    const updateCarouselLayout = () => {
      removeClonedCards();
      const isMobile = mobileTestimonials.matches;
      updateCarouselSemantics(isMobile);

      if (!isMobile && testimonialCards.length > loopCardCount) {
        const leadingClones = testimonialCards.slice(-loopCardCount).map(cloneCard);
        const trailingClones = testimonialCards.slice(0, loopCardCount).map(cloneCard);
        testimonialTrack.prepend(...leadingClones);
        testimonialTrack.append(...trailingClones);

        const cardStep = getCardStep();
        testimonialViewport.scrollLeft = cardStep * loopCardCount;
      } else {
        testimonialViewport.scrollLeft = 0;
      }

      updateTestimonialControls();
    };

    const normalizeCarouselLoop = () => {
      if (mobileTestimonials.matches) return;

      const cardStep = getCardStep();
      if (cardStep === 0) return;

      const firstOriginalCard = cardStep * loopCardCount;
      const originalTrackWidth = cardStep * testimonialCards.length;
      const scrollPosition = testimonialViewport.scrollLeft;

      if (scrollPosition < firstOriginalCard - cardStep / 2) {
        testimonialViewport.scrollLeft = scrollPosition + originalTrackWidth;
        return;
      }

      if (scrollPosition >= firstOriginalCard + originalTrackWidth - cardStep / 2) {
        testimonialViewport.scrollLeft = scrollPosition - originalTrackWidth;
      }
    };

    const scheduleLoopNormalization = () => {
      window.clearTimeout(normalizeTimer);
      normalizeTimer = window.setTimeout(normalizeCarouselLoop, 120);
    };

    const scrollTestimonials = (direction) => {
      const cardStep = getCardStep();
      if (cardStep === 0) return;

      testimonialViewport.scrollBy({
        left: direction * cardStep,
        behavior: 'smooth',
      });
    };

    previousButton.addEventListener('click', () => scrollTestimonials(-1));
    nextButton.addEventListener('click', () => scrollTestimonials(1));
    testimonialViewport.addEventListener('scroll', scheduleLoopNormalization, { passive: true });
    testimonialViewport.addEventListener('scrollend', normalizeCarouselLoop);
    window.addEventListener('resize', updateCarouselLayout);
    updateCarouselLayout();
  }
}
