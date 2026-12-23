// 3D viewer for the case concepts. Scene units are mm, Z up inside `root`.
{
const $ = id => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ content
const INFO = {
  ports_up: {
    title: 'Air Tower (ports up)', dims: '268 × 180 × 394 mm, 17.7 L without feet', height: 366, foot: 28, half: 134, lift: 130,
    air: [
      // CPU: floor intake, tower cooler, top exhaust. [points, share of the path where the air starts to warm up, where it is warm]
      ...[-22, 22].flatMap(d => [-24, 24].map(y => [[[d < 0 ? -215 : 215, y * 2, -14], [d * 3.6, y, -14], [3 + d, y, 10], [6 + d, y, 100], [31 + d, 14 + y, 190], [31 + d, 14 + y, 270], [61 + d * 1.3, y * 1.3, 320], [61 + d * 1.5, y * 1.5, 470]], .5, .75])),
      [[[3, -200, -14], [3, -70, -14], [3, -20, 10], [6, -10, 100], [31, 0, 190], [31, 5, 270], [61, 0, 320], [61, 0, 470]], .5, .75],
      // GPU: two fans push through the fins to the front and rear, the lowest one blows through into the channel
      ...[256, 158].flatMap(z => [-1, 1].map(s => [[[-235, s * 26, z], [-140, s * 26, z], [-112, s * 30, z], [-95, s * 60, z], [-92, s * 95, z], [-92, s * 200, z + 14]], .4, .6])),
      ...[-1, 1].map(s => [[[-235, s * 22, 60], [-140, s * 22, 60], [-100, s * 18, 62], [-76, s * 16, 64], [-66, s * 40, 66], [-66, s * 95, 70], [-66, s * 200, 84]], .4, .58]),
      ...[45, 95].map(z => [[[240, 24, z], [140, 24, z], [105, 30, z - 8], [98, 60, z - 14], [98, 100, z - 14], [98, 210, z - 14]], .45, .7]),
    ],
  },
  tower_down: {      // the card plugs straight into the board, no riser
    title: 'Air Tower (ports down)', dims: '225 × 180 × 387 mm, 14.0 L without feet', height: 345, foot: 42, half: 113, lift: 90, skirt: true,
    air: [
      // CPU: in through the skirt and the floor fan, up the cooler, past the power supply, out the top fan
      ...[-1, 1].flatMap(s => [-20, 20].map(d => [[[s * 210, 24 + d * 1.6, -20], [s * 118, 24 + d * 1.6, -20], [35 + d * 1.5, 24 + d, -16], [35 + d, 24 + s * 18, 14], [35 + d, s * 22, 90], [33 + d, s * 24, 152], [2 + d, s * 26, 200], [d * 1.2, s * 30, 290], [d * 1.7, s * 34, 345], [d * 1.7, s * 34, 460]], .5, .7])),
      // GPU: two fans push through the fins to the front and rear, the top one blows through the backplate toward the exhaust fan
      ...[60, 158].flatMap(z => [-1, 1].map(s => [[[-215, s * 26, z], [-117, s * 26, z], [-88, s * 30, z], [-76, s * 60, z], [-74, s * 95, z], [-74, s * 200, z + 14]], .4, .6])),
      ...[-22, 22].map(y => [[[-215, y, 256], [-117, y, 256], [-76, y, 256], [-44, y, 262], [-32, y, 292], [-30, y, 345], [-30, y, 460]], .36, .55]),
      ...[215, 262].map(z => [[[220, 36, z], [120, 36, z], [84, 42, z - 6], [77, 66, z - 8], [77, 100, z - 8], [77, 210, z - 8]], .45, .7]),
    ],
  },
  slim_tower: {
    title: 'Slim AIO', dims: '151 × 182 × 445 mm, 10.9 L without the base', height: 397, foot: 48, half: 76, lift: 140,
    air: [
      ...[-45, 0, 40].flatMap(y => [40, 128].map(z => [[[190, y, z], [82, y, z], [60, y * .8 - 8, z + 8], [54, -44, 176], [48, -46, 250], [28, -30, 318], [16, y * .5, 345], [3, y * .8, 395], [0, y, 500]], .5, .85])),
      ...[-1, 1].map(s => [[[s * 190, 20 * s, 325], [s * 80, 20 * s, 325], [11 + s * 34, 12 * s, 330], [11 + s * 34, 12 * s, 350], [3 + s * 34, 12 * s, 395], [s * 38, 14 * s, 500]], .5, .72]),
      ...[58, 156].flatMap(z => [-1, 1].map(s => [[[-180, s * 26 - 4, z], [-82, s * 26 - 4, z], [-52, s * 30, z], [-36, s * 60, z], [-34, s * 96, z], [-34, s * 200, z + 14]], .4, .6])),
      ...[-18, 14].map(y => [[[-180, y, 254], [-82, y, 254], [-40, y, 252], [-13, y, 250], [-1, y + 20, 252], [-1, 96, 256], [-1, 200, 268]], .4, .58]),
      ...[220, 262].map(z => [[[190, 38, z], [82, 38, z], [46, 42, z], [40, 66, z], [40, 100, z], [40, 210, z]], .45, .7]),
    ],
  },
  slim_air: {        // ports face down: the top is fixed, and the case lifts out of a skirt that stays on the desk
    title: 'Slim Air', dims: '162 × 182 × 358 mm, 9.3 L without feet', height: 316, foot: 42, half: 81, lift: 90, skirt: true,
    air: [
      // CPU: side intake, through the fins to the board, then out the rear
      ...[50, 87, 124].flatMap(z => [-46, 6].map(y => [[[200, y, z], [88, y, z], [58, y, z], [30, y + 8, z], [24, y + 40, z], [28, 76, z], [30, 98, z], [30, 210, z + 12]], .32, .55])),
      // GPU: the lower fan pushes through the fins, the upper one blows through the backplate and the warm air rises to the cover
      ...[-1, 1].map(s => [[[-190, s * 26 - 9, 71], [-86, s * 26 - 9, 71], [-58, s * 30 - 9, 71], [-42, s * 62, 71], [-40, s * 96, 71], [-40, s * 200, 85]], .4, .6]),
      ...[-1, 1].map(s => [[[-190, s * 22 - 9, 188], [-86, s * 22 - 9, 188], [-46, s * 20 - 9, 190], [-14, s * 20 - 9, 200], [-3, s * 46, 212], [-3, s * 96, 220], [-3, s * 200, 236]], .4, .58]),
      ...[-30, 20].map(y => [[[-190, y, 200], [-86, y, 200], [-46, y, 202], [-14, y, 212], [-3, y, 250], [8, y, 292], [40, y, 308.5], [57, y, 309], [57, y, 325], [57, y, 430]], .3, .48]),
      ...[200, 236].map(z => [[[200, 38, z], [88, 38, z], [52, 42, z], [46, 66, z], [46, 100, z], [46, 210, z]], .45, .7]),
    ],
  },
};
const HASH = { ports_up: '#ports-up', tower_down: '#tower-down', slim_tower: '#slim-tower', slim_air: '#slim-air' };
const fromHash = () => Object.keys(HASH).find(k => HASH[k] === location.hash) || 'tower_down';
const ABOUT = {
  MiniITX_170x170: ['Mini-ITX motherboard', 'Generic AM5 board. Exact port positions depend on the model.'],
  'GPU_2.5slot_304x137x50': ['Graphics card, 2.5 slots', '304 × 137 × 50 mm. The fan farthest from the ports blows through the backplate into its own channel.'],
  'GPU_2.5slot_249x126x50': ['Graphics card, 2.5 slots, two fans', '249 × 126 × 50 mm, the size of an ASUS Dual RTX 5070. The fan farthest from the ports blows through the backplate.'],
  'Cooler_LP70_128x146x70': ['Noctua NH-L12S', '70 mm tall with the fan under the fins. Takes cool air straight from the side wall.'],
  'PSU_Loki_125x125x63.5': ['ROG Loki SFX-L', 'Draws air from the side wall and exhausts to the rear.'],
  'PSU_SFX_125x100x63.5': ['Corsair SF750', 'Draws air from the side wall and exhausts to the rear.'],
  'Cooler_NH-D12L_113x125x145': ['Noctua NH-D12L', 'Two towers in line with the vertical airflow.'],
  Fan_140x25: ['140 mm exhaust fan', 'Pulls warm air from the CPU cooler out through the top.'],
  Fan_120x25: ['120 mm intake fan', 'Takes cool air from under the case through a dust filter.'],
  AIO_Pump_72x72x40: ['Liquid cooler pump', 'Hoses leave toward the front to clear the memory.'],
  'AIO_120_rad+fan_157x120x52': ['120 mm radiator and fan', 'Exhausts up. Slots right below bring it fresh air.'],
};
const S = { build: 'tower_down', walls: 'solid', tone: 'light', cover: false, air: false, cables: false, power: false, desk: false };
S.build = fromHash();

// ------------------------------------------------------------------ scene
const canvas = $('view');
const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
gl.setPixelRatio(Math.min(devicePixelRatio, 2));
gl.outputEncoding = THREE.sRGBEncoding;
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFSoftShadowMap;
gl.shadowMap.autoUpdate = false;              // redrawn only when something that casts a shadow moves
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 20, 14000);
const root = new THREE.Group();
root.rotation.x = -Math.PI / 2;
scene.add(root);
{
  // studio: a soft room with large light panels, used for reflections and fill
  const room = new THREE.Scene();
  const panel = (w, h, p, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.34, .34, .34), side: THREE.BackSide })));
  panel(9, 9, [0, 12, 0], 3.2); panel(6, 12, [-12, 4, 6], 1.2); panel(5, 12, [12, 5, 5], 2.4); panel(10, 5, [0, 6, -13], 1.8);
  const gen = new THREE.PMREMGenerator(gl);
  scene.environment = gen.fromScene(room, .03).texture;
}
const sun = new THREE.DirectionalLight(0xffffff, .85);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5;
sun.shadow.bias = -.0006; sun.shadow.normalBias = .8;
Object.assign(sun.shadow.camera, { left: -420, right: 420, top: 520, bottom: -420, near: 100, far: 2200 });
sun.position.set(-420, 950, 620);
scene.add(sun);
const ground = new THREE.Mesh(new THREE.CircleGeometry(2200, 48), new THREE.ShadowMaterial({ opacity: .2 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
let fly = null;                               // camera move in progress
const ctl = new THREE.OrbitControls(cam, canvas);
ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.minDistance = 260; ctl.maxDistance = 7000; ctl.zoomSpeed = .8;
// Wheel and trackpad zoom. OrbitControls takes a fixed step per event, which jerks on a trackpad, so follow the real delta and ease to it.
let zoomTo = 0;
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  e.stopImmediatePropagation();
  fly = null;
  const px = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1);
  const k = Math.exp(THREE.MathUtils.clamp(px, -120, 120) * (e.ctrlKey ? .01 : .0018));     // ctrlKey marks a trackpad pinch
  zoomTo = THREE.MathUtils.clamp((zoomTo || cam.position.distanceTo(ctl.target)) * k, ctl.minDistance, ctl.maxDistance);
}, { capture: true, passive: false });

// ------------------------------------------------------------------ materials
const mats = {};
const mat = (name, glass, inner) => {        // inner parts get their own copy, so that closed walls can shade them
  const key = name + (glass ? '/glass' : inner ? '/inner' : '');
  if (mats[key]) return mats[key];
  const [r, g, b, metal, rough] = MODEL.mats[name];
  const m = new THREE.MeshStandardMaterial({ metalness: metal, roughness: rough, side: THREE.DoubleSide, envMapIntensity: .8 });
  m.color.setRGB(r, g, b);
  if (glass) Object.assign(m, { transparent: true, opacity: .13, depthWrite: false });
  if (name === 'panel') Object.assign(m, { transparent: true, opacity: .22, depthWrite: false });
  return mats[key] = m;
};
const paint = () => ['body', 'body/glass'].forEach(k => mats[k] && (S.tone === 'dark' ? mats[k].color.setRGB(.035, .036, .039) : mats[k].color.setRGB(...MODEL.mats.body.slice(0, 3))));

// ------------------------------------------------------------------ geometry
let bytes;
const geos = {};
function groups(key) {
  if (geos[key]) return geos[key];
  const d = MODEL.meshes[key];
  return geos[key] = d.groups.map(([name, rotor, off, nv, ni]) => {
    const idx = new Uint32Array(bytes.buffer, off, ni), p = new Int16Array(bytes.buffer, off + ni * 4, nv * 3);
    const n = new Int8Array(bytes.buffer, off + ni * 4 + nv * 6, nv * 3), pos = new Float32Array(nv * 3);
    const pivot = rotor ? d.rotors[rotor - 1][0] : [0, 0, 0];
    for (let i = 0; i < pos.length; i++) pos[i] = p[i] * d.scale - pivot[i % 3];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return { name, g, pivot, axis: rotor && V(...d.rotors[rotor - 1][1]) };
  });
}
const built = {};
function make(name) {
  if (built[name]) return built[name];
  const b = { group: new THREE.Group(), rotors: [], shell: [], cables: [], cover: null, cap: null };
  for (const [key, label, kind, m] of MODEL.builds[name]) {
    const role = label === 'Skirt' ? 'cover' : kind === 'cover' && INFO[name].skirt ? 'body' : kind;      // `cover` is the part that comes off
    const o = new THREE.Group();
    o.matrixAutoUpdate = false;
    o.matrix.set(...m);
    const slide = new THREE.Group();          // moves the cover and the keycap
    slide.add(o);
    for (const { name: mn, g, pivot, axis } of groups(key)) {
      const mesh = new THREE.Mesh(g, mat(mn, false, role === 'part' || role === 'divider'));
      mesh.position.set(...pivot);
      mesh.castShadow = mesh.receiveShadow = mn !== 'panel';
      mesh.userData = { key, label, role, mn };
      if (axis) b.rotors.push({ mesh, axis });
      o.add(mesh);
      if ((role === 'body' && !label.startsWith('Floor')) || role === 'cover') b.shell.push(mesh);
    }
    if (role === 'cover') b.cover = slide;
    if (label === 'Power keycap') b.cap = slide;
    if (role === 'cable') b.cables.push(slide);
    b.group.add(slide);
  }
  b.flow = flow(INFO[name].air);
  b.group.add(b.flow.mesh);
  root.add(b.group);
  return built[name] = b;
}

// ------------------------------------------------------------------ airflow
const COLD = new THREE.Color(.01, .14, .8), HOT = new THREE.Color(.8, .1, .01);
function flow(paths) {
  const STEP = 34, list = [];
  for (const [pts, a, b] of paths) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), len = curve.getLength(), n = Math.round(len / STEP);
    curve.getPointAt(0);
    for (let i = 0; i < n; i++) list.push({ curve, len, t: i / n, a, b });
  }
  const g = new THREE.ConeGeometry(3.1, 17, 10);
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ toneMapped: false }), list.length);
  mesh.frustumCulled = false;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = V(0, 1, 0), c = new THREE.Color();
  const step = d => {
    list.forEach((p, i) => {
      p.t = (p.t + d / p.len) % 1;
      const s = Math.min(1, p.t * 9, (1 - p.t) * 6);
      M.compose(p.curve.getPointAt(p.t), Q.setFromUnitVectors(up, p.curve.getTangentAt(p.t)), V(s, s, s));
      mesh.setMatrixAt(i, M);
      mesh.setColorAt(i, c.copy(COLD).lerp(HOT, THREE.MathUtils.smoothstep(p.t, p.a, p.b)));
    });
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  };
  step(0);
  return { mesh, step };
}

// ------------------------------------------------------------------ desk for scale
let desk = null;
const gapX = 95;                                  // clear space between the monitor and the case
const deskX = () => -(539 / 2 + gapX + INFO[S.build].half);
function setDesk() {
  if (S.desk && !desk) scene.add(desk = makeDesk());
  if (desk) { desk.visible = S.desk; desk.position.set(deskX(), 0, 60); }
  ground.visible = !S.desk;
  const c = sun.shadow.camera, x = S.desk ? deskX() / 2 : 0, k = S.desk ? 760 : 420;
  Object.assign(c, { left: -k, right: k, top: S.desk ? 760 : 520, bottom: -k });
  c.updateProjectionMatrix();
  sun.target.position.set(x, 0, 0);
  sun.position.set(x - 420, 950, 620);
  sun.target.updateMatrixWorld();
}

// ------------------------------------------------------------------ state
let now, dirty = true;
const anim = { lift: 0, press: 0, spin: 0 };
const press = (id, on) => $(id).setAttribute('aria-pressed', on);
const pick = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
const lidName = () => INFO[S.build].skirt ? (S.cover ? 'Put skirt back' : 'Take off skirt') : S.cover ? 'Close cover' : 'Lift cover';
function home(jump) {
  const i = INFO[S.build], lift = S.cover ? i.lift : 0, h = i.height + i.foot + lift;
  const target = V(0, h / 2, 0), dir = V(-1, .62, 1.35).normalize(), half = Math.tan(cam.fov * Math.PI / 360);
  const wide = cam.aspect < .8 ? .64 : .8;     // keep clear of the header and the dock
  let d = Math.max((h / 2 + 40) / half / wide, (i.half + 70) * 1.25 / (half * cam.aspect)) + 100;
  target.y -= h * (cam.aspect < .8 ? .06 : .03);
  if (S.desk) {
    const l = deskX() - 290, w = i.half + 40 - l, tall = Math.max(h, 450) + 200;
    target.set(l + w / 2, Math.max(h, 450) * .36, 60);
    dir.set(-.22, .42, 1).normalize();
    d = Math.max(tall / 2 / half / wide, w / 2 / (half * cam.aspect) * 1.12 + 250);
  }
  const pos = target.clone().addScaledVector(dir, d);
  zoomTo = 0;
  if (jump || calm) { cam.position.copy(pos); ctl.target.copy(target); fly = null; }
  else fly = { t: 0, p0: cam.position.clone(), p1: pos, t0: ctl.target.clone(), t1: target };
}
function apply() {
  const i = INFO[S.build], next = make(S.build);
  if (now !== next) { if (now) now.group.visible = false; next.group.visible = true; now = next; anim.lift = S.cover ? 1 : 0; }
  root.position.y = i.foot;
  now.shell.forEach(m => { m.visible = S.walls !== 'off'; m.material = mat(m.userData.mn, S.walls === 'glass' && !/key/i.test(m.userData.label)); m.castShadow = S.walls === 'solid'; });
  const dim = S.walls !== 'solid' ? 1.15 : S.cover ? .5 : .1;
  for (const k in mats) if (k.endsWith('/inner')) mats[k].envMapIntensity = dim;
  now.cables.forEach(o => { o.visible = S.cables || o.children[0].children[0].userData.label.startsWith('Antenna'); });
  now.flow.mesh.visible = S.air;
  setDesk();
  paint();
  $('title').textContent = i.title;
  $('dims').textContent = i.dims;
  $('air-key').hidden = !S.air;
  pick('build', S.build); pick('walls', S.walls); pick('tone', S.tone);
  press('cover', S.cover); press('air', S.air); press('cables', S.cables); press('desk', S.desk); press('power', S.power);
  $('cover').textContent = lidName();
  $('cover').title = lidName() + ' (C)';
  dirty = gl.shadowMap.needsUpdate = true;
}
function say(name, text) {
  const n = $('note');
  n.replaceChildren();
  if (name) { const b = document.createElement('b'); b.textContent = name; n.append(b, ' ' + text); }
  n.hidden = !name;
}
function power() {
  S.power = !S.power;
  if (!S.power) S.air = false;
  anim.press = 1;
  apply();
}
function air() {
  S.air = !S.air;
  if (S.air) { S.power = true; if (S.walls === 'solid') S.walls = 'glass'; }
  apply();
}
function cover() {
  if (S.walls === 'off') { S.walls = 'solid'; S.cover = true; }     // the cover is hidden without walls, bring it back first
  else S.cover = !S.cover;
  apply(); home();
}
const on = (id, f) => $(id).addEventListener('click', f);
on('power', power); on('air', air); on('cover', cover); on('reset', () => home());
on('desk', () => { S.desk = !S.desk; say(); apply(); home(); });
on('cables', () => { S.cables = !S.cables; apply(); });
for (const id of ['build', 'walls', 'tone']) $(id).addEventListener('click', e => {
  const v = e.target.dataset.v;
  if (!v || S[id] === v) return;
  S[id] = v; say(); apply();
  if (id === 'build') { history.replaceState(null, '', HASH[v]); home(true); }
});
addEventListener('hashchange', () => {
  const v = fromHash();
  if (v !== S.build) { S.build = v; apply(); home(true); }
});
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  const f = { p: power, a: air, c: cover, r: () => home(), d: () => $('desk').click() }[e.key.toLowerCase()];
  if (f) f();
});

// ------------------------------------------------------------------ clicking parts
const ray = new THREE.Raycaster();
let down = null;
function hit(e) {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  const list = [];
  now.group.traverseVisible(o => { if (o.userData.key && (!o.material.transparent || o.userData.role === 'cover')) list.push(o); });
  if (S.desk) desk.traverse(o => { if (o.userData.about) list.push(o); });
  return ray.intersectObjects(list, false)[0]?.object.userData;
}
const box = new THREE.Box3(), spot = V(0, 0, 0);
function over(e, o) {                          // cheap hover test, against the bounding box only
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  return ray.ray.intersectBox(box.setFromObject(o), spot) ? spot.distanceTo(cam.position) : Infinity;
}
function lidAt(e) {                            // the skirt is mostly slots, so any point on its sides counts
  const d = over(e, now.cover);
  return INFO[S.build].skirt && spot.y > box.max.y - .5 ? Infinity : d;
}
let hover = 0;
canvas.addEventListener('pointermove', e => {     // show that the cover and the key can be clicked
  if (e.buttons || zoomTo || e.pointerType === 'touch' || e.timeStamp - hover < 80) return;
  hover = e.timeStamp;
  const shown = S.walls !== 'off', lid = shown && lidAt(e) < Infinity, key = shown && over(e, now.cap) < Infinity;
  canvas.style.cursor = lid || key ? 'pointer' : 'grab';
  canvas.title = key ? 'Power' : lid ? lidName() : '';
});
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; fly = null; zoomTo = 0; });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const u = hit(e);
  if (u?.label.startsWith('Power key')) return power();
  if (u?.role === 'cover' || INFO[S.build].skirt && S.walls !== 'off' && lidAt(e) < Infinity) return cover();
  const a = u && (u.about || ABOUT[u.key] || (u.label.startsWith('AIO hose') && ['Cooler hoses', 'About 26 and 29 cm along this route. Real hoses are often longer, so the slack needs a place.']) ||
    (u.label.startsWith('Antenna') && ['Wi-Fi antenna', 'Folded flat so that it stays hidden.']));
  a ? say(a[0] + '.', a[1]) : say();
});

// ------------------------------------------------------------------ loop
function size() {
  gl.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  dirty = true;
}
const ease = t => t * t * (3 - 2 * t);
let last = performance.now(), slow = 0, busy = false, run = 0, rest = 0;
// Full resolution at rest, a little less while anything moves, and less still if the machine cannot keep up
const FULL = gl.getPixelRatio();
let moving = Math.min(FULL, 1.5);
const sharp = v => { if (gl.getPixelRatio() !== v) { gl.setPixelRatio(v); dirty = true; } };
function frame(t) {
  requestAnimationFrame(frame);
  const gap = t - last, dt = Math.min(.05, gap / 1000);
  if (busy && gap < 250) slow = Math.max(0, slow + (gap > 24 ? 1 : -.5));
  if (slow > 12 && moving > 1) { moving = Math.max(1, moving - .25); slow = 0; }
  if (busy) { run++; rest = 0; } else { run = 0; rest += gap; }
  if (run === 2) sharp(moving); else if (rest > 160) sharp(FULL);
  last = t;
  const near = (k, goal, speed) => {
    if (anim[k] === goal) return;
    anim[k] = calm ? goal : anim[k] + Math.sign(goal - anim[k]) * Math.min(Math.abs(goal - anim[k]), dt * speed);
    dirty = true;
    if (k !== 'spin') gl.shadowMap.needsUpdate = true;
  };
  near('lift', S.cover ? 1 : 0, 1.6); near('press', 0, 5); near('spin', S.power ? 1 : 0, .8);
  const up = ease(anim.lift) * INFO[S.build].lift, skirt = INFO[S.build].skirt;
  now.cover.position.z = skirt ? -up : up;
  root.position.y = INFO[S.build].foot + (skirt ? up : 0);
  now.cap.position.y = 3.8 * Math.sin(Math.PI * anim.press);
  if (anim.spin > 0 && !calm) {
    now.rotors.forEach(({ mesh, axis }) => mesh.rotateOnAxis(axis, -anim.spin * dt * 9));
    dirty = true;
  }
  if (S.air && !calm) { now.flow.step(dt * 130 * (.3 + .7 * anim.spin)); dirty = true; }
  if (fly) {
    fly.t = Math.min(1, fly.t + dt * 1.5);
    cam.position.lerpVectors(fly.p0, fly.p1, ease(fly.t));
    ctl.target.lerpVectors(fly.t0, fly.t1, ease(fly.t));
    if (fly.t === 1) fly = null;
    dirty = true;
  }
  if (zoomTo) {
    const d = cam.position.distanceTo(ctl.target), next = calm ? zoomTo : zoomTo + (d - zoomTo) * Math.exp(-dt * 14);
    cam.position.sub(ctl.target).multiplyScalar(next / d).add(ctl.target);
    if (Math.abs(next / zoomTo - 1) < .0005) zoomTo = 0;
    dirty = true;
  }
  if (ctl.update()) dirty = true;
  busy = dirty;
  if (dirty) { dirty = false; gl.render(scene, cam); }
}
setTimeout(() => {
  const raw = atob(MODEL.bin);
  bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  delete MODEL.bin;
  size(); apply(); home(true);
  addEventListener('resize', () => { size(); home(true); });
  $('load').hidden = true;
  requestAnimationFrame(frame);
}, 30);
window.viewer = { S, INFO, built, cam, gl, scene, ctl };   // for tests and the console
}
