// Cadeira de barbeiro 3D realista girando (seção Planos)
import * as T from './three.module.min.js';

// ---------- textura procedural de couro (grão celular) ----------
function texCouro() {
  const s = 256, cs = 16, n = s / cs, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), img = g.createImageData(s, s), d = img.data, grid = {};
  for (let i = 0; i < 700; i++) { const p = [Math.random() * s, Math.random() * s]; const k = (p[0] / cs | 0) + ',' + (p[1] / cs | 0); (grid[k] = grid[k] || []).push(p); }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    let m1 = 1e9, m2 = 1e9; const gx = x / cs | 0, gy = y / cs | 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const L = grid[((gx + i + n) % n) + ',' + ((gy + j + n) % n)]; if (!L) continue;
      for (const p of L) { let dx = Math.abs(p[0] - x); dx = Math.min(dx, s - dx); let dy = Math.abs(p[1] - y); dy = Math.min(dy, s - dy); const dd = dx * dx + dy * dy; if (dd < m1) { m2 = m1; m1 = dd; } else if (dd < m2) m2 = dd; }
    }
    const v = Math.min(255, (Math.sqrt(m2) - Math.sqrt(m1)) * 40 + Math.random() * 30);
    const o = (y * s + x) * 4; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 4); return t;
}

// ---------- almofada: superelipsoide com estofado e capitonê na face +Z ----------
function almofada(w, h, d, { e = 0.22, tufos = [], fundo = 0.02, sig = 0.05, abaulado = 0 } = {}) {
  const g = new T.SphereGeometry(1, 128, 96), p = g.attributes.position;
  const f = (v, m) => Math.sign(v) * Math.pow(Math.abs(v), m);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const X = f(x, e) * w / 2, Y = f(y, e) * h / 2; let Z = f(z, e) * d / 2;
    const peso = Math.max(0, z) ** 1.5;
    if (peso > 0) {
      let dip = 0;
      for (const [bx, by] of tufos) dip += Math.exp(-((X - bx) ** 2 + (Y - by) ** 2) / (sig * sig));
      const bul = abaulado * Math.max(0, 1 - (2 * X / w) ** 4) * Math.max(0, 1 - (2 * Y / h) ** 4);
      Z += peso * (bul - Math.min(dip, 1.2) * fundo);
    }
    p.setXYZ(i, X, Y, Z);
  }
  g.computeVertexNormals();
  return g;
}

function cena(stage) {
  const canvas = stage.querySelector('canvas');
  let r;
  try { r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { stage.classList.add('off'); return; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = T.SRGBColorSpace;
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.4;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();

  // Ambiente de reflexo: sala escura com painéis de luz quente (barbearia)
  const env = new T.Scene();
  env.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: 0x0b0908, side: T.BackSide })));
  const painel = (w, h, cor, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: cor, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0.8, 0); env.add(m); };
  painel(8, 3, 0xffffff, 2, 7, 3);
  painel(5, 2.5, 0xf2ece4, 0, 2.5, 8);    // rebatedor frontal (cromo claro)
  painel(3, 3, 0xdad6d0, -6, 4, 4);     // softbox superior
  painel(2.4, 5, 0xffc68a, -7, 2, -2);    // prateleiras iluminadas
  painel(2.4, 5, 0xffbb77, 7, 2, -4);
  painel(10, 0.6, 0xffc27a, 0, 3, -8);    // fita de LED ao fundo
  painel(3, 1.4, 0x8fa6c8, -4, 1, 6);     // janela fria
  painel(14, 6, 0x15110d, 0, -3, 0);      // reflexo do piso
  scene.environment = new T.PMREMGenerator(r).fromScene(env, 0.02).texture;
  scene.environmentIntensity = 1.0;

  const cam = new T.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 1.0, 5.0);
  cam.lookAt(0, 0.72, 0);

  // Luzes
  const key = new T.SpotLight(0xfff6ec, 40, 12, 0.6, 0.65, 1.6);
  key.position.set(1.8, 3.6, 2.4); key.target.position.set(0, 0.6, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  scene.add(key, key.target);
  const rimA = new T.DirectionalLight(0xffb45e, 2.0); rimA.position.set(-2.6, 1.6, -2.6); scene.add(rimA);
  const rimB = new T.DirectionalLight(0xffc98a, 1.6); rimB.position.set(2.8, 1.2, -2.2); scene.add(rimB);
  const fill = new T.DirectionalLight(0xa9b9d6, 0.35); fill.position.set(-3, 1.2, 3); scene.add(fill);
  scene.add(new T.HemisphereLight(0x3a2f24, 0x080605, 0.35));

  // Materiais
  const grao = texCouro();
  const couro = new T.MeshPhysicalMaterial({ color: 0x0b0a09, roughness: 0.55, roughnessMap: grao, bumpMap: grao, bumpScale: 0.25, clearcoat: 0.3, clearcoatRoughness: 0.45, envMapIntensity: 0.55, sheen: 0.25, sheenColor: 0x6b6660, sheenRoughness: 0.6, specularIntensity: 0.45 });
  const borracha = new T.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.75 });
  const cromo = new T.MeshStandardMaterial({ color: 0xdedede, metalness: 1, roughness: 0.08 });
  const cromoEsc = new T.MeshStandardMaterial({ color: 0x8d8a86, metalness: 1, roughness: 0.28 });
  const botao = new T.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.3, clearcoat: 1 });

  const chair = new T.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = chair) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // Base: disco cromado abaulado com borda de borracha
  const perfil = [[0, 0.075], [0.12, 0.072], [0.22, 0.06], [0.3, 0.042], [0.36, 0.028], [0.385, 0.018], [0.39, 0.008], [0.385, 0]].map(([x, y]) => new T.Vector2(x, y));
  add(new T.LatheGeometry(perfil, 96), cromo);
  add(new T.TorusGeometry(0.385, 0.012, 16, 96), borracha, 0, 0.012, 0).rotation.x = Math.PI / 2;
  // Coluna hidráulica: fole de borracha + tubo cromado
  const fole = []; for (let i = 0; i <= 24; i++) fole.push(new T.Vector2(0.095 + (i % 2 ? 0.012 : 0), 0.07 + i * 0.012));
  add(new T.LatheGeometry(fole, 64), borracha);
  add(new T.CylinderGeometry(0.07, 0.075, 0.03, 48), cromo, 0, 0.375, 0);
  add(new T.CylinderGeometry(0.055, 0.055, 0.08, 48), cromo, 0, 0.42, 0);
  // Mecanismo sob o assento
  add(new T.CylinderGeometry(0.16, 0.12, 0.05, 48), cromo, 0, 0.47, 0);
  add(new T.BoxGeometry(0.54, 0.06, 0.5), cromoEsc, 0, 0.5, 0.01);
  // Pedal hidráulico
  const ped = add(new T.CylinderGeometry(0.01, 0.01, 0.26, 16), cromo, 0.22, 0.3, 0.12); ped.rotation.z = 1.25; ped.rotation.y = -0.4;
  add(new T.BoxGeometry(0.08, 0.012, 0.05), borracha, 0.33, 0.26, 0.17);

  // Assento: almofada grossa (face estofada para cima) + rolo frontal
  add(almofada(0.62, 0.6, 0.17, { e: 0.2, abaulado: 0.025 }), couro, 0, 0.615, 0.0).rotation.x = -Math.PI / 2;
  add(almofada(0.17, 0.17, 0.64, { e: 0.6 }), couro, 0, 0.6, 0.29).rotation.y = Math.PI / 2;

  // Encosto: alto, reclinado, capitonê em losango
  const back = new T.Group(); back.position.set(0, 0.68, -0.27); back.rotation.x = -0.24; chair.add(back);
  const W = 0.58, H = 0.78, tufos = [];
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
    const x = -0.21 + col * 0.14 + (row % 2 ? 0.07 : 0), y = -0.3 + row * 0.15;
    if (Math.abs(x) < 0.25) tufos.push([x, y]);
  }
  add(almofada(W, H, 0.15, { e: 0.18, tufos, fundo: 0.04, sig: 0.05, abaulado: 0.035 }), couro, 0, H / 2, 0, back);
  tufos.forEach(([x, y]) => add(new T.SphereGeometry(0.011, 12, 10), botao, x, H / 2 + y, 0.079, back));
  add(new T.BoxGeometry(W - 0.04, H - 0.04, 0.03), cromoEsc, 0, H / 2, -0.085, back);
  // Apoio de cabeça em haste cromada
  add(new T.CylinderGeometry(0.016, 0.016, 0.22, 20), cromo, 0, H + 0.06, -0.03, back);
  add(almofada(0.34, 0.15, 0.12, { e: 0.25, abaulado: 0.015 }), couro, 0, H + 0.16, 0, back);

  // Braços: estrutura cromada em laço + almofada de couro
  for (const s of [-1, 1]) {
    const x = s * 0.37;
    const curva = new T.CatmullRomCurve3([
      new T.Vector3(x - s * 0.02, 0.52, -0.22), new T.Vector3(x, 0.66, -0.2), new T.Vector3(x + s * 0.01, 0.79, -0.08),
      new T.Vector3(x + s * 0.01, 0.8, 0.14), new T.Vector3(x + s * 0.005, 0.7, 0.27), new T.Vector3(x - s * 0.02, 0.54, 0.25)
    ]);
    add(new T.TubeGeometry(curva, 120, 0.02, 20), cromo);
    add(almofada(0.11, 0.07, 0.5, { e: 0.3 }), couro, x + s * 0.01, 0.845, 0.03);
  }

  // Descanso de pés: duas barras e chapa cromada com frisos
  for (const s of [-1, 1]) {
    const c = new T.CatmullRomCurve3([new T.Vector3(s * 0.2, 0.52, 0.27), new T.Vector3(s * 0.21, 0.36, 0.42), new T.Vector3(s * 0.2, 0.2, 0.55)]);
    add(new T.TubeGeometry(c, 40, 0.017, 14), cromo);
  }
  add(new T.BoxGeometry(0.5, 0.025, 0.2), cromo, 0, 0.19, 0.58).rotation.x = 0.12;
  for (let i = 0; i < 6; i++) add(new T.CylinderGeometry(0.005, 0.005, 0.46, 8), borracha, 0, 0.207 - i * 0.0024, 0.505 + i * 0.03).rotation.z = Math.PI / 2;

  chair.scale.setScalar(1.08);
  scene.add(chair);

  // Piso: sombra suave projetada + sombra de contato
  const piso = new T.Mesh(new T.CircleGeometry(3, 64), new T.ShadowMaterial({ opacity: 0.55 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const g = sc.getContext('2d'); const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.5, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const sombra = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.003; scene.add(sombra);

  // Interação: arrastar para girar
  let ang = 0.7, vel = 0.004, drag = false, lx = 0;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  canvas.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; ang += dx * 0.012; vel = dx * 0.0006; });
  const solta = () => { drag = false; stage.classList.remove('drag'); };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);

  const resize = () => { const w = stage.clientWidth, hh = stage.clientHeight; r.setSize(w, hh, false); cam.aspect = w / hh; cam.fov = w / hh < 0.9 ? 33 : 26.5; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(stage); resize();

  let vis = true, run = false, t0 = performance.now();
  const start = () => { if (run) return; run = true; t0 = performance.now(); requestAnimationFrame(loop); };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) start(); }).observe(stage);
  function loop(now = performance.now()) {
    if (!vis) { run = false; return; }
    const dt = Math.min(now - t0, 50); t0 = now;
    if (!drag && !reduz) { vel += (0.004 - vel) * 0.02; ang += vel * dt / 16; }
    chair.rotation.y = ang;
    r.render(scene, cam);
    requestAnimationFrame(loop);
  }
  stage.classList.add('on');
  start();
}

export function iniciarCadeira(stage) { cena(stage); }
