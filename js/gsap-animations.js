// js/gsap-animations.js

gsap.registerPlugin(ScrollTrigger);

class Animations {
    constructor() {
        this.initLenis();
        this.initTextReveal();
        this.initFadeUp();
        this.initParallax();
        this.initNavbar();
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
