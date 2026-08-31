export function initGSAPAnimations() {
gsap.registerPlugin(ScrollTrigger);

const counterEl = document.querySelector('.preloader-counter');
const barEl = document.querySelector('.preloader-bar');
const preloader = document.querySelector('.preloader');

let count = { val: 0 };
gsap.to(count, {
val: 100,
duration: 1.5,
ease: "power2.inOut",
onUpdate: () => {
const cur = Math.floor(count.val);
if (counterEl) counterEl.textContent = `${cur}%`;
if (barEl) barEl.style.width = `${cur}%`;
},
onComplete: () => {
const tl = gsap.timeline();
tl.to(preloader, { yPercent: -100, duration: 1, ease: "power4.inOut" })
.to('.hero-subtitle-top', { opacity: 1, y: 0, duration: 0.8 }, "-=0.3")
.to('.hero-title .char-reveal', { y: '0%', duration: 1, stagger: 0.04, ease: "power3.out" }, "-=0.6")
.to('.hero-desc', { opacity: 1, y: 0, duration: 0.8 }, "-=0.7")
.to('.hero-cta', { opacity: 1, y: 0, duration: 0.8 }, "-=0.7");
}
});

window.addEventListener('scroll', () => {
document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 80);
});

gsap.utils.toArray('.section-title').forEach(title => {
gsap.from(title, { scrollTrigger: { trigger: title, start: 'top 85%' }, y: 40, opacity: 0, duration: 1, ease: 'power3.out' });
});

gsap.to('.philosophy-large-text .word', {
scrollTrigger: { trigger: '.philosophy-section', start: 'top 70%', end: 'bottom 40%', scrub: 1 },
stagger: 0.1, color: '#f5f2eb', ease: 'none'
});
}