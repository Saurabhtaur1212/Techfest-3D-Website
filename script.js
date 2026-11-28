const progress = document.querySelector('.scroll-progress span');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
}, { passive: true });

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
menu.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

// Three.js particle field: a lightweight interactive 3D atmosphere.
const canvas = document.querySelector('#universe');
if (window.THREE) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 1000);
  camera.position.z = 38;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  const count = innerWidth < 700 ? 650 : 1450;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i*3] = (Math.random() - .5) * 95;
    positions[i*3+1] = (Math.random() - .5) * 58;
    positions[i*3+2] = (Math.random() - .5) * 55;
    const gold = Math.random() > .72;
    colors[i*3] = gold ? 1 : .35;
    colors[i*3+1] = gold ? .72 : .78;
    colors[i*3+2] = gold ? .32 : .92;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: .12, vertexColors: true, transparent: true, opacity: .85, sizeAttenuation: true });
  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(7, 2), new THREE.MeshBasicMaterial({ color: 0x63d9f4, wireframe: true, transparent: true, opacity: .13 }));
  core.position.set(13, 1, -8); scene.add(core);
  const goldRing = new THREE.Mesh(new THREE.TorusGeometry(10, .025, 8, 140), new THREE.MeshBasicMaterial({ color: 0xf5c45e, transparent: true, opacity: .35 }));
  goldRing.position.copy(core.position); goldRing.rotation.x = 1.1; goldRing.rotation.y = .4; scene.add(goldRing);
  let mx = 0, my = 0;
  window.addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    stars.rotation.y = t * .012 + mx * .08;
    stars.rotation.x = my * .035;
    core.rotation.x = t * .08; core.rotation.y = t * .12;
    goldRing.rotation.z = t * .08;
    camera.position.x += (mx * 2.2 - camera.position.x) * .018;
    camera.position.y += (-my * 1.4 - camera.position.y) * .018;
    renderer.render(scene, camera);
  }
  animate();
  window.addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
}

// GSAP scroll reveals and depth movement.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.section-kicker,.intro h2,.intro-text,.section-heading,.work-card,.arena-content>div,.visit-panel').forEach((el, i) => {
    gsap.from(el, { y: 45, opacity: 0, duration: .85, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.to('.arena-cube', { rotateZ: 405, ease: 'none', scrollTrigger: { trigger: '.arena', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.to('.arena-ring', { rotate: 360, ease: 'none', scrollTrigger: { trigger: '.arena', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.to('.hero-copy', { y: 100, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}
const counters = document.querySelectorAll('[data-count]');
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    const el = entry.target, target = Number(el.dataset.count), start = performance.now(), duration = 1200;
    function tick(now) { const p = Math.min((now-start)/duration, 1); el.textContent = Math.floor(target * (1 - Math.pow(1-p, 3))) + (target === 100 ? '+' : ''); if (p < 1) requestAnimationFrame(tick); }
    requestAnimationFrame(tick); observer.unobserve(el);
  }
}), { threshold: .6 });
counters.forEach(el => observer.observe(el));
