// Cadeira de barbeiro 3D girando (seção Planos)
import * as T from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

export function iniciarCadeira(stage) {
  const canvas = stage.querySelector('canvas');
  let r;
  try { r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { stage.classList.add('off'); return; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = T.SRGBColorSpace;
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;

  const scene = new T.Scene();
  const pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(r), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const cam = new T.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.1, 4.9);
  cam.lookAt(0, 0.7, 0);

  // Luzes: chave quente, contra-luz dourada e preenchimento frio
  const key = new T.DirectionalLight(0xffe2b8, 2.4); key.position.set(2, 3.2, 2.5); scene.add(key);
  const rim = new T.DirectionalLight(0xd6a756, 3.2); rim.position.set(-2.5, 1.8, -2.4); scene.add(rim);
  const fill = new T.DirectionalLight(0x9fb4d8, 0.5); fill.position.set(-3, 1, 2); scene.add(fill);
  scene.add(new T.AmbientLight(0xffffff, 0.12));

  // Materiais
  const couro = new T.MeshPhysicalMaterial({ color: 0x0e0b09, roughness: 0.38, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: 0x4a3828 });
  const couroEsc = new T.MeshPhysicalMaterial({ color: 0x0b0908, roughness: 0.6, clearcoat: 0.2 });
  const cromo = new T.MeshStandardMaterial({ color: 0xc9c9c9, metalness: 1, roughness: 0.2 });
  const cromoEsc = new T.MeshStandardMaterial({ color: 0x2a2724, metalness: 0.9, roughness: 0.32 });
  const ouro = new T.MeshStandardMaterial({ color: 0xd2a45a, metalness: 1, roughness: 0.22 });

  const chair = new T.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = chair) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const rbox = (w, h, d, rad = 0.04) => new RoundedBoxGeometry(w, h, d, 5, rad);

  // Base redonda e coluna hidráulica
  add(new T.CylinderGeometry(0.36, 0.4, 0.05, 64), cromoEsc, 0, 0.025, 0);
  add(new T.TorusGeometry(0.38, 0.012, 12, 80), ouro, 0, 0.05, 0).rotation.x = Math.PI / 2;
  add(new T.CylinderGeometry(0.16, 0.3, 0.07, 64), cromo, 0, 0.085, 0);
  add(new T.CylinderGeometry(0.085, 0.1, 0.12, 40), cromoEsc, 0, 0.18, 0);
  add(new T.CylinderGeometry(0.06, 0.06, 0.2, 40), cromo, 0, 0.33, 0);
  add(new T.CylinderGeometry(0.12, 0.09, 0.05, 40), cromo, 0, 0.445, 0);

  // Estrutura sob o assento + alavanca
  add(rbox(0.5, 0.05, 0.48, 0.02), cromo, 0, 0.485, 0);
  const lev = add(new T.CylinderGeometry(0.012, 0.012, 0.22, 16), cromo, 0.28, 0.43, 0.08); lev.rotation.z = 1.1;
  add(new T.SphereGeometry(0.03, 20, 16), couroEsc, 0.375, 0.38, 0.08);

  // Assento
  const seat = add(rbox(0.6, 0.15, 0.56, 0.06), couro, 0, 0.585, 0.02);
  add(rbox(0.54, 0.035, 0.5, 0.015), couroEsc, 0, 0.5, 0.02);
  // costura frontal do assento
  add(new T.BoxGeometry(0.5, 0.006, 0.004), ouro, 0, 0.6, 0.302);

  // Encosto inclinado com capitonê
  const back = new T.Group(); back.position.set(0, 0.66, -0.26); back.rotation.x = -0.2; chair.add(back);
  add(rbox(0.56, 0.72, 0.13, 0.06), couro, 0, 0.36, 0, back);
  add(rbox(0.6, 0.76, 0.05, 0.02), couroEsc, 0, 0.36, -0.07, back);
  const btn = new T.SphereGeometry(0.014, 12, 10);
  const vinco = new T.BoxGeometry(0.005, 0.6, 0.006);
  for (let i = 0; i < 3; i++) add(vinco, couroEsc, -0.14 + i * 0.14, 0.36, 0.066, back);
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
    const x = -0.21 + col * 0.14, y = 0.16 + row * 0.2 + (col % 2 ? 0.1 : 0);
    if (y < 0.7) add(btn, couroEsc, x, y, 0.064, back);
  }
  // Apoio de cabeça
  add(new T.CylinderGeometry(0.014, 0.014, 0.18, 16), cromo, -0.08, 0.78, -0.02, back);
  add(new T.CylinderGeometry(0.014, 0.014, 0.18, 16), cromo, 0.08, 0.78, -0.02, back);
  add(rbox(0.32, 0.14, 0.11, 0.05), couro, 0, 0.88, 0.0, back);

  // Braços: suporte cromado curvo + almofada de couro
  for (const s of [-1, 1]) {
    const x = s * 0.35;
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(x, 0.5, -0.2), new T.Vector3(x + s * 0.02, 0.62, -0.18),
      new T.Vector3(x + s * 0.03, 0.74, -0.05), new T.Vector3(x + s * 0.03, 0.78, 0.12),
      new T.Vector3(x + s * 0.02, 0.7, 0.26), new T.Vector3(x, 0.52, 0.24)
    ]);
    add(new T.TubeGeometry(curve, 60, 0.018, 12), cromo);
    add(rbox(0.1, 0.06, 0.46, 0.028), couro, x + s * 0.03, 0.83, 0.03);
    add(new T.SphereGeometry(0.024, 16, 12), ouro, x + s * 0.03, 0.83, 0.27);
  }

  // Descanso de pés
  const fr = new T.CatmullRomCurve3([new T.Vector3(-0.2, 0.5, 0.28), new T.Vector3(-0.21, 0.32, 0.42), new T.Vector3(-0.2, 0.2, 0.5)]);
  const fr2 = new T.CatmullRomCurve3([new T.Vector3(0.2, 0.5, 0.28), new T.Vector3(0.21, 0.32, 0.42), new T.Vector3(0.2, 0.2, 0.5)]);
  add(new T.TubeGeometry(fr, 30, 0.016, 10), cromo); add(new T.TubeGeometry(fr2, 30, 0.016, 10), cromo);
  const foot = add(rbox(0.5, 0.03, 0.16, 0.012), cromo, 0, 0.19, 0.53);
  for (let i = 0; i < 5; i++) add(new T.BoxGeometry(0.44, 0.006, 0.01), cromoEsc, 0, 0.207, 0.47 + i * 0.03);

  chair.scale.setScalar(1.05);
  scene.add(chair);

  // Sombra de contato no chão
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const g = sc.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; scene.add(shadow);

  // Anel dourado luminoso atrás da cadeira
  const ring = new T.Mesh(new T.TorusGeometry(0.92, 0.008, 12, 160), new T.MeshBasicMaterial({ color: 0xe9bf74 }));
  ring.position.set(0, 0.72, -0.9); scene.add(ring);
  const hc = document.createElement('canvas'); hc.width = hc.height = 256;
  const h = hc.getContext('2d'); const hg = h.createRadialGradient(128, 128, 70, 128, 128, 128);
  hg.addColorStop(0, 'rgba(214,167,86,0)'); hg.addColorStop(0.8, 'rgba(214,160,70,.42)'); hg.addColorStop(0.87, 'rgba(214,160,70,.1)'); hg.addColorStop(1, 'rgba(214,167,86,0)');
  h.fillStyle = hg; h.fillRect(0, 0, 256, 256);
  const halo = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(hc), transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  halo.position.copy(ring.position); scene.add(halo);

  // Interação: arrastar para girar
  let ang = 0.6, vel = 0.0045, drag = false, lx = 0, idle = 0;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  canvas.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; ang += dx * 0.012; vel = dx * 0.0006; });
  const solta = () => { drag = false; idle = 0; stage.classList.remove('drag'); };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);

  const resize = () => { const w = stage.clientWidth, hh = stage.clientHeight; r.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(stage); resize();

  let vis = true, run = false, t0 = performance.now();
  const start = () => { if (run) return; run = true; t0 = performance.now(); requestAnimationFrame(loop); };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) start(); }).observe(stage);
  function loop(now = performance.now()) {
    if (!vis) { run = false; return; }
    const dt = Math.min(now - t0, 50); t0 = now;
    if (!drag && !reduz) { vel += (0.0045 - vel) * 0.02; ang += vel * dt / 16; }
    chair.rotation.y = ang;
    halo.material.opacity = reduz ? 0.6 : 0.6 + Math.sin(now / 900) * 0.15;
    r.render(scene, cam);
    requestAnimationFrame(loop);
  }
  stage.classList.add('on');
  start();
}
