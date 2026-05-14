// js/main.js

document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initCursor();
    initMenu();
    initTypingEffect();
    initMagneticButtons();
});

function initLoader() {
    const loader = document.querySelector('.loader');

    // Hide loader after 2 seconds
    setTimeout(() => {
        gsap.to(loader, {
            opacity: 0,
            duration: 1.0,
            ease: "power2.inOut",
            onComplete: () => {
                loader.style.display = 'none';
                // Initialize GSAP Animations after loader
                if (window.initAnimations) window.initAnimations();
            }
        });
    }, 2000);
}

function initCursor() {
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');

    if (!cursor || !follower) return;

    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;

    // Hide default cursor
    document.body.style.cursor = 'none';

    document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;

        // Instant cursor move
        gsap.to(cursor, {
            x: cursorX,
            y: cursorY,
            duration: 0,
            xPercent: -50,
            yPercent: -50
        });
    });

    // Smooth follower move
    gsap.ticker.add(() => {
        followerX += (cursorX - followerX) * 0.15;
        followerY += (cursorY - followerY) * 0.15;

        gsap.set(follower, {
            x: followerX,
            y: followerY,
            xPercent: -50,
            yPercent: -50
        });
    });

    // Hover effects for links and buttons
    const hoverElements = document.querySelectorAll('a, button, .magnetic-btn, .project-card, .skill-card, .menu-item, .burger-btn');

    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            gsap.to(cursor, { scale: 1.5, duration: 0.3 });
            gsap.to(follower, { scale: 1.5, background: 'rgba(192, 192, 192, 0.1)', borderColor: 'rgba(192, 192, 192, 0.8)', duration: 0.3 });
        });

        el.addEventListener('mouseleave', () => {
            gsap.to(cursor, { scale: 1, duration: 0.3 });
            gsap.to(follower, { scale: 1, background: 'transparent', borderColor: 'rgba(192, 192, 192, 0.5)', duration: 0.3 });
        });
    });
}

function initTypingEffect() {
    const el = document.querySelector('.type-effect');
    if (!el) return;

    const words = ["Creative Developer.", "3D Enthusiast.", "UI/UX Designer."];
    let i = 0;
    let timer;

    // Wait for loader
    setTimeout(() => {
        typing(words[0]);
    }, 2500);

    function typing(text) {
        let charIndex = 0;
        el.textContent = '';

        const typeInterval = setInterval(() => {
            el.textContent += text.charAt(charIndex);
            charIndex++;

            if (charIndex === text.length) {
                clearInterval(typeInterval);
                setTimeout(() => deleting(text), 2000);
            }
        }, 100);
    }

    function deleting(text) {
        let charIndex = text.length;

        const deleteInterval = setInterval(() => {
            el.textContent = text.substring(0, charIndex - 1);
            charIndex--;

            if (charIndex === 0) {
                clearInterval(deleteInterval);
                i = (i + 1) % words.length;
                setTimeout(() => typing(words[i]), 500);
            }
        }, 50);
    }
}

function initMagneticButtons() {
    const magneticBtns = document.querySelectorAll('.magnetic-btn');

    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', function (e) {
            const position = btn.getBoundingClientRect();
            const x = e.pageX - position.left - position.width / 2;
            const y = e.pageY - position.top - position.height / 2;

            gsap.to(btn, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.5,
                ease: "power2.out"
            });

            const text = btn.querySelector('span');
            if (text) {
                gsap.to(text, {
                    x: x * 0.1,
                    y: y * 0.1,
                    duration: 0.5,
                    ease: "power2.out"
                });
            }
        });

        btn.addEventListener('mouseleave', function () {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: "power2.out"
            });

            const text = btn.querySelector('span');
            if (text) {
                gsap.to(text, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: "power2.out"
                });
            }
        });
    });
}

function initMenu() {
    const burgerBtn = document.querySelector('.burger-btn');
    const menu = document.querySelector('.fullscreen-menu');
    const menuItems = document.querySelectorAll('.menu-item');
    let isMenuOpen = false;

    if (!burgerBtn || !menu) return;

    // Set initial state
    gsap.set(menu, { clipPath: "circle(0% at calc(100% - 70px) 60px)" });
    gsap.set(menuItems, { y: 50, opacity: 0 });

    burgerBtn.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        burgerBtn.classList.toggle('active');

        if (isMenuOpen) {
            menu.style.visibility = 'visible';
            menu.style.opacity = '1';

            gsap.to(menu, {
                clipPath: "circle(150% at calc(100% - 70px) 60px)",
                duration: 1.2,
                ease: "power4.inOut"
            });

            gsap.to(menuItems, {
                y: 0,
                opacity: 1,
                duration: 1,
                stagger: 0.15,
                ease: "power4.out",
                delay: 0.4
            });
        } else {
            gsap.to(menuItems, {
                y: 50,
                opacity: 0,
                duration: 0.5,
                stagger: -0.1,
                ease: "power2.in"
            });

            gsap.to(menu, {
                clipPath: "circle(0% at calc(100% - 70px) 60px)",
                duration: 1,
                ease: "power4.inOut",
                delay: 0.2,
                onComplete: () => {
                    menu.style.visibility = 'hidden';
                }
            });
        }
    });
}
