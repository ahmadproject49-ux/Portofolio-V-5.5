'use strict';

const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ══════════════════════════════════════════
   1. SCROLL PROGRESS, AUTO-HIDE HEADER, HERO FADE & PARALLAX
   ══════════════════════════════════════════ */
function initScrollEffects() {
    const root = document.documentElement;
    const header = document.getElementById('siteHeader');
    const parallaxEls = prefersReducedMotion()
        ? []
        : Array.from(document.querySelectorAll('[data-parallax]'));

    let lastY = window.scrollY;
    let ticking = false;

    function update() {
        ticking = false;
        const y = window.scrollY;
        const maxScroll = root.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;

        root.style.setProperty('--scroll-progress', progress.toFixed(4));

        if (header) {
            const menuOpen = header.querySelector('.menu-toggle.is-open');
            const goingDown = y > lastY + 2;
            const goingUp = y < lastY - 2;

            header.classList.toggle('is-scrolled', y > 24);
            if (goingDown && y > 160 && !menuOpen && !prefersReducedMotion()) {
                header.classList.add('is-hidden');
            } else if (goingUp || y <= 160) {
                header.classList.remove('is-hidden');
            }
        }

        const vh = window.innerHeight || 1;
        if (!prefersReducedMotion()) {
            root.style.setProperty('--hero-out', Math.min(y / (0.8 * vh), 1).toFixed(3));
            for (const el of parallaxEls) {
                const factor = parseFloat(el.dataset.parallax || '0.12');
                const rect = el.getBoundingClientRect();
                const offset = (rect.top + rect.height * 0.5 - vh * 0.5) * factor * -0.5;
                el.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
            }
        }

        lastY = y;
    }

    function onScroll() {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
}

/* ══════════════════════════════════════════
   2. SCROLL REVEAL (data-reveal)
   ══════════════════════════════════════════ */
function initScrollReveal() {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
        items.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    items.forEach((el) => observer.observe(el));
}

/* ══════════════════════════════════════════
   3. NAVIGATION (MOBILE MENU & ACTIVE LINK SPY)
   ══════════════════════════════════════════ */
function initNavigation() {
    const toggle = document.getElementById('menuToggle');
    const panel = document.getElementById('mobile-menu-panel');

    function setMenu(open) {
        if (!toggle || !panel) return;
        toggle.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
        panel.hidden = !open;
    }

    if (toggle && panel) {
        toggle.addEventListener('click', () => {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            setMenu(!isOpen);
        });

        panel.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenu(false));
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.mobile-menu') && toggle.classList.contains('is-open')) {
                setMenu(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && toggle.classList.contains('is-open')) {
                setMenu(false);
                toggle.focus();
            }
        });
    }

    const sections = document.querySelectorAll('main section[id]');
    const navAnchors = document.querySelectorAll('#navLinks a[href^="#"], #mobile-menu-panel a[href^="#"]');

    if ('IntersectionObserver' in window && sections.length && navAnchors.length) {
        const spy = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const id = entry.target.getAttribute('id');
                navAnchors.forEach((a) => {
                    a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
                });
            }
        }, { rootMargin: '-32% 0px -55% 0px' });

        sections.forEach((sec) => spy.observe(sec));
    }
}

/* ══════════════════════════════════════════
   4. GALLERY & CERTIFICATES CAROUSEL (drag + arrows + dots)
   ══════════════════════════════════════════ */
function initGalleryCarousel() {
    const viewport = document.getElementById('galleryViewport');
    const track = document.getElementById('galleryTrack');
    const dotsWrap = document.getElementById('galleryDots');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');

    if (!viewport || !track || !dotsWrap) return;

    const slides = Array.from(track.querySelectorAll('.volunteer-slide'));
    const dots = Array.from(dotsWrap.querySelectorAll('button'));
    if (!slides.length) return;

    let current = 0;
    let dragging = false;
    let didDrag = false;
    let startX = 0;
    let baseOffset = 0;

    function getMaxIndex() {
        const viewportW = viewport.clientWidth;
        const slideW = slides[0].getBoundingClientRect().width || 1;
        const visibleCount = Math.max(1, Math.floor(viewportW / slideW));
        return Math.max(0, slides.length - visibleCount);
    }

    function getOffsetFor(index) {
        const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
        const target = slides[index].offsetLeft;
        return Math.min(maxScroll, target);
    }

    function render() {
        const maxIndex = getMaxIndex();
        current = Math.min(current, maxIndex);
        const offset = getOffsetFor(current);
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;

        dots.forEach((d, i) => {
            const active = i === current;
            d.hidden = i > maxIndex;
            d.classList.toggle('is-selected', active);
            if (active) d.setAttribute('aria-current', 'true');
            else d.removeAttribute('aria-current');
        });

        if (prevBtn) prevBtn.disabled = current <= 0;
        if (nextBtn) nextBtn.disabled = current >= maxIndex;
    }

    function goTo(index) {
        const maxIndex = getMaxIndex();
        current = Math.max(0, Math.min(maxIndex, index));
        render();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => goTo(i));
    });

    // Pointer drag support
    viewport.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragging = true;
        didDrag = false;
        startX = e.clientX;
        baseOffset = getOffsetFor(current);
        viewport.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 8) didDrag = true;
        const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
        const nextOffset = Math.max(-40, Math.min(maxScroll + 40, baseOffset - dx));
        track.style.transform = `translate3d(${-nextOffset}px, 0, 0)`;
    });

    function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove('is-dragging');
        const dx = e.clientX - startX;
        if (dx < -55) goTo(current + 1);
        else if (dx > 55) goTo(current - 1);
        else render();
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Prevent opening modal when user finishes a drag gesture
    track.addEventListener('click', (e) => {
        if (didDrag) {
            e.preventDefault();
            e.stopPropagation();
            didDrag = false;
        }
    }, true);

    window.addEventListener('resize', render);
    render();
}

/* ══════════════════════════════════════════
   5. PROJECT SCREENSHOT SLIDERS
   ══════════════════════════════════════════ */
function initProjectSliders() {
    document.querySelectorAll('[data-shot-slider]').forEach((slider) => {
        const slides = Array.from(slider.querySelectorAll('.project-screenshot'));
        const prevBtn = slider.querySelector('.project-shot-prev');
        const nextBtn = slider.querySelector('.project-shot-next');
        const dots = Array.from(slider.querySelectorAll('.project-shot-dots button'));

        if (slides.length <= 1) return;

        let index = 0;

        function show(nextIdx) {
            index = (nextIdx + slides.length) % slides.length;
            slides.forEach((el, i) => el.setAttribute('data-active', String(i === index)));
            dots.forEach((d, i) => d.setAttribute('aria-current', String(i === index)));
        }

        if (prevBtn) prevBtn.addEventListener('click', () => show(index - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => show(index + 1));
        dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    });
}

/* ══════════════════════════════════════════
   6. VIDEO PLAYER OVERLAYS (NASKAHPUBLIK & DOKUMI)
   ══════════════════════════════════════════ */
function initVideoPlayer() {
    const stages = Array.from(document.querySelectorAll('.video-stage'));
    const allVideos = stages
        .map((stage) => stage.querySelector('video'))
        .filter(Boolean);

    stages.forEach((stage) => {
        const video = stage.querySelector('video');
        const overlay = stage.querySelector('.video-custom-overlay');
        if (!video || !overlay) return;

        overlay.addEventListener('click', () => {
            allVideos.forEach((other) => {
                if (other !== video && !other.paused) other.pause();
            });
            video.play().catch(() => {});
            overlay.classList.add('playing');
        });

        video.addEventListener('play', () => {
            allVideos.forEach((other) => {
                if (other !== video && !other.paused) other.pause();
            });
            overlay.classList.add('playing');
        });

        video.addEventListener('pause', () => {
            if (video.currentTime === 0 || video.ended) {
                overlay.classList.remove('playing');
            }
        });

        video.addEventListener('ended', () => overlay.classList.remove('playing'));
    });
}

/* ══════════════════════════════════════════
   7. COPY EMAIL BUTTON
   ══════════════════════════════════════════ */
function initCopyEmail() {
    const btn = document.getElementById('copyEmailBtn');
    const label = document.getElementById('copyEmailLabel');
    if (!btn || !label) return;

    const email = btn.getAttribute('data-email') || 'ahmadproject49@gmail.com';
    const defaultText = label.textContent;

    btn.addEventListener('click', async () => {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(email);
            }
            btn.classList.add('is-copied');
            label.textContent = 'Email Tersalin!';
            setTimeout(() => {
                btn.classList.remove('is-copied');
                label.textContent = defaultText;
            }, 2200);
        } catch {
            window.location.href = `mailto:${email}`;
        }
    });
}

/* ══════════════════════════════════════════
   8. NATIVE TOP-LAYER <dialog> LIGHTBOX
   ══════════════════════════════════════════ */
let supportsDisplayTransition;
function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
        return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
}

function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
    if (!dialog.open) return;
    if (!supportsTopLayerExit()) {
        dialog.setAttribute('data-closing', '');
        const animations = dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
            await Promise.race([
                Promise.allSettled(animations.map((a) => a.finished)),
                new Promise((r) => setTimeout(r, 400))
            ]);
        }
        if (!dialog.hasAttribute('data-closing')) return;
        dialog.removeAttribute('data-closing');
    }
    dialog.close();
}

function initMediaDialog() {
    const dialog = document.getElementById('mediaDialog');
    const dialogImg = document.getElementById('mediaDialogImg');
    const dialogTitle = document.getElementById('mediaDialogTitle');
    if (!dialog || !dialogImg || !dialogTitle) return;

    document.querySelectorAll('[data-modal-src]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const src = trigger.getAttribute('data-modal-src');
            const title = trigger.getAttribute('data-modal-title') || 'Pratinjau Media';
            if (!src) return;
            dialog.removeAttribute('data-closing');
            dialogImg.src = src;
            dialogImg.alt = title;
            dialogTitle.textContent = title;
            dialog.showModal();
        });
    });

    dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        closeTopLayer(dialog);
    });

    const closeBtn = document.getElementById('mediaDialogClose');
    if (closeBtn) {
        closeBtn.addEventListener('click', (event) => {
            if (!supportsTopLayerExit()) {
                event.preventDefault();
                closeTopLayer(dialog);
            }
        });
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e) => {
            const r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
            pressedOutside = outside(e);
        });
        dialog.addEventListener('pointerup', (e) => {
            if (pressedOutside && outside(e)) closeTopLayer(dialog);
        });
    }

    dialog.addEventListener('close', () => {
        dialog.returnValue = '';
    });
}

/* ══════════════════════════════════════════
   BOOT
   ══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
    initScrollEffects();
    initScrollReveal();
    initNavigation();
    initGalleryCarousel();
    initProjectSliders();
    initVideoPlayer();
    initCopyEmail();
    initMediaDialog();
});
