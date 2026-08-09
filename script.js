/* ============================================
   SGIS – Interactive JavaScript & Parallax Engine
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ── Navbar scroll effect ──
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
    });

    // ── Active nav link on scroll ──
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function setActiveLink() {
        const scrollY = window.scrollY + 120;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollY >= top && scrollY < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    window.addEventListener('scroll', setActiveLink);

    // ── Mobile hamburger menu ──
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('open');
    });

    // close menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('open');
        });
    });

    // close menu on click outside
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && navMenu.classList.contains('open')) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('open');
        }
    });

    // ── Scroll reveal animation ──
    const revealTargets = document.querySelectorAll(
        '.service-card, .why-card, .testimonial-card, .about-grid, .contact-grid, .section-header'
    );

    revealTargets.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealTargets.forEach(el => observer.observe(el));

    // ── Counter animation for stats ──
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    let statAnimated = false;

    function animateCounters() {
        if (statAnimated) return;
        const statsSection = document.querySelector('.about-stats');
        if (!statsSection) return;

        const rect = statsSection.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            statAnimated = true;
            statNumbers.forEach(el => {
                const target = +el.dataset.target;
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;

                const timer = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    el.textContent = Math.floor(current).toLocaleString();
                }, 16);
            });
        }
    }

    window.addEventListener('scroll', animateCounters);
    animateCounters(); // in case already in viewport

    // ── Smooth scroll for all anchor links ──
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ============================================================
    // ── SCROLL-DRIVEN PARALLAX ENGINE ──
    // ============================================================
    const parallaxElements = document.querySelectorAll('[data-parallax-speed]');
    let latestScrollY = window.scrollY;
    let ticking = false;

    function updateParallax() {
        const scrolled = latestScrollY;
        const viewportHeight = window.innerHeight;

        parallaxElements.forEach(el => {
            const speed = parseFloat(el.dataset.parallaxSpeed) || 0;
            const parent = el.closest('section') || el.parentElement;

            if (parent) {
                const rect = parent.getBoundingClientRect();
                // Check if element's parent container is inside or close to viewport
                if (rect.top < viewportHeight && rect.bottom > 0) {
                    const relativeScroll = scrolled - (parent.offsetTop - viewportHeight / 2);
                    const translateY = Math.round(relativeScroll * speed);

                    // Combine mouse parallax offset if present
                    const mouseX = parseFloat(el.dataset.mouseX) || 0;
                    const mouseY = parseFloat(el.dataset.mouseY) || 0;

                    el.style.transform = `translate3d(${mouseX}px, ${translateY + mouseY}px, 0px)`;
                }
            } else {
                const translateY = Math.round(scrolled * speed);
                el.style.transform = `translate3d(0px, ${translateY}px, 0px)`;
            }
        });

        ticking = false;
    }

    window.addEventListener('scroll', () => {
        latestScrollY = window.scrollY;
        if (!ticking) {
            window.requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }, { passive: true });

    // Initial calculation call
    updateParallax();

    // ============================================================
    // ── INTERACTIVE 3D MOUSE PARALLAX (HERO SECTION) ──
    // ============================================================
    const heroSection = document.querySelector('.hero');
    const mouseParallaxTargets = document.querySelectorAll('[data-mouse-parallax]');

    if (heroSection && mouseParallaxTargets.length > 0) {
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const mouseX = e.clientX - rect.left - centerX;
            const mouseY = e.clientY - rect.top - centerY;

            mouseParallaxTargets.forEach(el => {
                const factor = parseFloat(el.dataset.mouseParallax) || 0.04;
                const moveX = Math.round(mouseX * factor);
                const moveY = Math.round(mouseY * factor);

                el.dataset.mouseX = moveX;
                el.dataset.mouseY = moveY;

                // trigger transform recalculation
                if (!ticking) {
                    window.requestAnimationFrame(updateParallax);
                    ticking = true;
                }
            });
        });

        heroSection.addEventListener('mouseleave', () => {
            mouseParallaxTargets.forEach(el => {
                el.dataset.mouseX = 0;
                el.dataset.mouseY = 0;
            });
            if (!ticking) {
                window.requestAnimationFrame(updateParallax);
                ticking = true;
            }
        });
    }

    // ============================================================
    // ── 3D CARD HOVER TILT EFFECT ──
    // ============================================================
    const tiltCards = document.querySelectorAll('.tilt-card');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within card
            const y = e.clientY - rect.top;  // y position within card

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // calculate rotation values (-8deg to +8deg)
            const rotateX = Math.round(-((y - centerY) / centerY) * 8);
            const rotateY = Math.round(((x - centerX) / centerX) * 8);

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)';
        });
    });
});

