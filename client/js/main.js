import { initCustomCursor } from './cursor.js';
import { initThreeHero } from './three-scene.js';
import { initGSAPAnimations } from './animations.js';
import { initGallery } from './gallery.js';
import { initBookingSystem } from './booking.js';

document.addEventListener('DOMContentLoaded', () => {
initCustomCursor();
initThreeHero();
initGSAPAnimations();
initGallery();
initBookingSystem();

const preview = document.querySelector('.service-hover-preview');
const previewImg = preview ? preview.querySelector('img') : null;
if (preview && previewImg) {
document.querySelectorAll('.service-item').forEach(item => {
item.addEventListener('mouseenter', () => {
if (item.dataset.image) previewImg.src = item.dataset.image;
preview.classList.add('active');
});
item.addEventListener('mouseleave', () => preview.classList.remove('active'));
});
window.addEventListener('mousemove', (e) => {
if (!preview.classList.contains('active')) return;
preview.style.left = `${e.clientX}px`;
preview.style.top = `${e.clientY}px`;
});
}
});