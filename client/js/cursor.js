export function initCustomCursor() {
if (window.matchMedia('(pointer: coarse)').matches) return;
const cursor = document.querySelector('.custom-cursor');
const follower = document.querySelector('.custom-cursor-follower');
if (!cursor || !follower) return;

let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2, followerX = mouseX, followerY = mouseY;
window.addEventListener('mousemove', (e) => {
mouseX = e.clientX; mouseY = e.clientY;
cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
});

function render() {
followerX += (mouseX - followerX) * 0.15;
followerY += (mouseY - followerY) * 0.15;
follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0) translate(-50%, -50%)`;
requestAnimationFrame(render);
}
render();

document.querySelectorAll('a, button, .service-item, .gallery-item, .select-card').forEach(el => {
el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});
}