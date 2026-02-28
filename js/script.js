/**
 * AI Intelligence System
 * Dimensional Data Space Logic
 */

class DimensionalSpace {
    constructor() {
        this.DOM = {
            canvas: document.getElementById('particle-canvas'),
            cursorGlow: document.getElementById('cursor-glow'),
            navLinks: document.querySelectorAll('.nav-links a'),
            navContainer: document.querySelector('.nav-links'),
            mobileToggle: document.querySelector('.mobile-menu-toggle'),
        };

        this.state = {
            prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            isMobile: window.matchMedia('(max-width: 1024px)').matches,
            mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
            isManualNav: false
        };

        this.init();
    }

    init() {
        gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

        // System Pre-loader Sequence
        this.setupPreloader();

        // Navigation system awareness runs for all users (mobile/desktop, reduced motion or not)
        this.setupNavigationObserver();
        this.setupMobileNavigation();

        if (!this.state.prefersReducedMotion) {
            this.setupAnimations();

            if (!this.state.isMobile) {
                this.setupCursor();
                this.setupBlogHover();
                this.setupTerminalButtons();
                this.setupParticles();
                this.setupLiveFeedTerminal();
                this.setupGlobalNetwork();
            }
        } else {
            // Un-hide initial states if GSAP animations are skipped
            gsap.set('.slide-up-element', { opacity: 1, y: 0 });
            gsap.set('.split-text', { opacity: 1 });
        }
    }

    setupPreloader() {
        const preloader = document.getElementById('system-preloader');
        const logsContainer = document.getElementById('preloader-logs');
        const progressText = document.getElementById('progress-text');
        const accessMsg = document.getElementById('preloader-access-msg');

        if (!preloader || !logsContainer || !progressText) return;

        const authLogs = [
            { text: "> Establishing secure connection... [OK]", delay: 200 },
            { text: "> Decrypting VJ // SYS profile... [OK]", delay: 400 },
            { text: "> Initializing neural node mesh... [OK]", delay: 300 }
        ];

        let currentLogIndex = 0;

        // Auto-type logs
        const typeLogs = () => {
            if (currentLogIndex < authLogs.length) {
                const logData = authLogs[currentLogIndex];
                const line = document.createElement('span');
                line.className = 'log-line';
                line.textContent = logData.text;
                logsContainer.appendChild(line);

                currentLogIndex++;
                setTimeout(typeLogs, logData.delay);
            } else {
                // Done writing logs, start progress bar
                startProgressBar();
            }
        };

        // ASCII Progress Bar Simulation
        const startProgressBar = () => {
            let progress = 0;
            const totalBars = 10;
            const barInterval = 150; // Total ~1.5 seconds

            const updateBar = setInterval(() => {
                progress += 10;
                if (progress > 100) progress = 100;

                const filledBars = Math.floor(progress / 10);
                const emptyBars = totalBars - filledBars;
                const barString = '█'.repeat(filledBars) + '░'.repeat(emptyBars);

                progressText.textContent = `[${barString}] ${progress}%`;

                if (progress >= 100) {
                    clearInterval(updateBar);
                    completeBoot();
                }
            }, barInterval);
        };

        const completeBoot = () => {
            // Flash generic access grated message
            accessMsg.textContent = "> ACCESS GRANTED // SYSTEM ONLINE";
            accessMsg.classList.add('visible');

            // Pause slightly for user to read, then fade preloader
            setTimeout(() => {
                preloader.style.opacity = '0';

                // Unlock scroll and remove node after transition
                setTimeout(() => {
                    preloader.remove(); // Remove from DOM entirely
                    document.body.classList.remove('loading');
                    document.documentElement.classList.remove('loading');

                    // Trigger home animations explicitly if GSAP is ready
                    if (!this.state.prefersReducedMotion) {
                        const heroTl = gsap.timeline();
                        heroTl.fromTo('#home .hero-title', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.5, ease: "power3.out", stagger: 0.1 })
                            .fromTo('#home .slide-up-element', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, "-=1");
                    }
                }, 800); // Wait for CSS opacity transition to finish
            }, 500);
        };

        // Start boot sequence
        setTimeout(typeLogs, 300);
    }

    setupMobileNavigation() {
        if (!this.DOM.mobileToggle || !this.DOM.navContainer) return;

        this.DOM.mobileToggle.addEventListener('click', () => {
            this.DOM.mobileToggle.classList.toggle('active');
            this.DOM.navContainer.classList.toggle('active');

            // Toggle body scroll locking when menu is open
            if (this.DOM.navContainer.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });

        // Close menu when a link is clicked
        this.DOM.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.DOM.mobileToggle.classList.remove('active');
                this.DOM.navContainer.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    setupNavigationObserver() {
        // System awareness indicator - tracks active section
        const sections = document.querySelectorAll('section.panel-section');
        const navLinks = document.querySelectorAll('.nav-links a');

        if (!sections.length || !navLinks.length) return;

        const observerOptions = {
            root: null,
            rootMargin: '-10% 0px -40% 0px', // Shrink triggering window
            threshold: [0, 0.2, 0.5, 0.8, 1] // Multiple trigger points
        };

        // Track visibility percentages of each section
        const sectionRatios = {};

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const id = entry.target.id;
                sectionRatios[id] = entry.intersectionRatio;
            });

            // Find the most visible section
            let activeId = null;
            let maxRatio = 0;

            for (const [id, ratio] of Object.entries(sectionRatios)) {
                if (ratio > maxRatio && ratio > 0.1) {
                    maxRatio = ratio;
                    activeId = id;
                }
            }

            if (activeId && !this.state.isManualNav) {
                // Update navigation links
                navLinks.forEach(link => {
                    const href = link.getAttribute('href').substring(1);
                    if (href === activeId) {
                        if (!link.classList.contains('active')) {
                            // Force re-trigger of CSS animation by removing and re-adding
                            link.classList.remove('active');
                            void link.offsetWidth; // trigger reflow
                            link.classList.add('active');
                        }
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        }, observerOptions);

        sections.forEach(section => {
            sectionRatios[section.id] = 0;
            observer.observe(section);
        });
    }

    setupLiveFeedTerminal() {
        const terminalBody = document.getElementById('live-feed-body');
        if (!terminalBody) return;

        const codeSequence = [
            { text: "> INIT vj_system_environment... [OK]", delay: 800, format: "<span class='builtin'>&gt; INIT</span> vj_system_environment... <span class='sys-success'>[OK]</span>" },
            { text: "> IMPORT core_dependencies: [Python, Pandas, NumPy, SQL]... [OK]", delay: 600, format: "<span class='keyword'>&gt; IMPORT</span> core_dependencies: <span class='string'>[Python, Pandas, NumPy, SQL]</span>... <span class='sys-success'>[OK]</span>" },
            { text: "> MOUNT GPU_Cluster: CUDA initialized... [OK]", delay: 700, format: "<span class='function'>&gt; MOUNT</span> GPU_Cluster: CUDA initialized... <span class='sys-success'>[OK]</span>" },
            { text: "> LOAD data_science_modules (Machine Learning, Deep Learning)... [OK]", delay: 700, format: "<span class='function'>&gt; LOAD</span> data_science_modules <span class='string'>(Machine Learning, Deep Learning)</span>... <span class='sys-success'>[OK]</span>" },
            { text: "> COMPILE advanced_architectures (PyTorch, Transformers)... [OK]", delay: 900, format: "<span class='builtin'>&gt; COMPILE</span> advanced_architectures <span class='string'>(PyTorch, Transformers)</span>... <span class='sys-success'>[OK]</span>" },
            { text: "> OPTIMIZE hyperparameters (Epochs: 100, LR: 0.001)... [OK]", delay: 600, format: "<span class='builtin'>&gt; OPTIMIZE</span> hyperparameters <span class='string'>(Epochs: 100, LR: 0.001)</span>... <span class='sys-success'>[OK]</span>" },
            { text: "> CONTAINERIZE deployment_environment via Docker... [OK]", delay: 800, format: "<span class='keyword'>&gt; CONTAINERIZE</span> deployment_environment <span class='string'>via Docker</span>... <span class='sys-success'>[OK]</span>" },
            { text: "> FETCH project_registry from /home/vj/systems... [OK]", delay: 400, format: "<span class='keyword'>&gt; FETCH</span> project_registry <span class='string'>from /home/vj/systems</span>... <span class='sys-success'>[OK]</span>" },
            { text: "> RENDER UI: System Online.", delay: 1200, format: "<span class='sys-log'>&gt; RENDER UI:</span> System Online." },
            { text: "", delay: 2000, format: "" }, // Pause before looping
        ];

        let currentLine = 0;

        const writeLine = () => {
            if (currentLine >= codeSequence.length) {
                // Loop infinitely without clearing to create a scrolling feed effect
                currentLine = 0;
            }

            const lineData = codeSequence[currentLine];

            if (lineData.format !== "" || currentLine === codeSequence.length - 1) {
                const lineElem = document.createElement('span');
                lineElem.className = 'code-line';
                lineElem.innerHTML = lineData.format || "&nbsp;"; // ensures empty lines still take up space

                terminalBody.appendChild(lineElem);

                // Memory management: prevent infinite DOM node growth
                if (terminalBody.childElementCount > 40) {
                    terminalBody.removeChild(terminalBody.firstChild);
                }

                // Auto scroll to bottom smoothly
                terminalBody.scrollTop = terminalBody.scrollHeight;
            }

            currentLine++;

            // Wait with extra randomness to simulate think time
            const randomJitter = Math.random() * 100 - 50;
            const waitTime = Math.max(50, lineData.delay + randomJitter);

            setTimeout(writeLine, waitTime);
        };

        // Start typing after initial load delay
        setTimeout(writeLine, 1500);
    }

    setupAnimations() {
        const easeStandard = "power3.out";

        // Smooth Global Scroll Offset for Anchors
        let navScrollTimeout = null;

        this.DOM.navLinks.forEach(link => {
            link.addEventListener("click", e => {
                e.preventDefault();

                // 1. Immediately update active state
                this.state.isManualNav = true;
                if (navScrollTimeout) clearTimeout(navScrollTimeout);

                this.DOM.navLinks.forEach(l => l.classList.remove('active'));

                // Force CSS reflow to re-trigger the micro-settle animation
                void link.offsetWidth;
                link.classList.add('active');

                // 2. Smoothly scroll to target
                const targetId = link.getAttribute("href");
                const targetElement = document.querySelector(targetId);

                if (targetElement) {
                    gsap.to(window, {
                        scrollTo: {
                            y: targetElement,
                            autoKill: false,
                            offsetY: 80 // Ensures section title isn't hidden under navbar
                        },
                        duration: 1,
                        ease: "power2.inOut",
                        onComplete: () => {
                            // Re-enable the IntersectionObserver after reaching destination
                            // Delaying release prevents any asynchronous observer callbacks from overwriting the click selection
                            navScrollTimeout = setTimeout(() => {
                                this.state.isManualNav = false;
                            }, 300);
                        }
                    });
                } else {
                    navScrollTimeout = setTimeout(() => {
                        this.state.isManualNav = false;
                    }, 300);
                }
            });
        });

        // Note: 1. Home / Hero Animation is now explicitly triggered by completeBoot() inside setupPreloader()

        // Cinematic Parallax instead of Pinning (Prevents Blank Space/Double Scroll Bugs)
        gsap.to('.hero-content', {
            y: 150,
            opacity: 0,
            ease: "none",
            scrollTrigger: {
                trigger: "#home",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });

        // 2. Sections Reveal (Fluid Timeline Transforms, NO PINNING)
        const sections = gsap.utils.toArray('.panel-section:not(#home)');
        sections.forEach(sec => {
            gsap.fromTo(sec,
                { opacity: 0, y: 50 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: easeStandard,
                    scrollTrigger: {
                        trigger: sec,
                        start: "top 80%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });

        // 2a. Unique About Section Stagger Animation
        const aboutTl = gsap.timeline({
            scrollTrigger: {
                trigger: "#about",
                start: "top 60%",
                toggleActions: "play none none reverse"
            }
        });

        // Stagger text and skills on the left
        aboutTl.fromTo('#about .slide-up-element',
            { opacity: 0, x: -30 },
            { opacity: 1, x: 0, duration: 1, ease: easeStandard, stagger: 0.15 }
        )
            // Then slide in and scale up the huge image placeholder on the right
            .fromTo('.hero-image-wrapper',
                { opacity: 0, scale: 0.9, x: 50, rotationY: 15 },
                { opacity: 1, scale: 1, x: 0, rotationY: 0, duration: 1.2, ease: "power3.out" },
                "-=0.6" // start slightly before the text finishes
            );

        // 3. Focal Card 3D Hover Setup (Only interact on desktop)
        if (!this.state.isMobile) {
            const card = document.querySelector('.focal-card');
            if (card) {
                card.addEventListener('mousemove', (e) => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    const xCenter = rect.width / 2;
                    const yCenter = rect.height / 2;
                    const rotateX = (y - yCenter) / 20; // Subtle rotation
                    const rotateY = (xCenter - x) / 20;

                    gsap.to(card, {
                        rotationX: rotateX,
                        rotationY: rotateY,
                        transformPerspective: 1000,
                        ease: easeStandard,
                        duration: 0.5
                    });
                });
                card.addEventListener('mouseleave', () => {
                    gsap.to(card, { rotationX: 0, rotationY: 0, ease: easeStandard, duration: 1 });
                });
            }
        }

        // 4. Contact Resolution (Calm)
        // Ensure contact section fades in softly
        gsap.fromTo('#contact .slide-up-element',
            { opacity: 0, y: 20 },
            {
                opacity: 1, y: 0, duration: 1.5, ease: easeStandard, stagger: 0.1,
                scrollTrigger: {
                    trigger: "#contact",
                    start: "top 70%"
                }
            }
        );
    }

    setupAmbientOrb() {
        const orb = document.getElementById('ambient-orb');
        const eyeL = orb?.querySelector('.orb-eye-left');
        const eyeR = orb?.querySelector('.orb-eye-right');
        const dialogue = orb?.querySelector('.orb-dialogue');
        if (!orb || !eyeL || !eyeR || !dialogue) return;

        // Physics State
        const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        const vel = { x: 0, y: 0 };
        const spring = 0.04; // Stiffness of follow
        const friction = 0.85; // Damping
        const margin = 60; // Distance from edges

        // Behavioral State
        let target = { x: window.innerWidth - margin, y: window.innerHeight - margin };
        let isIdle = true;
        let lastScrollY = window.scrollY;
        let dialogueTimeout;

        // Initial fade in
        setTimeout(() => orb.classList.add('visible'), 2000);

        // Core Physics Loop
        const tick = () => {
            // Spring physics towards target
            const dx = target.x - pos.x;
            const dy = target.y - pos.y;

            vel.x += dx * spring;
            vel.y += dy * spring;

            vel.x *= friction;
            vel.y *= friction;

            pos.x += vel.x;
            pos.y += vel.y;

            // Apply bounds just in case, but target handles bounds mostly
            pos.x = Math.max(margin, Math.min(window.innerWidth - margin, pos.x));
            pos.y = Math.max(margin, Math.min(window.innerHeight - margin, pos.y));

            // Calculate movement stretch / skew for organic feel
            const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
            const scaleX = Math.max(0.8, 1 - (speed * 0.005));
            const scaleY = Math.min(1.2, 1 + (speed * 0.005));
            const angle = Math.atan2(vel.y, vel.x);

            // Apply transform matrix: translate -> rotate -> scale -> rotate back
            // Simpler approach: just skew slightly based on velocity
            const skewX = vel.x * -0.5;
            const skewY = vel.y * -0.5;

            orb.style.transform = `translate(-50%, -50%) translate3d(${pos.x}px, ${pos.y}px, 0) skew(${skewX}deg, ${skewY}deg) scale(${scaleX}, ${scaleY})`;

            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);

        // Movement & Proximity logic
        window.addEventListener('mousemove', (e) => {
            // Only react if cursor is nearby, simulating attention threshold
            const distToMouse = Math.hypot(e.clientX - pos.x, e.clientY - pos.y);

            if (distToMouse < 300) {
                isIdle = false;
                // Move AWAY from mouse slightly to avoid overlapping or blocking, staying near edges
                const pushX = (pos.x - e.clientX) * 0.2;
                const pushY = (pos.y - e.clientY) * 0.2;

                target.x = Math.max(margin, Math.min(window.innerWidth - margin, pos.x + pushX));
                target.y = Math.max(margin, Math.min(window.innerHeight - margin, pos.y + pushY));

                // Eyes follow cursor
                const eyeX = (e.clientX - pos.x) * 0.02;
                const eyeY = (e.clientY - pos.y) * 0.02;
                gsap.to([eyeL, eyeR], { x: eyeX, y: eyeY, duration: 0.3 });

                // Awaken eyes
                eyeL.style.height = '6px';
                eyeR.style.height = '6px';
            } else if (!isIdle) {
                isIdle = true;
                // Return to nearest corner/edge calmly
                target.x = pos.x > window.innerWidth / 2 ? window.innerWidth - margin : margin;
                target.y = pos.y > window.innerHeight / 2 ? window.innerHeight - margin : margin;

                // Relax eyes
                gsap.to([eyeL, eyeR], { x: 0, y: 0, duration: 1 });
                eyeL.style.height = '4px';
                eyeR.style.height = '4px';
            }
        });

        // Scroll Reactions (Gravity & Inertia)
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            const deltaY = currentScrollY - lastScrollY;
            lastScrollY = currentScrollY;

            // Orb loses balance on rapid scroll
            if (Math.abs(deltaY) > 20) {
                vel.y += deltaY * 0.3; // Inherit scroll momentum

                // Squint during fast movement
                eyeL.style.height = '2px';
                eyeR.style.height = '2px';
            } else {
                eyeL.style.height = isIdle ? '4px' : '6px';
                eyeR.style.height = isIdle ? '4px' : '6px';
            }

            // Adjust target Y slightly based on scroll position to feel grounded
            const scrollPercent = currentScrollY / (document.body.scrollHeight - window.innerHeight);
            if (isIdle) {
                target.y = margin + (window.innerHeight - margin * 2) * scrollPercent;
            }
        });

        // Contextual Dialogue (Smug, dry, observational)
        const say = (text, duration = 4000) => {
            dialogue.innerText = text;
            dialogue.classList.add('show');
            clearTimeout(dialogueTimeout);
            dialogueTimeout = setTimeout(() => dialogue.classList.remove('show'), duration);
        };

        // Scroll Triggers for contextual observation
        ScrollTrigger.create({
            trigger: "#about",
            start: "top center",
            onEnter: () => say("// Analyzing biological constraints...", 4000),
            onEnterBack: () => say("// Reviewing structural data.", 3000)
        });

        ScrollTrigger.create({
            trigger: "#experience",
            start: "top center",
            onEnter: () => say("// Historical processing logs accessed.", 4000)
        });

        ScrollTrigger.create({
            trigger: "#projects",
            start: "top center",
            onEnter: () => say("// Executable deployments mapped.", 4000)
        });

        ScrollTrigger.create({
            trigger: "#blogs",
            start: "top center",
            onEnter: () => say("// Knowledge archives detected.", 4000)
        });

        // Calm resolution at footer
        ScrollTrigger.create({
            trigger: "#contact",
            start: "top 80%",
            onEnter: () => {
                target.y = window.innerHeight - margin; // Settle at bottom
                target.x = window.innerWidth - margin;

                // Dampen glow and relax
                orb.style.boxShadow = '0 0 10px rgba(0, 240, 255, 0.1)';
                eyeL.style.height = '2px';
                eyeR.style.height = '2px';

                say("// Awaiting final input. System settling.", 5000);
            },
            onLeaveBack: () => {
                orb.style.boxShadow = '0 0 20px rgba(0, 240, 255, 0.2), inset 0 0 10px rgba(178, 141, 255, 0.3)';
                eyeL.style.height = '4px';
                eyeR.style.height = '4px';
            }
        });

        // Very rare random blink
        setInterval(() => {
            if (Math.random() > 0.8) {
                const hL = eyeL.style.height;
                const hR = eyeR.style.height;
                eyeL.style.height = '0px';
                eyeR.style.height = '0px';
                setTimeout(() => {
                    eyeL.style.height = hL;
                    eyeR.style.height = hR;
                }, 150);
            }
        }, 4000);
    }

    setupCursor() {
        if (!this.DOM.cursorGlow) return;

        const cursorMain = document.getElementById('cursor-main');
        const cursorTrail = document.getElementById('cursor-trail');

        window.addEventListener('mousemove', (e) => {
            this.state.mouse.x = e.clientX;
            this.state.mouse.y = e.clientY;

            // Fast follow for light glow (ambient background)
            gsap.to(this.DOM.cursorGlow, {
                x: this.state.mouse.x,
                y: this.state.mouse.y,
                duration: 0.1,
                ease: "power2.out"
            });

            // Exact follow for the precision main icon
            if (cursorMain) {
                gsap.set(cursorMain, {
                    x: this.state.mouse.x,
                    y: this.state.mouse.y
                });
            }

            // Delayed, smooth follow for the trail icon
            if (cursorTrail) {
                gsap.to(cursorTrail, {
                    x: this.state.mouse.x,
                    y: this.state.mouse.y,
                    duration: 0.15,
                    ease: "power2.out"
                });
            }
        });

        // Hide/Show logic based on window boundaries
        document.addEventListener('mouseleave', () => {
            if (cursorMain) cursorMain.style.opacity = '0';
            if (cursorTrail) cursorTrail.style.opacity = '0';
        });

        document.addEventListener('mouseenter', () => {
            if (cursorMain) cursorMain.style.opacity = '1';
            if (cursorTrail) cursorTrail.style.opacity = '0.5';
        });

        // Add interactive hover states for the cursor trail
        const interactives = document.querySelectorAll('a, button, .interactive-card, .interactive-row, .focal-interactive, .terminal-button');
        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => {
                if (cursorTrail) cursorTrail.classList.add('cursor-hoverState');
            });
            el.addEventListener('mouseleave', () => {
                if (cursorTrail) cursorTrail.classList.remove('cursor-hoverState');
            });
        });

        // Dim cursor glow on dense reading areas
        const denseSections = document.querySelectorAll('.dense-info-panel, .resolution-panel');
        denseSections.forEach(sec => {
            sec.addEventListener('mouseenter', () => gsap.to(this.DOM.cursorGlow, { opacity: 0.3, scale: 0.8, duration: 0.5 }));
            sec.addEventListener('mouseleave', () => gsap.to(this.DOM.cursorGlow, { opacity: 1, scale: 1, duration: 0.5 }));
        });
    }

    setupBlogHover() {
        const rows = document.querySelectorAll('.interactive-row');
        const preview = document.getElementById('blog-hover-preview');

        if (!preview || rows.length === 0) return;

        rows.forEach(row => {
            row.addEventListener('mouseenter', () => {
                const imageUrl = row.getAttribute('data-image');
                if (imageUrl) {
                    preview.style.backgroundImage = `url(${imageUrl})`;
                    preview.classList.add('active');
                }
            });

            row.addEventListener('mousemove', (e) => {
                // Use GSAP for smooth following, keeping CSS exclusively responsible for transforms
                gsap.to(preview, {
                    left: e.clientX,
                    top: e.clientY,
                    duration: 0.4,
                    ease: "power3.out"
                });
            });

            row.addEventListener('mouseleave', () => {
                preview.classList.remove('active');
            });
        });
    }

    setupTerminalButtons() {
        const buttons = document.querySelectorAll('.terminal-button');
        const chars = '!<>-_\\/[]{}—=+*^?#_';

        buttons.forEach(btn => {
            const originalText = btn.getAttribute('data-text');
            if (!originalText) return;

            btn.addEventListener('mouseenter', () => {
                let iterations = 0;
                clearInterval(btn.scrambleInterval);

                btn.scrambleInterval = setInterval(() => {
                    btn.innerText = originalText.split('')
                        .map((letter, index) => {
                            if (index < iterations) {
                                return originalText[index];
                            }
                            return chars[Math.floor(Math.random() * chars.length)];
                        })
                        .join('');

                    if (iterations >= originalText.length) {
                        clearInterval(btn.scrambleInterval);
                        btn.innerText = originalText;
                    }
                    iterations += 1; // Controls speed of decryption (faster)
                }, 30);
            });

            btn.addEventListener('mouseleave', () => {
                clearInterval(btn.scrambleInterval);
                btn.innerText = originalText;
            });
        });
    }

    setupParticles() {
        const ctx = this.DOM.canvas?.getContext('2d');
        if (!ctx) return;

        // Configuration respecting density requests
        const isLowEnd = navigator.hardwareConcurrency < 4;
        const particleCount = isLowEnd ? 20 : 50;
        let particles = [];

        const resize = () => {
            this.DOM.canvas.width = window.innerWidth;
            this.DOM.canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * this.DOM.canvas.width,
                y: Math.random() * this.DOM.canvas.height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                alpha: Math.random() * 0.3 + 0.1
            });
        }

        let animationFrameId;
        const render = () => {
            ctx.clearRect(0, 0, this.DOM.canvas.width, this.DOM.canvas.height);

            // Slow continuous subtle drift
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > this.DOM.canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > this.DOM.canvas.height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 240, 255, ${p.alpha})`; // sys-cyan
                ctx.fill();
            });

            animationFrameId = requestAnimationFrame(render);
        };
        render();

        // Pause particles if user scrolls way past home to save performance
        ScrollTrigger.create({
            trigger: "#experience",
            start: "top bottom",
            onEnter: () => cancelAnimationFrame(animationFrameId),
            onLeaveBack: () => render() // Resume when scrolling back up
        });
    }

    setupGlobalNetwork() {
        const canvas = document.getElementById('global-network-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let width, height;
        const isLowEnd = navigator.hardwareConcurrency < 4;

        // Slightly more nodes to cover the full screen beautifully
        const numNodes = isLowEnd ? 30 : 65;
        const nodes = [];

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };
        window.addEventListener('resize', resize);
        resize();

        // Initialize nodes
        for (let i = 0; i < numNodes; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                baseVx: (Math.random() - 0.5) * 0.4,
                baseVy: (Math.random() - 0.5) * 0.4
            });
        }

        let afId;
        const render = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
            ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
            ctx.lineWidth = 1;

            const mouseX = this.state.mouse.x;
            const mouseY = this.state.mouse.y;
            const magnetRadius = 180; // Radius of interactive effect

            nodes.forEach(node => {
                // 1. Calculate base movement
                node.x += node.vx;
                node.y += node.vy;

                // 2. Mouse magnet active logic
                const dx = mouseX - node.x;
                const dy = mouseY - node.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < magnetRadius) {
                    const force = (magnetRadius - dist) / magnetRadius;
                    // Gentle subtle pull towards mouse
                    node.vx += (dx / dist) * force * 0.02;
                    node.vy += (dy / dist) * force * 0.02;
                } else {
                    // Gradual return to base velocity drift
                    node.vx = node.vx * 0.98 + node.baseVx * 0.02;
                    node.vy = node.vy * 0.98 + node.baseVy * 0.02;
                }

                // Keep within max speed
                const speedLimit = 1.5;
                if (Math.abs(node.vx) > speedLimit) node.vx *= 0.95;
                if (Math.abs(node.vy) > speedLimit) node.vy *= 0.95;

                // Bounce off edges smoothly
                if (node.x < 0 || node.x > width) {
                    node.vx *= -1;
                    node.baseVx *= -1;
                    node.x = node.x < 0 ? 0 : width;
                }
                if (node.y < 0 || node.y > height) {
                    node.vy *= -1;
                    node.baseVy *= -1;
                    node.y = node.y < 0 ? 0 : height;
                }

                ctx.beginPath();
                ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
                ctx.fill();
            });

            // Connect nearest nodes
            const connectionDistance = 150;
            for (let i = 0; i < numNodes; i++) {
                for (let j = i + 1; j < numNodes; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < connectionDistance) {
                        ctx.globalAlpha = 1 - (dist / connectionDistance);
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.stroke();
                    }
                }
            }
            ctx.globalAlpha = 1;
            afId = requestAnimationFrame(render);
        };
        render();
        // Intentional: Removed ScrollTrigger pause so animation runs globally
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.DimSpace = new DimensionalSpace();
});
