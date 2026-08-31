export function initGallery() {
const lightbox = document.querySelector('.lightbox-modal');
const lightboxImg = lightbox?.querySelector('img');
const items = document.querySelectorAll('.gallery-item');
let currentIndex = 0;
const images = Array.from(items).map(item => item.querySelector('img').src);

function open(idx) {
currentIndex = idx;
if (lightboxImg) lightboxImg.src = images[currentIndex];
lightbox?.classList.add('active');
document.body.style.overflow = 'hidden';
}
function close() {
lightbox?.classList.remove('active');
document.body.style.overflow = '';
}

items.forEach((item, idx) => item.addEventListener('click', () => open(idx)));
document.querySelector('.lightbox-close')?.addEventListener('click', close);
document.querySelector('.lightbox-next')?.addEventListener('click', () => { currentIndex = (currentIndex + 1) % images.length; if (lightboxImg) lightboxImg.src = images[currentIndex]; });
document.querySelector('.lightbox-prev')?.addEventListener('click', () => { currentIndex = (currentIndex - 1 + images.length) % images.length; if (lightboxImg) lightboxImg.src = images[currentIndex]; });
}