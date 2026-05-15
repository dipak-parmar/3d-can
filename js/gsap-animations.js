// js/gsap-animations.js

gsap.registerPlugin(ScrollTrigger);

class Animations {
    constructor() {
        this.initLenis();
        this.initTextReveal();
        this.initFadeUp();
        this.initParallax();
        this.initNavbar();
        this.initParticles();
    }

    initParticles() {
        const containers = [
            { id: 'particles-stbr', img: 'images/stbr.png', count: 25, trigger: "#section-3" },
            { id: 'particles-purple', img: 'images/purple.png', count: 25, trigger: "#section-3" },
            { id: 'particles-green-left', img: 'images/green.png', count: 25, trigger: "#section-4" },
            { id: 'particles-green-right', img: 'images/green.png', count: 25, trigger: "#section-4" },
            { id: 'particles-blue-left', img: 'images/blue.png', count: 25, trigger: "#section-5" },
            { id: 'particles-blue-right', img: 'images/blue.png', count: 25, trigger: "#section-5" }
        ];

        const allParticles = [];

        containers.forEach(config => {
            const container = document.getElementById(config.id);
            if (!container) return;

            for (let i = 0; i < config.count; i++) {
                const particle = document.createElement('img');
                particle.src = config.img;
                particle.className = 'particle';
                
                // Randomize initial properties
                const size = 30 + Math.random() * 40; // 30px to 70px
                const x = Math.random() * 80 + 10; // 10% to 90%
                const y = Math.random() * 80 + 10; // 10% to 90%
                const rotation = Math.random() * 360;

                gsap.set(particle, {
                    width: size,
                    left: `${x}%`,
                    top: `${y}%`,
                    rotate: rotation,
                    opacity: 0,
                    scale: 0.5,
                    x: 0,
                    y: 0
                });

                container.appendChild(particle);
                allParticles.push({ el: particle, baseLeft: x, baseTop: y });

                // Animate entrance on scroll
                gsap.to(particle, {
                    opacity: Math.random() * 0.4 + 0.3, // 0.3 to 0.7
                    scale: 1,
                    duration: 2,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: config.trigger,
                        start: "top 60%",
                        toggleActions: "play none none reverse"
                    }
                });

                // Continuous Random Floating Animation (Idle)
                // We use a separate tween for idle so mouse logic can overwrite it if needed
                // but we'll restart it in the mouse logic.
                const startIdle = (target) => {
                    gsap.to(target, {
                        x: `+=${Math.random() * 100 - 50}`,
                        y: `+=${Math.random() * 100 - 50}`,
                        rotate: `+=${Math.random() * 180 - 90}`,
                        duration: 4 + Math.random() * 4,
                        ease: "sine.inOut",
                        onComplete: () => startIdle(target)
                    });
                };
                startIdle(particle);
            }
        });

        // Mouse Interaction Logic
        window.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;

            allParticles.forEach(p => {
                const rect = p.el.getBoundingClientRect();
                const pX = rect.left + rect.width / 2;
                const pY = rect.top + rect.height / 2;

                const dx = clientX - pX;
                const dy = clientY - pY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                const limit = 200; // Activation distance
                if (distance < limit) {
                    // Stop idle animation and repel
                    gsap.killTweensOf(p.el);
                    const force = (limit - distance) / limit;
                    const moveX = (dx / distance) * force * -120;
                    const moveY = (dy / distance) * force * -120;

                    gsap.to(p.el, {
                        x: moveX,
                        y: moveY,
                        duration: 0.6,
                        ease: "power2.out",
                        onComplete: () => {
                            // After repulsion, if still not near mouse, resume idle
                            // This is handled by the 'else' block too, but safe to check
                        }
                    });
                    p.isRepelling = true;
                } else if (p.isRepelling) {
                    // Return to idle if it was repelling
                    p.isRepelling = false;
                    gsap.to(p.el, {
                        x: 0,
                        y: 0,
                        duration: 1,
                        ease: "power2.out",
                        onComplete: () => {
                            // Resume the random floating
                            const startIdle = (target) => {
                                gsap.to(target, {
                                    x: `+=${Math.random() * 100 - 50}`,
                                    y: `+=${Math.random() * 100 - 50}`,
                                    rotate: `+=${Math.random() * 180 - 90}`,
                                    duration: 4 + Math.random() * 4,
                                    ease: "sine.inOut",
                                    onComplete: () => startIdle(target)
                                });
                            };
                            startIdle(p.el);
                        }
                    });
                }
            });
        });
    }

    initLenis() {
        // Initialize Lenis for smooth scrolling
        const lenis = new Lenis({
            duration: 2.0, // Slower scroll
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            mouseMultiplier: 0.8, // Slightly less sensitivity
            smoothTouch: false,
            touchMultiplier: 2,
            infinite: false,
        });

        // Integrate Lenis with GSAP ScrollTrigger
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
    }

    initTextReveal() {
        // Split text animation for hero title
        const splitTextEls = document.querySelectorAll('.split-text');

        splitTextEls.forEach((el, index) => {
            gsap.fromTo(el,
                { y: 100, opacity: 0, rotateX: -45 },
                {
                    y: 0,
                    opacity: 1,
                    rotateX: 0,
                    duration: 1.5,
                    ease: "power4.out",
                    delay: 2.5 + (index * 0.2) // Wait for loader
                }
            );
        });
    }

    initFadeUp() {
        // General fade up animation for elements on scroll
        const fadeElements = document.querySelectorAll('.fade-up');

        fadeElements.forEach(el => {
            gsap.fromTo(el,
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: el,
                        start: "top 85%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });
    }

    initParallax() {
        // Project image parallax
        const projectImgs = document.querySelectorAll('.project-img');

        projectImgs.forEach(img => {
            gsap.to(img, {
                yPercent: 20,
                ease: "none",
                scrollTrigger: {
                    trigger: img.parentElement,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            });
        });
    }

    initNavbar() {
        // Navbar background opacity on scroll
        const navbar = document.querySelector('.navbar');

        if (navbar) {
            ScrollTrigger.create({
                start: "top -50",
                end: 99999,
                toggleClass: { className: 'scrolled', targets: navbar }
            });
        }
    }
}

// Will be called from main.js after loader
window.initAnimations = () => {
    new Animations();
};
