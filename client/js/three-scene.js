import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

export function initThreeHero() {
const container = document.getElementById('webgl-canvas-container');
if (!container) return;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.z = 4.8;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const light1 = new THREE.DirectionalLight(0xd4b886, 2.5);
light1.position.set(5, 5, 4);
scene.add(light1);
const light2 = new THREE.DirectionalLight(0x708090, 1.8);
light2.position.set(-5, -3, -2);
scene.add(light2);

const geometry = new THREE.TorusKnotGeometry(1.2, 0.38, 180, 48, 2, 3);
const material = new THREE.MeshPhysicalMaterial({
color: 0x18181c,
roughness: 0.12,
metalness: 0.95,
clearcoat: 1.0,
clearcoatRoughness: 0.08
});
const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

let mouseX = 0, mouseY = 0, targetRotX = 0, targetRotY = 0;
window.addEventListener('mousemove', (e) => {
mouseX = (e.clientX / window.innerWidth) * 2 - 1;
mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
targetRotY = mouseX * 0.6;
targetRotX = -mouseY * 0.6;
}, { passive: true });

window.addEventListener('resize', () => {
if (!container) return;
camera.aspect = container.clientWidth / container.clientHeight;
camera.updateProjectionMatrix();
renderer.setSize(container.clientWidth, container.clientHeight);
});

function animate() {
requestAnimationFrame(animate);
mesh.rotation.x += 0.003 + (targetRotX - (mesh.rotation.x % (Math.PI * 2))) * 0.03;
mesh.rotation.y += 0.005 + (targetRotY - (mesh.rotation.y % (Math.PI * 2))) * 0.03;
mesh.position.y = -window.scrollY * 0.0015;
renderer.render(scene, camera);
}
animate();
}