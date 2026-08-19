/**
 * ==========================================================================
 * Sree Kumari& VIVEK — WEDDING INVITATION INTERACTIVE ENGINE
 * Architecture: Vanilla JavaScript (ES6+), Zero Frameworks, Modular
 * Features:
 *   1. Hardware-Accelerated IntersectionObserver Scroll Reveal
 *   2. Smart Auto-Hiding Floating Navigation
 *   3. Real-Time Countdown to August 22, 2026 (IST)
 *   4. Native Calendar (.ics & Google Calendar) Integration
 *   5. Clipboard Address Copy with Toast Notification
 *   6. 3D Book Interactive Tilt Physics
 *   7. Background Wedding Song Loop (Immediate Autoplay & Gesture Fallback)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollObserver();
  initSmartNav();
  initCountdownTimer();
  initCalendarActions();
  initCopyAddress();
  initBookTiltEffect();
  initAmbientAudio();
  initMomentsLightbox();
});

/* --------------------------------------------------------------------------
   1. Hardware-Accelerated IntersectionObserver Scroll Reveals
   -------------------------------------------------------------------------- */
function initScrollObserver() {
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-fade');

  if (!('IntersectionObserver' in window)) {
    // Graceful fallback for older environments
    revealElements.forEach(el => el.classList.add('is-revealed'));
    return;
  }

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.12
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        // Once revealed, unobserve to free memory
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   2. Smart Floating Navigation & Mobile Drawer Controller
   -------------------------------------------------------------------------- */
function initSmartNav() {
  const nav = document.getElementById('mainNav');
  const mobileToggleBtn = document.getElementById('mobileMenuToggleBtn');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const mobileCloseBtn = document.getElementById('mobileNavCloseBtn');
  const mobileBackdrop = document.getElementById('mobileNavBackdrop');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!nav) return;

  // Mobile Drawer Toggle
  function openMobileNav() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (mobileToggleBtn) {
      mobileToggleBtn.classList.add('is-active');
      mobileToggleBtn.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (mobileToggleBtn) {
      mobileToggleBtn.classList.remove('is-active');
      mobileToggleBtn.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';
  }

  if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });
  }

  if (mobileCloseBtn) {
    mobileCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMobileNav();
    });
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => {
      closeMobileNav();
    });
  }

  // Smooth scroll and auto-close drawer on mobile link click
  mobileLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      closeMobileNav();
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Smooth scroll for desktop nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      closeMobileNav();
    }
  });

  // Auto-hide nav on scroll down, reveal on scroll up
  let lastScrollY = window.pageYOffset || document.documentElement.scrollTop;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;

        // Never hide nav when mobile drawer is open
        if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
          nav.classList.remove('nav-hidden');
          ticking = false;
          return;
        }

        // Only trigger hide after 90px threshold to allow clean hero intro
        if (currentScrollY > 90) {
          if (currentScrollY > lastScrollY && currentScrollY - lastScrollY > 6) {
            // Scrolling down
            nav.classList.add('nav-hidden');
          } else if (lastScrollY - currentScrollY > 6) {
            // Scrolling up
            nav.classList.remove('nav-hidden');
          }
        } else {
          nav.classList.remove('nav-hidden');
        }

        lastScrollY = Math.max(0, currentScrollY);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   3. Real-Time Countdown to August 22, 2026, 10:30:00 AM IST (UTC+05:30)
   -------------------------------------------------------------------------- */
function initCountdownTimer() {
  // Target: August 22, 2026 10:30:00 AM Indian Standard Time (UTC+05:30)
  const targetDate = new Date('2026-08-22T10:30:00+05:30').getTime();

  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minutesEl = document.getElementById('cdMinutes');
  const secondsEl = document.getElementById('cdSeconds');
  const gridEl = document.getElementById('countdownGrid');
  const reachedEl = document.getElementById('countdownReached');

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      // Event time reached!
      if (gridEl) gridEl.classList.add('hidden');
      if (reachedEl) reachedEl.classList.remove('hidden');
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

/* --------------------------------------------------------------------------
   4. Native Calendar Integration (.ics & Google Calendar Link)
   -------------------------------------------------------------------------- */
function initCalendarActions() {
  const addBtn = document.getElementById('addToCalendarBtn');
  const dropdown = document.getElementById('calendarOptionsDropdown');
  const googleCalLink = document.getElementById('googleCalLink');
  const appleCalBtn = document.getElementById('appleCalBtn');

  if (!addBtn || !dropdown) return;

  const eventDetails = {
    title: 'The Wedding: Sree Kumari& Vivek',
    description: 'Auspicious Muhurtham: 10:30 AM to 11:20 AM. Celebration of the sacred marriage of Sree Kumariand Vivek.',
    location: 'Cheruthony Town Hall, Near Police Station, Idukki, Kerala',
    // 2026-08-22 10:30 AM IST is 2026-08-22 05:00:00 UTC
    startUTC: '20260822T050000Z',
    endUTC: '20260822T090000Z'
  };

  // 1. Google Calendar Web URL
  if (googleCalLink) {
    const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(eventDetails.title)}&dates=${eventDetails.startUTC}/${eventDetails.endUTC}&details=${encodeURIComponent(eventDetails.description)}&location=${encodeURIComponent(eventDetails.location)}`;
    googleCalLink.href = googleUrl;
  }

  // 2. Apple / Outlook .ics File Generator
  if (appleCalBtn) {
    appleCalBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Sree Kumari& Vivek Wedding//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:wedding-Sree Kumari-vivek-2026@celebration`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
        `DTSTART:${eventDetails.startUTC}`,
        `DTEND:${eventDetails.endUTC}`,
        `SUMMARY:${eventDetails.title}`,
        `DESCRIPTION:${eventDetails.description}`,
        `LOCATION:${eventDetails.location}`,
        'STATUS:CONFIRMED',
        'SEQUENCE:0',
        'BEGIN:VALARM',
        'TRIGGER:-PT24H',
        'ACTION:DISPLAY',
        'DESCRIPTION:Reminder: Wedding of Sree Kumari& Vivek Tomorrow',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', 'Sree Kumari_Vivek_Wedding.ics');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      dropdown.classList.add('hidden');
      showToast('Calendar event downloaded');
    });
  }

  // Toggle Dropdown
  addBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('hidden');
  });

  // Close on Outside Click
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && e.target !== addBtn) {
      dropdown.classList.add('hidden');
    }
  });
}

/* --------------------------------------------------------------------------
   5. Clipboard Copy & Toast Feedback
   -------------------------------------------------------------------------- */
function initCopyAddress() {
  const copyBtn = document.getElementById('copyAddressBtn');
  if (!copyBtn) return;

  const addressText = 'Cheruthony Town Hall, Near Police Station, Cheruthony, Idukki District, Kerala - 685602';

  copyBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(addressText);
      } else {
        // Fallback for older browsers / non-HTTPS
        const tempInput = document.createElement('textarea');
        tempInput.value = addressText;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      showToast('Venue address copied to clipboard');
    } catch (err) {
      showToast('Address: Cheruthony Town Hall, Idukki');
    }
  });
}

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const toastMsg = document.getElementById('toastMessage');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/* --------------------------------------------------------------------------
   6. 3D Book Interactive Physics (Touch & Mouse Gyro Tilt)
   -------------------------------------------------------------------------- */
function initBookTiltEffect() {
  const book = document.getElementById('novelBook');
  if (!book) return;

  // Touch feedback for mobile
  book.addEventListener('touchstart', () => {
    book.classList.toggle('tilt-active');
  }, { passive: true });

  // Mouse tilt for desktop
  const wrapper = book.parentElement;
  if (!wrapper) return;

  wrapper.addEventListener('mousemove', (e) => {
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    const rotY = -14 + (x / rect.width) * 20;
    const rotX = 6 - (y / rect.height) * 15;

    book.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) translateY(-6px)`;
  });

  wrapper.addEventListener('mouseleave', () => {
    book.style.transform = 'rotateY(-18deg) rotateX(8deg)';
  });
}

/* --------------------------------------------------------------------------
   7. Background Wedding Song (15s Loop & Immediate Mobile Autoplay Engine)
   -------------------------------------------------------------------------- */
function initAmbientAudio() {
  const btn = document.getElementById('audioToggleBtn');
  const audio = document.getElementById('weddingBgAudio');
  const gate = document.getElementById('weddingWelcomeGate');
  const enterBtn = document.getElementById('enterInvitationBtn');

  if (!audio) return;

  const label = btn ? btn.querySelector('.audio-label') : null;
  const TARGET_VOLUME = 0.85;
  let fadeInterval = null;
  let audioStarted = false;

  audio.loop = true;

  // Unlock iOS Safari / WebKit Audio Hardware Context
  function unlockAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
    }
  }

  function fadeIn() {
    if (fadeInterval) clearInterval(fadeInterval);
    audio.volume = 0.1;
    const step = 0.08;
    fadeInterval = setInterval(() => {
      if (audio.volume + step < TARGET_VOLUME) {
        audio.volume += step;
      } else {
        audio.volume = TARGET_VOLUME;
        clearInterval(fadeInterval);
      }
    }, 60);
  }

  function setPlayingState() {
    if (btn) btn.classList.add('playing');
    if (label) label.textContent = 'Mute';
  }

  function setPausedState() {
    if (btn) btn.classList.remove('playing');
    if (label) label.textContent = 'Sound';
  }

  function dismissWelcomeGate() {
    if (gate && !gate.classList.contains('gate-dismissed')) {
      gate.classList.add('gate-dismissed');
      setTimeout(() => {
        gate.style.display = 'none';
      }, 700);
    }
  }

  function playWeddingAudio() {
    unlockAudioContext();
    audioStarted = true;
    dismissWelcomeGate();
    cleanupInteractionListeners();

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        setPlayingState();
        fadeIn();
      }).catch(err => {
        console.log('Autoplay deferred until touch:', err);
      });
    }
  }

  // 1. Immediate Autoplay attempt on load (for desktop / permissive browsers)
  audio.play().then(() => {
    setPlayingState();
    fadeIn();
    // If browser permitted immediate autoplay, dismiss gate automatically after short intro
    setTimeout(dismissWelcomeGate, 450);
  }).catch(() => {
    // Mobile OS blocked load-time autoplay without gesture:
    // The welcome gate & touch listeners will trigger instant playback on first user touch!
    setPausedState();
  });

  // 2. Welcome Gate CTA Click / Tap
  if (enterBtn) {
    enterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playWeddingAudio();
    });
  }

  if (gate) {
    gate.addEventListener('click', () => {
      playWeddingAudio();
    });
    gate.addEventListener('touchstart', () => {
      playWeddingAudio();
    }, { passive: true });
  }

  // 3. Universal Capture Interaction Listeners for Mobile & Desktop
  const interactionEvents = ['touchstart', 'touchend', 'click', 'scroll', 'pointerdown', 'keydown', 'wheel'];

  function handleFirstUserGesture() {
    if (audioStarted && !audio.paused) {
      cleanupInteractionListeners();
      return;
    }
    playWeddingAudio();
  }

  function cleanupInteractionListeners() {
    interactionEvents.forEach(evt => {
      window.removeEventListener(evt, handleFirstUserGesture, { capture: true, passive: true });
      document.removeEventListener(evt, handleFirstUserGesture, { capture: true, passive: true });
    });
  }

  interactionEvents.forEach(evt => {
    window.addEventListener(evt, handleFirstUserGesture, { capture: true, passive: true, once: true });
    document.addEventListener(evt, handleFirstUserGesture, { capture: true, passive: true, once: true });
  });

  // 4. User explicit audio toggle button
  if (btn) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      cleanupInteractionListeners();
      dismissWelcomeGate();

      if (!audio.paused) {
        audio.pause();
        setPausedState();
        showToast('Music muted');
      } else {
        unlockAudioContext();
        audio.play().then(() => {
          setPlayingState();
          fadeIn();
          showToast('Playing wedding melody ♫');
        }).catch(err => {
          console.warn('Audio playback error:', err);
        });
      }
    });
  }

  // Sync state with audio events
  audio.addEventListener('play', setPlayingState);
  audio.addEventListener('pause', setPausedState);
}

/* --------------------------------------------------------------------------
   8. Our Moments Interactive Lightbox Modal
   -------------------------------------------------------------------------- */
function initMomentsLightbox() {
  const cards = document.querySelectorAll('.moment-card');
  const modal = document.getElementById('momentsLightbox');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxCloseBtn');
  const prevBtn = document.getElementById('lightboxPrevBtn');
  const nextBtn = document.getElementById('lightboxNextBtn');
  const imgEl = document.getElementById('lightboxImg');
  const tagEl = document.getElementById('lightboxTag');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl = document.getElementById('lightboxDesc');
  const counterEl = document.getElementById('lightboxCounter');

  if (!modal || !cards.length || !imgEl) return;

  const momentsData = [
    {
      src: 'images/WhatsApp Image 2026-08-18 at 11.34.30.jpeg',
      tag: 'Tradition',
      title: 'Sacred Blessings',
      desc: 'In the auspicious warmth of the ceremonial flame',
      alt: 'Sree Kumariand Vivek holding sacred traditional lamp'
    },
    {
      src: 'images/WhatsApp Image 2026-08-18 at 11.34.30 (1).jpeg',
      tag: 'Heritage',
      title: 'Timeless Grace',
      desc: 'Framed in tradition, destined for a lifetime together',
      alt: 'Sree Kumariand Vivek in traditional heritage setting'
    },
    {
      src: 'images/WhatsApp Image 2026-08-18 at 11.34.31 (1).jpeg',
      tag: 'Joy',
      title: 'Endless Laughter',
      desc: 'Every shared smile marks a treasured memory',
      alt: 'Sree Kumariand Vivek smiling joyfully outdoors'
    },
    {
      src: 'images/WhatsApp Image 2026-08-18 at 11.34.30 (2).jpeg',
      tag: 'Devotion',
      title: 'Quiet Whispers',
      desc: 'Holding hands as two hearts beat in unison',
      alt: 'Romantic traditional portrait of Vivek and Sree Kumari'
    },
    {
      src: 'images/WhatsApp Image 2026-08-18 at 11.34.31.jpeg',
      tag: 'Celebration',
      title: 'Radiant Joy',
      desc: 'Golden moments filled with festive spirit and cheer',
      alt: 'Festive celebratory portrait in traditional attire'
    },
    {
      src: 'images/WhatsApp Image 2026-08-18 at 11.34.29 (1).jpeg',
      tag: 'Togetherness',
      title: 'Sweet Simplicity',
      desc: 'The spontaneous everyday magic of being side-by-side',
      alt: 'Candid couple selfie of Vivek and Sree Kumari'
    }
  ];

  let currentIndex = 0;
  let touchStartX = 0;
  let touchEndX = 0;

  function showPhoto(index) {
    if (index < 0) index = momentsData.length - 1;
    if (index >= momentsData.length) index = 0;
    currentIndex = index;

    const data = momentsData[currentIndex];

    // Smooth image transition
    imgEl.classList.remove('loaded');

    // Preload image
    const tempImg = new Image();
    tempImg.onload = () => {
      imgEl.src = data.src;
      imgEl.alt = data.alt;
      imgEl.classList.add('loaded');
    };
    tempImg.src = data.src;

    if (tagEl) tagEl.textContent = data.tag;
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;
    if (counterEl) counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(momentsData.length).padStart(2, '0')}`;

    // Preload adjacent images
    const nextIdx = (currentIndex + 1) % momentsData.length;
    const prevIdx = (currentIndex - 1 + momentsData.length) % momentsData.length;
    const preloadNext = new Image();
    preloadNext.src = momentsData[nextIdx].src;
    const preloadPrev = new Image();
    preloadPrev.src = momentsData[prevIdx].src;
  }

  function openLightbox(index) {
    currentIndex = index;
    showPhoto(currentIndex);
    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    modal.classList.remove('is-active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Card click & keyboard interaction
  cards.forEach(card => {
    const idx = parseInt(card.getAttribute('data-index') || '0', 10);
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  // Controls
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (backdrop) backdrop.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showPhoto(currentIndex - 1);
  });
  if (nextBtn) nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showPhoto(currentIndex + 1);
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-active')) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      showPhoto(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      showPhoto(currentIndex + 1);
    }
  });

  // Mobile swipe gestures
  modal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  modal.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      // Swiped left -> next
      showPhoto(currentIndex + 1);
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      // Swiped right -> prev
      showPhoto(currentIndex - 1);
    }
  }
}
