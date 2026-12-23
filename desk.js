// Desk scene for scale: 24 inch monitor, NuPhy Air75 V2 and a mouse. Units are mm, Y up, front is +Z.
// The desk surface is y = 0 and the monitor stands at x = 0.
window.makeDesk = () => {
  const desk = new THREE.Group();
  const paint = (r, g, b, rough = .55, metal = 0) => {
    const m = new THREE.MeshStandardMaterial({ roughness: rough, metalness: metal, envMapIntensity: .55 });
    m.color.setRGB(r, g, b);
    return m;
  };
  const M = {
    wood: paint(.40, .25, .14, .6), black: paint(.018, .018, .02, .5), stand: paint(.05, .05, .054, .45),
    frame: paint(.55, .56, .57, .35, .7), cap: paint(.74, .74, .71, .6), mod: paint(.30, .31, .32, .6),
    accent: paint(.85, .17, .02, .5), mouse: paint(.70, .70, .67, .5), rubber: paint(.04, .04, .043, .8),
  };
  const tag = (o, about) => { o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData = { key: 'desk', label: 'desk', about }; } }); return o; };
  const outline = (w, d, r) => {
    const s = new THREE.Shape(), x = w / 2, y = d / 2;
    s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0).lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2)
      .lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI).lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  // rounded box: w along X, h along Y, d along Z, bottom at y = 0
  const slab = (w, h, d, r, mat, bevel = .8) => {
    const g = new THREE.ExtrudeGeometry(outline(w - 2 * bevel, d - 2 * bevel, Math.max(.1, r - bevel)),
      { depth: h - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 6 });
    g.rotateX(-Math.PI / 2).translate(0, bevel, 0);
    return new THREE.Mesh(g, mat);
  };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const picture = (w, h, px, draw) => {
    const c = document.createElement('canvas');
    c.width = w * px; c.height = h * px;
    const x = c.getContext('2d');
    x.scale(px, px);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
    const run = () => { draw(x, w, h); t.needsUpdate = true; };
    run();
    return { t, run };
  };
  const FONT = '"Hanken Grotesk",system-ui,sans-serif';

  // table top
  const top = tag(slab(1400, 26, 700, 18, M.wood, 2), ['Desk', '1400 × 700 mm.']);
  desk.add(at(top, 180, -26, 0));

  // monitor, 23.8 inch 16:9 panel, sizes of a Dell P2425H
  const mon = new THREE.Group(), W = 538.6, H = 314.2, TOP = 450;
  const flat = (w, h, d, r, mat, b) => { const m = slab(w, d, h, r, mat, b); m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g; };
  mon.add(at(flat(W, H, 12, 4, M.black), 0, TOP - H / 2, 0), at(flat(300, 190, 36, 14, M.stand, 3), 0, TOP - H / 2, -34));
  mon.add(at(flat(62, TOP - 120, 18, 6, M.stand), 0, (TOP - 120) / 2 + 4, -56), at(slab(205, 9, 182, 10, M.stand, 1.5), 0, 0, -36));
  tag(mon, ['24 inch monitor', '539 × 314 mm panel, 23.8 inches diagonal, 16:9.']);
  const screen = picture(527, 296.5, 3, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#20343b'); g.addColorStop(1, '#3f6a6b');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f1f1ed'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = `600 104px ${FONT}`; x.fillText('24″', w / 2, h / 2 + 26);
    x.font = `500 17px ${FONT}`; x.fillText('527 × 296 mm', w / 2, h / 2 + 62);
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(527, 296.5), new THREE.MeshBasicMaterial({ map: screen.t }));
  glass.userData = { key: 'desk', label: 'desk', about: ['24 inch monitor', '539 × 314 mm panel, 23.8 inches diagonal, 16:9.'] };
  mon.add(at(glass, 0, TOP - H / 2 + 2, 12.6));
  desk.add(at(mon, 0, 0, -130));

  // NuPhy Air75 V2: 316.4 × 132.5 mm, 75% layout, 16 units wide, 6 rows
  const kb = new THREE.Group(), U = 19.05;
  const rows = [
    ['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'prt', 'ins', 'del'],
    [...'`1234567890-=', ['⌫', 2], 'pgup'],
    [['tab', 1.5], ...'QWERTYUIOP[]', ['\\', 1.5], 'pgdn'],
    [['caps', 1.75], ...'ASDFGHJKL;\'', ['enter', 2.25], 'home'],
    [['shift', 2.25], ...'ZXCVBNM,./', ['shift', 1.75], '↑', 'end'],
    [['ctrl', 1.25], ['opt', 1.25], ['cmd', 1.25], ['', 6.25], 'cmd', 'fn', 'ctrl', '←', '↓', '→'],
  ];
  kb.add(slab(316.4, 9.5, 132.5, 9, M.frame, 1.2), at(slab(16 * U + 1, 1, 6 * U + 1, 3, M.black, .3), 0, 9, 0));
  const caps = {}, legends = [];
  rows.forEach((row, r) => {
    let u = 0;
    row.forEach(k => {
      const [name, w] = Array.isArray(k) ? k : [k, 1], x = (u + w / 2 - 8) * U, z = (r - 2.5) * U;
      const style = name === 'esc' ? 'accent' : (name.length > 1 && !/^F\d/.test(name)) || /[⌫↑←↓→]/.test(name) ? 'mod' : 'cap';
      (caps[w] ||= slab(w * U - 2.6, 5.2, U - 2.6, 2.6, M.cap, 1.1).geometry);
      kb.add(at(new THREE.Mesh(caps[w], M[style]), x, 10.6, z));
      legends.push([name, (u + w / 2) * U, (r + .5) * U, style]);
      u += w;
    });
  });
  tag(kb, ['NuPhy Air75 V2', '316 × 132 mm, 75% layout, low profile.']);
  const print = picture(16 * U, 6 * U, 5, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [name, a, b, style] of legends) {
      x.fillStyle = style === 'cap' ? '#3a3a38' : '#f1f1ed';
      x.font = `500 ${name.length > 1 ? 4.2 : 6}px ${FONT}`;
      x.fillText(name, a, b);
    }
  });
  const ink = new THREE.Mesh(new THREE.PlaneGeometry(16 * U, 6 * U), new THREE.MeshBasicMaterial({ map: print.t, transparent: true, depthWrite: false }));
  ink.rotation.x = -Math.PI / 2;
  kb.add(at(ink, 0, 15.95, 0));
  for (const s of [-1, 1]) kb.add(at(tag(slab(40, 5, 6, 2, M.rubber, .5), ['NuPhy Air75 V2', '316 × 132 mm, 75% layout, low profile.']), s * 110, -4.5, -56));
  kb.rotation.x = .045;
  desk.add(at(kb, 0, 3.4, 170));

  // mouse, a generic 124 × 63 × 39 mm shape
  const shape = new THREE.SphereGeometry(1, 48, 32), p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const sq = v => Math.sign(v) * Math.abs(v) ** .78;
    x = sq(x) * 31.5 * (1 - .1 * Math.cos(z * 2.4)); z = sq(z) * 62;
    y = y < 0 ? Math.max(y, -.12) * 30 : y * 35.4 * (1 - .16 * (z / 62 + .15) ** 2);
    p.setXYZ(i, x, y + 3.6, z);
  }
  shape.computeVertexNormals();
  const mouse = new THREE.Group(), wheel = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 6, 28), M.rubber);
  wheel.rotation.z = Math.PI / 2;
  mouse.add(new THREE.Mesh(shape, M.mouse), at(wheel, 0, 23.5, -34));
  tag(mouse, ['Mouse', 'Generic, 124 × 63 × 39 mm.']);
  desk.add(at(mouse, 218, 0, 176));

  document.fonts?.ready.then(() => { screen.run(); print.run(); });     // redraw once the web font is in
  return desk;
};
