/* ============================================
   UNIVERSAL TV REMOTE — CINEMATIC PROMO ENGINE
   Zoom transitions, 3D animations, interactive cursors
   ============================================ */
(function () {
    'use strict';

    // ==========================================
    // CONFIG
    // ==========================================
    const SCENE_TIMINGS = [8000, 7000, 7000, 6500, 7000, 0]; // ms per scene (0 = no auto-advance)
    const TOTAL_SCENES = 6;
    const TRANSITION_TYPES = ['zoom-in', 'zoom-out', 'slide-right', 'zoom-in', 'slide-left', 'zoom-in'];

    // ==========================================
    // STATE
    // ==========================================
    let currentScene = 0;
    let isTransitioning = false;
    let autoTimer = null;
    let animTimers = [];

    // ==========================================
    // DOM
    // ==========================================
    const scenes = document.querySelectorAll('.scene');
    const dots = document.querySelectorAll('.nav-dot');
    const progressFill = document.getElementById('progressFill');
    const replayBtn = document.getElementById('replayBtn');

    // ==========================================
    // PARTICLE CANVAS
    // ==========================================
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function initParticles() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        particles = [];
        for (let i = 0; i < 60; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 0.5,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * 0.3 + 0.05,
                color: Math.random() > 0.6 ? 'rgba(212,168,67,' : 'rgba(180,200,240,'
            });
        }
    }

    function drawParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color + p.opacity + ')';
            ctx.fill();

            // Glow
            ctx.shadowBlur = p.size * 4;
            ctx.shadowColor = p.color + (p.opacity * 2) + ')';

            p.x += p.speedX;
            p.y += p.speedY;

            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;
        });
        ctx.shadowBlur = 0;
        requestAnimationFrame(drawParticles);
    }

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    // ==========================================
    // SCENE TRANSITIONS (Cinematic zoom/slide)
    // ==========================================
    function goToScene(index) {
        if (isTransitioning || index === currentScene || index < 0 || index >= TOTAL_SCENES) return;
        isTransitioning = true;
        clearAutoPlay();
        clearAnimTimers();

        const prev = currentScene;
        const prevScene = scenes[prev];
        const nextScene = scenes[index];

        // Determine exit animation based on transition type
        const transType = TRANSITION_TYPES[prev] || 'zoom-in';
        const exitClass = `exit-${transType}`;

        // Add exit animation to current scene
        prevScene.classList.add(exitClass);
        prevScene.classList.remove('active');

        // Prepare entry for next scene
        const direction = index > prev ? 'right' : 'left';
        nextScene.style.transition = 'none';

        if (transType === 'zoom-in') {
            nextScene.classList.add('enter-from-zoom');
        } else if (direction === 'right') {
            nextScene.classList.add('enter-from-right');
        } else {
            nextScene.classList.add('enter-from-left');
        }

        // Force reflow
        void nextScene.offsetHeight;

        // Remove prep classes and activate
        setTimeout(() => {
            nextScene.style.transition = '';
            nextScene.classList.remove('enter-from-zoom', 'enter-from-left', 'enter-from-right');
            nextScene.classList.add('active');

            // Trigger animations immediately when scene becomes active
            currentScene = index;
            updateNav();
            updateProgress();
            triggerAnimations(index);

            // Reset previous scene after transition
            setTimeout(() => {
                prevScene.classList.remove(exitClass);
                resetScene(prev);
                isTransitioning = false;

                scheduleAutoPlay();

                // Show/hide replay
                replayBtn.classList.toggle('visible', index === TOTAL_SCENES - 1);
            }, 400);
        }, 50);
    }

    function resetScene(index) {
        const scene = scenes[index];
        scene.querySelectorAll('.anim-el').forEach(el => el.classList.remove('visible'));
        scene.querySelectorAll('.pressing').forEach(el => el.classList.remove('pressing'));
        scene.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        scene.querySelectorAll('.casting').forEach(el => el.classList.remove('casting'));
        scene.querySelectorAll('.streaming').forEach(el => el.classList.remove('streaming'));
        scene.querySelectorAll('.cursor-hand').forEach(el => { el.style.opacity = '0'; });
    }

    function updateNav() {
        dots.forEach((d, i) => d.classList.toggle('active', i === currentScene));
    }

    function updateProgress() {
        progressFill.style.width = ((currentScene / (TOTAL_SCENES - 1)) * 100) + '%';
    }

    // ==========================================
    // AUTO-PLAY
    // ==========================================
    function scheduleAutoPlay() {
        clearAutoPlay();
        const dur = SCENE_TIMINGS[currentScene];
        if (dur > 0 && currentScene < TOTAL_SCENES - 1) {
            autoTimer = setTimeout(() => goToScene(currentScene + 1), dur);
        }
    }

    function clearAutoPlay() {
        if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    }

    // ==========================================
    // ANIMATION TIMERS
    // ==========================================
    function addTimer(fn, delay) {
        const id = setTimeout(fn, delay);
        animTimers.push(id);
        return id;
    }
    function clearAnimTimers() {
        animTimers.forEach(id => clearTimeout(id));
        animTimers = [];
    }

    // ==========================================
    // SCENE ANIMATIONS
    // ==========================================
    function triggerAnimations(index) {
        const scene = scenes[index];

        // Reveal elements with stagger
        scene.querySelectorAll('.anim-el').forEach(el => {
            const delay = parseFloat(el.dataset.delay || 0) * 1000;
            addTimer(() => el.classList.add('visible'), delay);
        });

        // Scene-specific interactive animations
        switch (index) {
            case 1: animateDiscovery(scene); break;
            case 2: animateRemote(scene); break;
            case 3: animateCast(scene); break;
            case 4: animateMirror(scene); break;
        }
    }

    // --- Discovery Scene ---
    function animateDiscovery(scene) {
        const cursor = scene.querySelector('#cursor1');
        if (!cursor) return;

        // Show cursor and move to phone
        addTimer(() => {
            cursor.style.opacity = '1';
            cursor.style.left = '12%';
            cursor.style.top = '65%';
        }, 2500);

        // Move to TV area
        addTimer(() => {
            cursor.style.left = '45%';
            cursor.style.top = '40%';
        }, 3500);

        // Tap effect
        addTimer(() => {
            cursor.classList.add('tapping');
            setTimeout(() => cursor.classList.remove('tapping'), 400);
        }, 4200);

        // Fade cursor
        addTimer(() => { cursor.style.opacity = '0'; }, 5500);
    }

    // --- Remote Scene ---
    function animateRemote(scene) {
        const buttons = [
            { el: '#dUp', delay: 2000 },
            { el: '#dUp', delay: 2600 },
            { el: '#dRight', delay: 3200 },
            { el: '#dOk', delay: 3800 },
            { el: '#dDown', delay: 4400 },
            { el: '#dOk', delay: 5000 },
        ];

        buttons.forEach(({ el, delay }) => {
            addTimer(() => {
                const btn = scene.querySelector(el);
                if (!btn) return;
                btn.classList.add('pressing');
                
                // Create ripple at button location
                const ripple = scene.querySelector('#pressRipple');
                if (ripple) {
                    const rect = btn.getBoundingClientRect();
                    const parentRect = btn.closest('.remote-phone-wrapper').getBoundingClientRect();
                    ripple.style.left = (rect.left - parentRect.left + rect.width / 2 - 30) + 'px';
                    ripple.style.top = (rect.top - parentRect.top + rect.height / 2 - 30) + 'px';
                    ripple.classList.remove('active');
                    void ripple.offsetHeight;
                    ripple.classList.add('active');
                }
                
                setTimeout(() => btn.classList.remove('pressing'), 200);
            }, delay);
        });

        // Show cursor moving with button presses
        const cursor = scene.querySelector('#cursor2');
        if (cursor) {
            addTimer(() => {
                cursor.style.opacity = '1';
                cursor.style.left = '30%';
                cursor.style.top = '50%';
            }, 1800);

            addTimer(() => {
                cursor.style.left = '28%';
                cursor.style.top = '42%';
            }, 2500);

            addTimer(() => {
                cursor.style.left = '32%';
                cursor.style.top = '48%';
                cursor.classList.add('tapping');
                setTimeout(() => cursor.classList.remove('tapping'), 400);
            }, 3700);

            addTimer(() => { cursor.style.opacity = '0'; }, 5500);
        }
    }

    // --- Cast Scene ---
    function animateCast(scene) {
        const imgBtn = scene.querySelector('#castImg');
        const castBtn = scene.querySelector('#castBtn');
        const cursor = scene.querySelector('#cursor3');

        // Select image
        addTimer(() => {
            if (cursor) {
                cursor.style.opacity = '1';
                cursor.style.left = '15%';
                cursor.style.top = '45%';
            }
        }, 1500);

        addTimer(() => {
            if (cursor) {
                cursor.style.left = '12%';
                cursor.style.top = '42%';
                cursor.classList.add('tapping');
                setTimeout(() => cursor.classList.remove('tapping'), 400);
            }
            if (imgBtn) imgBtn.classList.add('selected');
        }, 2500);

        // Cast
        addTimer(() => {
            if (cursor) {
                cursor.style.left = '14%';
                cursor.style.top = '52%';
            }
        }, 3500);

        addTimer(() => {
            if (cursor) {
                cursor.classList.add('tapping');
                setTimeout(() => cursor.classList.remove('tapping'), 400);
            }
            if (castBtn) {
                castBtn.classList.add('casting');
                castBtn.textContent = '✓ Casting to TV...';
            }
        }, 4200);

        addTimer(() => {
            if (cursor) cursor.style.opacity = '0';
        }, 5500);
    }

    // --- Mirror Scene ---
    function animateMirror(scene) {
        const mirrorBtn = scene.querySelector('#mirrorBtn');
        const cursor = scene.querySelector('#cursor4');

        addTimer(() => {
            if (cursor) {
                cursor.style.opacity = '1';
                cursor.style.left = '18%';
                cursor.style.top = '55%';
            }
        }, 2000);

        addTimer(() => {
            if (cursor) {
                cursor.classList.add('tapping');
                setTimeout(() => cursor.classList.remove('tapping'), 400);
            }
            if (mirrorBtn) {
                mirrorBtn.classList.add('streaming');
                mirrorBtn.textContent = '■ Stop Mirroring';
            }
        }, 3000);

        addTimer(() => {
            if (cursor) cursor.style.opacity = '0';
        }, 4500);
    }

    // ==========================================
    // INPUT HANDLERS
    // ==========================================

    // Nav dots
    dots.forEach(dot => {
        dot.addEventListener('click', () => goToScene(parseInt(dot.dataset.scene)));
    });

    // Replay
    replayBtn.addEventListener('click', () => {
        currentScene = -1;
        isTransitioning = false;
        scenes.forEach((s, i) => {
            s.classList.remove('active', 'exit-zoom-in', 'exit-zoom-out', 'exit-slide-left', 'exit-slide-right');
            s.style.transition = 'none';
            resetScene(i);
        });
        void scenes[0].offsetHeight;
        scenes.forEach(s => s.style.transition = '');

        // Reset hero phone animation
        const stage = document.querySelector('.phone-3d-stage');
        if (stage) {
            stage.style.animation = 'none';
            void stage.offsetHeight;
            stage.style.animation = '';
        }
        const screenUI = document.getElementById('screenUI');
        if (screenUI) {
            screenUI.style.animation = 'none';
            void screenUI.offsetHeight;
            screenUI.style.animation = '';
        }

        currentScene = 0;
        scenes[0].classList.add('active');
        updateNav();
        updateProgress();
        replayBtn.classList.remove('visible');

        setTimeout(() => {
            triggerAnimations(0);
            scheduleAutoPlay();
        }, 300);
    });

    // Keyboard
    document.addEventListener('keydown', (e) => {
        switch (e.key) {
            case 'ArrowRight': case 'ArrowDown': case ' ':
                e.preventDefault();
                if (currentScene < TOTAL_SCENES - 1) goToScene(currentScene + 1);
                break;
            case 'ArrowLeft': case 'ArrowUp':
                e.preventDefault();
                if (currentScene > 0) goToScene(currentScene - 1);
                break;
            case 'Escape':
                goToScene(TOTAL_SCENES - 1);
                break;
        }
    });

    // Mouse wheel
    let wheelLock = false;
    document.addEventListener('wheel', (e) => {
        if (wheelLock) return;
        wheelLock = true;
        setTimeout(() => wheelLock = false, 1500);
        if (e.deltaY > 0 && currentScene < TOTAL_SCENES - 1) goToScene(currentScene + 1);
        else if (e.deltaY < 0 && currentScene > 0) goToScene(currentScene - 1);
    }, { passive: true });

    // Touch swipe
    let touchStartY = 0;
    document.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
    document.addEventListener('touchend', (e) => {
        const diff = touchStartY - e.changedTouches[0].clientY;
        if (Math.abs(diff) > 60) {
            if (diff > 0 && currentScene < TOTAL_SCENES - 1) goToScene(currentScene + 1);
            else if (diff < 0 && currentScene > 0) goToScene(currentScene - 1);
        }
    }, { passive: true });

    // ==========================================
    // INIT
    // ==========================================
    function init() {
        initParticles();
        drawParticles();
        updateProgress();

        // Initial scene
        setTimeout(() => {
            triggerAnimations(0);
            scheduleAutoPlay();
        }, 500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
