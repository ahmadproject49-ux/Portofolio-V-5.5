'use strict';

const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ══════════════════════════════════════════
   1. SKYWARD MOTION GRAPHICS CANVAS
   ══════════════════════════════════════════ */
function initSkyCanvas() {
    const canvas = document.getElementById('skyMotionCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = null;
    const pointer = { x: -9999, y: -9999 };
    const nodes = [];

    function createNodes() {
        nodes.length = 0;
        const count = Math.min(34, Math.max(16, Math.floor((width * height) / 42000)));
        for (let i = 0; i < count; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.28 - 0.08,
                r: 2 + Math.random() * 3.5,
                ring: i % 5 === 0,
                alpha: 0.22 + Math.random() * 0.35
            });
        }
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        createNodes();
        drawFrame(false);
    }

    function drawFrame(step) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            if (step) {
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < -20) n.x = width + 20;
                if (n.x > width + 20) n.x = -20;
                if (n.y < -20) n.y = height + 20;
                if (n.y > height + 20) n.y = -20;

                const dx = n.x - pointer.x;
                const dy = n.y - pointer.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 0 && dist < 140) {
                    const force = (140 - dist) / 140;
                    n.x += (dx / dist) * force * 0.8;
                    n.y += (dy / dist) * force * 0.8;
                }
            }

            for (let j = i + 1; j < nodes.length; j++) {
                const m = nodes[j];
                const d = Math.hypot(n.x - m.x, n.y - m.y);
                if (d < 155) {
                    const lineAlpha = (1 - d / 155) * 0.16;
                    ctx.strokeStyle = `rgba(14, 165, 233, ${lineAlpha.toFixed(3)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(m.x, m.y);
                    ctx.stroke();
                }
            }

            if (n.ring) {
                ctx.strokeStyle = `rgba(56, 189, 248, ${n.alpha})`;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r + 3.5, 0, Math.PI * 2);
                ctx.stroke();
            } else {
                ctx.fillStyle = `rgba(56, 189, 248, ${n.alpha})`;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function loop() {
        if (document.hidden || prefersReducedMotion()) {
            rafId = null;
            return;
        }
        drawFrame(true);
        rafId = requestAnimationFrame(loop);
    }

    function startIfAllowed() {
        if (!prefersReducedMotion() && !document.hidden && !rafId) {
            rafId = requestAnimationFrame(loop);
        }
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        } else {
            startIfAllowed();
        }
    });

    resize();
    startIfAllowed();
}

/* ══════════════════════════════════════════
   2. WELCOME LAUNCH GATE & SCROLL REVEAL
   ══════════════════════════════════════════ */
function initScrollReveal() {
    const targets = document.querySelectorAll(
        '.editorial-bio-col, .craft-panel-shell, .flight-console, .project-story-col, .project-console-col, .certs-intro-col, .cert-card, .gallery-stage-card, .gallery-contact-sheet, .studio-strip-card, .naskah-broadcaster-card'
    );

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-revealed'));
        return;
    }

    targets.forEach((el) => el.classList.add('reveal-item'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

    targets.forEach((el) => observer.observe(el));
}

function enterWebsite() {
    const welcomePage = document.getElementById('welcomePage');
    const mainContent = document.getElementById('mainContent');
    const navbar = document.getElementById('navbar');

    if (welcomePage) {
        welcomePage.classList.add('hide');
        welcomePage.setAttribute('aria-hidden', 'true');
    }

    setTimeout(() => {
        if (mainContent) mainContent.classList.add('show');
        if (navbar) navbar.classList.add('show');
        initScrollReveal();
    }, prefersReducedMotion() ? 0 : 220);
}

/* ══════════════════════════════════════════
   3. ROLE ROTATOR & MARQUEE PAUSE CONTROL
   ══════════════════════════════════════════ */
function initRoleRotator() {
    const el = document.getElementById('roleRotator');
    if (!el) return;

    const roles = [
        'Web & App Developer',
        'Fotografer Visual',
        'Kreator RakAman.id',
        'Pendiri ahmd project',
        'Calon Pilot & Tech Builder'
    ];
    let index = 0;

    setInterval(() => {
        if (document.hidden) return;
        index = (index + 1) % roles.length;

        if (prefersReducedMotion()) {
            el.textContent = roles[index];
            return;
        }

        el.classList.add('is-switching');
        setTimeout(() => {
            el.textContent = roles[index];
            el.classList.remove('is-switching');
        }, 220);
    }, 3200);
}

function initMarqueeControl() {
    const band = document.querySelector('.marquee-band');
    const btn = document.getElementById('marqueeToggle');
    const label = document.getElementById('marqueeToggleLabel');
    if (!band || !btn || !label) return;

    btn.addEventListener('click', () => {
        const paused = band.classList.toggle('is-paused');
        label.textContent = paused ? 'Putar' : 'Jeda';
        btn.setAttribute('aria-label', paused ? 'Putar pita teks berjalan' : 'Jeda pita teks berjalan');
    });
}

/* ══════════════════════════════════════════
   4. INTERACTIVE CRAFT / HOBBIES TABS
   ══════════════════════════════════════════ */
function initCraftTabs() {
    const shell = document.getElementById('hobbies');
    if (!shell) return;

    const tabs = Array.from(shell.querySelectorAll('.craft-tab'));
    const panels = Array.from(shell.querySelectorAll('[role="tabpanel"]'));

    function activateTab(targetTab, moveFocus = false) {
        const targetPanelId = targetTab.getAttribute('data-tab-target');
        tabs.forEach((t) => {
            const isActive = t === targetTab;
            t.setAttribute('aria-selected', String(isActive));
            t.tabIndex = isActive ? 0 : -1;
        });

        panels.forEach((p) => {
            if (p.id === targetPanelId) {
                p.removeAttribute('hidden');
                p.tabIndex = 0;
            } else {
                p.setAttribute('hidden', 'until-found');
                p.removeAttribute('tabindex');
            }
        });

        if (moveFocus) {
            targetTab.focus();
            targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
    }

    tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activateTab(tab));

        tab.addEventListener('keydown', (e) => {
            let nextIdx = null;
            if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
            else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = tabs.length - 1;

            if (nextIdx !== null) {
                e.preventDefault();
                activateTab(tabs[nextIdx], true);
            }
        });
    });

    // Keep tabs synced with browser Find-in-page (hidden="until-found")
    shell.addEventListener('beforematch', (e) => {
        const matchedPanel = e.target.closest('[role="tabpanel"]');
        if (!matchedPanel) return;
        const ownerTab = tabs.find((t) => t.getAttribute('data-tab-target') === matchedPanel.id);
        if (ownerTab) activateTab(ownerTab);
    });

    // Fallback for browsers without hidden="until-found" / beforematch support
    if (!('onbeforematch' in HTMLElement.prototype)) {
        panels.forEach((p) => {
            if (p.getAttribute('hidden') === 'until-found') {
                p.hidden = true;
            }
        });
    }
}

/* ══════════════════════════════════════════
   5. INTERACTIVE FLIGHT ROUTE CONSOLE
   ══════════════════════════════════════════ */
function initFlightRouteConsole() {
    const waypoints = [
        {
            num: '01',
            phase: 'Awal Kelas 7 SMP',
            title: '✈️ Impian & Langkah Pertama',
            desc: 'Dengan mimpi menjadi pilot, saya justru mulai tertarik pada dunia pemrograman dan teknologi. Bermodalkan semangat "coba-coba aja", saya memulai perjalanan coding pertama saya.'
        },
        {
            num: '02',
            phase: 'Kelas 8 SMP',
            title: '💻 Website Pertama Berhasil Dibuat',
            desc: 'Setelah belajar keras, saya mulai perlahan-lahan berhasil menciptakan beberapa website dari hasil eksplorasi mandiri terhadap dunia programmer.'
        },
        {
            num: '03',
            phase: 'Kelas 8 SMP — Kolaborasi AI',
            title: '🤖 Berkolaborasi dengan Kecerdasan Buatan',
            desc: 'Seiring AI berkembang, saya mulai berkolaborasi dengan AI untuk mewujudkan ide-ide saya. Hasilnya bukan lagi sekadar website biasa — melainkan sebuah aplikasi nyata yang dapat diunduh.'
        },
        {
            num: '04',
            phase: 'Kelas 8 SMP — Pencapaian Besar',
            title: '🚀 Lahirnya RakAman.id',
            desc: 'Aplikasi pertama saya, RakAman.id, berhasil diluncurkan! Sebuah aplikasi real yang membantu pengguna melacak tanggal kedaluwarsa produk untuk mengurangi food waste.'
        },
        {
            num: '05',
            phase: 'Kelas 8 SMP — Akademik',
            title: '📄 Karya Tulis Ilmiah Pertama',
            desc: 'Saya menulis artikel/karya tulis ilmiah berjudul "Efektivitas Penggunaan Aplikasi RakAman.id Sebagai Asisten Digital Untuk Mengurangi Food Waste Kerugian Finansial".'
        },
        {
            num: '06',
            phase: 'Kelas 8 SMP — Sertifikasi',
            title: '🏅 Lulus Kursus Google & Microsoft di Coursera',
            desc: 'Mendaftar program Financial Aid Coursera dan alhamdulillah diterima. Saya berhasil menyelesaikan dua kursus internasional dan mendapatkan sertifikat dari Google dan Microsoft.'
        }
    ];

    const wpBtns = Array.from(document.querySelectorAll('.waypoint-btn'));
    const logItems = Array.from(document.querySelectorAll('.flight-log-item'));
    const stageNum = document.getElementById('stageNum');
    const stagePhase = document.getElementById('stagePhase');
    const stageTitle = document.getElementById('stageTitle');
    const stageDesc = document.getElementById('stageDesc');
    const stageCounter = document.getElementById('stageCounter');
    const prevBtn = document.getElementById('prevWaypointBtn');
    const nextBtn = document.getElementById('nextWaypointBtn');
    const routeActiveLine = document.getElementById('routeActiveLine');

    if (!wpBtns.length || !stageTitle) return;

    let current = 0;

    function selectStep(index) {
        current = (index + waypoints.length) % waypoints.length;
        const item = waypoints[current];

        stageNum.textContent = item.num;
        stagePhase.textContent = item.phase;
        stageTitle.textContent = item.title;
        stageDesc.textContent = item.desc;
        if (stageCounter) stageCounter.textContent = `${current + 1} / ${waypoints.length}`;

        wpBtns.forEach((b, i) => b.setAttribute('aria-selected', String(i === current)));
        logItems.forEach((b, i) => b.classList.toggle('is-active', i === current));

        if (routeActiveLine) {
            const totalDash = 1100;
            const progressRatio = (current + 1) / waypoints.length;
            routeActiveLine.style.strokeDashoffset = String(Math.round(totalDash * (1 - progressRatio)));
        }
    }

    wpBtns.forEach((btn, i) => btn.addEventListener('click', () => selectStep(i)));
    logItems.forEach((btn, i) => btn.addEventListener('click', () => selectStep(i)));
    if (prevBtn) prevBtn.addEventListener('click', () => selectStep(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => selectStep(current + 1));

    selectStep(0);
}

/* ══════════════════════════════════════════
   6. LIGHT-TABLE PHOTO STUDIO GALLERY
   ══════════════════════════════════════════ */
function initLightTableGallery() {
    const thumbs = Array.from(document.querySelectorAll('.thumb-tile'));
    const stageImg = document.getElementById('galleryStageImg');
    const stageTitle = document.getElementById('galleryStageTitle');
    const stageTrigger = document.getElementById('galleryStageTrigger');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');

    if (!thumbs.length || !stageImg || !stageTrigger) return;

    let current = 0;

    function showPhoto(idx) {
        current = (idx + thumbs.length) % thumbs.length;
        const thumb = thumbs[current];
        const src = thumb.getAttribute('data-gallery-src');
        const title = thumb.getAttribute('data-gallery-title') || '';
        const alt = thumb.getAttribute('data-gallery-alt') || title;

        stageImg.src = src;
        stageImg.alt = alt;
        if (stageTitle) stageTitle.textContent = title;
        stageTrigger.setAttribute('data-modal-src', src);
        stageTrigger.setAttribute('data-modal-title', `Galeri Coding · ${title}`);

        thumbs.forEach((t, i) => {
            const active = i === current;
            t.classList.toggle('is-selected', active);
            t.setAttribute('aria-selected', String(active));
        });
    }

    thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => showPhoto(i)));
    if (prevBtn) prevBtn.addEventListener('click', () => showPhoto(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showPhoto(current + 1));
}

/* ══════════════════════════════════════════
   7. SCROLL PROGRESS, CARD TILT & COPY EMAIL
   ══════════════════════════════════════════ */
function initScrollFallbacks() {
    if (!CSS.supports('animation-timeline', 'scroll()')) {
        const progressFill = document.getElementById('scrollProgressFill');
        if (progressFill) {
            const updateProgress = () => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
                progressFill.style.transform = `scaleX(${ratio})`;
            };
            window.addEventListener('scroll', updateProgress, { passive: true });
            updateProgress();
        }
    }
}

function initCardInteractions() {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    document.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * 100;
            const my = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
            card.style.setProperty('--my', `${my.toFixed(1)}%`);

            if (!isFinePointer || prefersReducedMotion() || card.dataset.tilt !== 'true') return;
            if (e.target.closest('.video-player-wrapper, .naskah-instagram-btn, .research-block, .project-btn')) {
                card.style.transform = '';
                return;
            }
            const xP = (e.clientX - rect.left) / rect.width - 0.5;
            const yP = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(1000px) rotateX(${(yP * -4).toFixed(2)}deg) rotateY(${(xP * 4).toFixed(2)}deg) translateY(-4px)`;
        });

        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
        });
    });
}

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
            label.textContent = '✓ Email tersalin!';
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
                new Promise((r) => setTimeout(r, 800))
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

    function openMediaModal(src, title) {
        dialog.removeAttribute('data-closing');
        dialogImg.src = src;
        dialogImg.alt = title;
        dialogTitle.textContent = title;
        dialog.showModal();
    }

    document.querySelectorAll('[data-modal-src]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const src = trigger.getAttribute('data-modal-src');
            const title = trigger.getAttribute('data-modal-title') || 'Pratinjau Media';
            if (src) openMediaModal(src, title);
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
   9. VIDEO, NAV & BOOT
   ══════════════════════════════════════════ */
function openPDF(filename) {
    window.open(filename, '_blank', 'noopener');
}

function togglePlayNaskahVideo() {
    const video = document.getElementById('naskahVideo');
    const overlay = document.getElementById('videoPlayOverlay');
    if (!video) return;
    if (video.paused) {
        video.play();
        if (overlay) overlay.classList.add('playing');
    } else {
        video.pause();
    }
}

function initNavigation() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });
        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    const sections = document.querySelectorAll('main section[id], #hobbies');
    const navAnchors = document.querySelectorAll('#navLinks a[href^="#"]');
    if ('IntersectionObserver' in window && sections.length && navAnchors.length) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.getAttribute('id');
                navAnchors.forEach((a) => {
                    a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
                });
            });
        }, { rootMargin: '-35% 0px -55% 0px' });
        sections.forEach((sec) => navObserver.observe(sec));
    }
}

function initVideoEvents() {
    const naskahVideo = document.getElementById('naskahVideo');
    const videoOverlay = document.getElementById('videoPlayOverlay');
    if (!naskahVideo || !videoOverlay) return;

    naskahVideo.addEventListener('play', () => videoOverlay.classList.add('playing'));
    naskahVideo.addEventListener('pause', () => {
        if (naskahVideo.currentTime === 0 || naskahVideo.ended) {
            videoOverlay.classList.remove('playing');
        }
    });
    naskahVideo.addEventListener('ended', () => videoOverlay.classList.remove('playing'));
}

document.addEventListener('DOMContentLoaded', () => {
    initSkyCanvas();
    initRoleRotator();
    initMarqueeControl();
    initCraftTabs();
    initFlightRouteConsole();
    initLightTableGallery();
    initScrollFallbacks();
    initCardInteractions();
    initCopyEmail();
    initMediaDialog();
    initNavigation();
    initVideoEvents();

    const enterBtn = document.getElementById('enterBtn');
    if (enterBtn) {
        enterBtn.addEventListener('click', enterWebsite);
    }
});
