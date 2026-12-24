/* Ilha de blocos do topo do site. Tudo é desenhado aqui, sem biblioteca:
   as texturas são pintadas em código e o mundo é uma grade de blocos. */
(() => {
  const canvas = document.getElementById('ilha');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return; // sem WebGL fica a imagem de reserva

  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let semente = 7;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

  // ---------- texturas (8 x 8 quadros de 16 px) ----------
  const T = { grama: 0, gramaLado: 1, terra: 2, pedra: 3, calcada: 4, areia: 5, tabua: 6, tronco: 7, troncoTopo: 8, folha: 9,
    telha: 10, cacto: 11, cactoTopo: 12, horta: 13, planta0: 14, planta1: 15, planta2: 16, planta3: 17, flor: 18, tufo: 19,
    tocha: 20, agua: 21, janela: 22, porta: 23, melao: 24, pelo: 25, focinho: 26, presa: 27, olho: 28, pele: 29, cabelo: 30,
    camisa: 31, calca: 32, rosto: 33, pinho: 34, viga: 35, manga: 36, tira: 37, punho: 38, casa: 39, palha: 40, listra: 41, macacao: 42, bota: 43, formiga: 44, formigaOlho: 45, florA: 46, florB: 47, folhaRosa: 48, cara: 49 };
  const estacoes = {
    primavera: { g: ['#7cc142', '#6bb036', '#90d052', '#5c9d2e'], f: ['#6fb63a', '#5a9d2d', '#86c94a', '#f0a8bd'], p: ['#2f7446', '#25613a', '#3a8553'], neve: false, luz: [1.02, 1.02, 1.0], sombra: [.60, .68, .80] },
    verao: { g: ['#6fb02f', '#5e9d26', '#82c03a', '#4f8a20'], f: ['#3f8f2a', '#347d22', '#4fa336', '#2c6b1c'], p: ['#24633c', '#1c5231', '#2f7548'], neve: false, luz: [1.10, 1.04, .92], sombra: [.56, .62, .76] },
    outono: { g: ['#b99532', '#a88428', '#c9a63e', '#94721f'], f: ['#d9772a', '#c25f1f', '#e8963a', '#a8481a'], p: ['#3c6640', '#305535', '#4a764c'], neve: false, luz: [1.12, .98, .82], sombra: [.60, .58, .68] },
    inverno: { g: ['#eef3f6', '#dfe8ee', '#f9fbfc', '#d0dde6'], f: ['#e4ecf1', '#cfdce4', '#f5f8fa', '#7d9a86'], p: ['#dbe6ec', '#4d7763', '#eff4f7'], neve: true, luz: [.98, 1.0, 1.04], sombra: [.60, .68, .82] }
  };
  let estacao = 'verao';

  const folhaTex = document.createElement('canvas');
  folhaTex.width = folhaTex.height = 128;
  const c2 = folhaTex.getContext('2d');
  const tex = gl.createTexture();

  function pintaAtlas() {
    semente = 11;
    const E = estacoes[estacao];
    c2.clearRect(0, 0, 128, 128);
    const px = (t, x, y, c, w = 1, h = 1) => {
      c2.fillStyle = c;
      c2.fillRect((t % 8) * 16 + x, (t >> 3) * 16 + y, Math.min(w, 16 - x), Math.min(h, 16 - y));
    };
    const pick = a => a[(rnd() * a.length) | 0];
    const ruido = (t, cs, n = 90, larg = 3) => {
      px(t, 0, 0, cs[0], 16, 16);
      for (let i = 0; i < n; i++) px(t, (rnd() * 16) | 0, (rnd() * 16) | 0, pick(cs), 1 + ((rnd() * larg) | 0), 1);
    };
    const terra = ['#6d5023', '#7d5e2c', '#5d431b', '#76572a'];
    ruido(T.grama, E.g);
    ruido(T.terra, terra);
    ruido(T.gramaLado, terra);
    for (let x = 0; x < 16; x++) { const d = 3 + ((rnd() * 4) | 0); for (let y = 0; y < d; y++) px(T.gramaLado, x, y, y === d - 1 ? E.g[3] : pick(E.g)); }
    ruido(T.pedra, ['#7f8278', '#8b8e84', '#73766c', '#979a8f'], 70, 5);
    const pedras = (t, base, c, l) => {
      px(t, 0, 0, base, 16, 16);
      [[0, 0, 6, 5], [7, 0, 9, 4], [0, 6, 4, 5], [5, 5, 6, 6], [12, 5, 4, 5], [0, 12, 7, 4], [8, 12, 8, 4], [11, 11, 1, 1]].forEach(([x, y, w, h]) => {
        const k = pick(c); px(t, x, y, k, w, h); px(t, x, y, l, w - 1, 1);
      });
    };
    pedras(T.calcada, '#40402f', ['#777759', '#6a6a4e', '#858566'], E.neve ? '#cfd9dd' : '#9a9a78');
    ruido(T.areia, E.neve ? ['#e9dfc4', '#ded2b2', '#f3ecd8', '#d4c7a5'] : ['#e6bf5c', '#dcb24d', '#efcc70', '#cfa443'], 70, 4);
    const tabuas = (t, a, b, l) => { for (let y = 0; y < 16; y += 4) { px(t, 0, y, pick(a), 16, 3); px(t, 0, y, l, 16, 1); px(t, 0, y + 3, b, 16, 1); px(t, (y * 5 + 3) % 16, y, b, 1, 3); } };
    tabuas(T.tabua, ['#b57a35', '#a86f2e', '#bd833d'], '#744817', '#c99049');
    tabuas(T.viga, ['#7b4a22', '#6f411c'], '#472608', '#8b5729');
    for (let x = 0; x < 16; x++) { px(T.tronco, x, 0, ['#5a3a20', '#6a4627', '#4d3019', '#73502f'][(x * 7 + (x >> 2)) % 4], 1, 16); }
    for (let i = 0; i < 14; i++) px(T.tronco, (rnd() * 16) | 0, (rnd() * 16) | 0, '#41270f', 1, 3);
    px(T.troncoTopo, 0, 0, '#5a3a20', 16, 16); px(T.troncoTopo, 1, 1, '#b98d55', 14, 14); px(T.troncoTopo, 3, 3, '#a27844', 10, 10); px(T.troncoTopo, 5, 5, '#b98d55', 6, 6);
    ruido(T.folha, E.f, 130, 2);
    ruido(T.pinho, E.p, 130, 2);
    const telha = E.neve ? ['#a4574c', '#944a40'] : ['#c33a28', '#b03020'];
    for (let y = 0; y < 16; y += 4) for (let x = -2; x < 16; x += 4) { const X = Math.max(0, x + (y % 8 ? 2 : 0)); px(T.telha, X, y, pick(telha), 4, 4); px(T.telha, X, y + 3, '#7c1d12', 4, 1); px(T.telha, X, y, E.neve ? '#e9eff2' : '#da5844', 3, 1); px(T.telha, X, y, '#8e2518', 1, 3); }
    px(T.cacto, 0, 0, '#2f7a4b', 16, 16);
    for (let x = 1; x < 16; x += 4) { px(T.cacto, x, 0, '#3d9460', 2, 16); px(T.cacto, x + 2, 0, '#20603a', 1, 16); for (let y = (x >> 2) % 2 ? 2 : 5; y < 16; y += 6) px(T.cacto, x, y, '#cfe6a6'); }
    px(T.cactoTopo, 0, 0, '#256a40', 16, 16); px(T.cactoTopo, 2, 2, E.neve ? '#eef4f6' : '#479f6a', 12, 12);
    for (let y = 0; y < 16; y += 4) { px(T.horta, 0, y, '#4f3515', 16, 2); px(T.horta, 0, y + 2, '#6b4a20', 16, 2); }
    for (let k = 0; k < 4; k++) for (let x = 1; x < 16; x += 3) {
      const h = [3, 6, 10, 13][k] + ((x * 5) % 3) - 1, cor = k === 3 ? '#c9a22c' : '#5ea32e';
      px(T.planta0 + k, x, 16 - h, cor, 1, h); px(T.planta0 + k, x + 1, 16 - h + 2, k === 3 ? '#a8821c' : '#46851f', 1, Math.max(1, h - 4));
      if (k === 3) px(T.planta0 + k, x, 16 - h, '#f0cf58', 2, 4);
    }
    px(T.flor, 7, 8, '#4c8f28', 1, 8); px(T.flor, 5, 5, '#e2453a', 5, 4); px(T.flor, 7, 6, '#ffd84a', 1, 2);
    for (let x = 1; x < 16; x += 2) { const h = 3 + ((rnd() * 7) | 0); px(T.tufo, x, 16 - h, pick(E.g), 1, h); }
    px(T.tocha, 7, 7, '#7b4a22', 2, 9); px(T.tocha, 7, 4, '#ffd84a', 2, 3); px(T.tocha, 7, 3, '#ff9a2a', 2, 1);
    ruido(T.agua, ['#2fa3a5', '#36adad', '#289597', '#3fb8b4'], 60, 7);
    for (let i = 0; i < 3; i++) px(T.agua, (rnd() * 10) | 0, i * 5 + 2, '#7fd0cb', 3 + ((rnd() * 4) | 0), 1);
    tabuas(T.janela, ['#b57a35', '#a86f2e'], '#744817', '#c99049'); px(T.janela, 3, 3, '#5c3714', 10, 10); px(T.janela, 4, 4, '#ffdf8a', 8, 8); px(T.janela, 7, 4, '#5c3714', 1, 8); px(T.janela, 4, 7, '#5c3714', 8, 1);
    tabuas(T.porta, ['#7b4a22', '#6f411c'], '#472608', '#8b5729'); px(T.porta, 0, 0, '#472608', 1, 16); px(T.porta, 15, 0, '#472608', 1, 16); px(T.porta, 12, 8, '#e4c04a', 2, 2);
    px(T.melao, 0, 0, '#8fae35', 16, 16); for (let x = 0; x < 16; x += 4) { px(T.melao, x, 0, '#b8cf55', 2, 16); px(T.melao, x + 3, 0, '#6b8a22', 1, 16); }
    for (let x = 0; x < 16; x++) px(T.pelo, x, 0, ['#7a5230', '#6b4527', '#875d38', '#5f3c20'][(x * 5 + (x >> 1)) % 4], 1, 16);
    ruido(T.focinho, ['#d99a8c', '#cf8d7f', '#e0a698'], 30); px(T.focinho, 4, 6, '#6b2f28', 2, 4); px(T.focinho, 10, 6, '#6b2f28', 2, 4);
    ruido(T.presa, ['#efe6cf', '#e0d5b8'], 20); px(T.olho, 0, 0, '#1d120a', 16, 16); px(T.olho, 9, 2, '#fff', 5, 5);
    ruido(T.pele, ['#f0c6a8', '#e8bb9b', '#f6d2b8'], 30); ruido(T.cabelo, ['#d9a93a', '#c6952b', '#e6ba4e'], 60);
    ruido(T.camisa, ['#e8e8ea', '#d7d9de'], 40); px(T.camisa, 0, 0, '#2c56b5', 3, 16); px(T.camisa, 13, 0, '#2c56b5', 3, 16); ruido(T.calca, ['#2c56b5', '#2449a0', '#3562c6'], 50);
    ruido(T.rosto, ['#d9a17a', '#d0966e', '#e0aa85'], 20); px(T.rosto, 0, 0, '#d9a93a', 16, 3); px(T.rosto, 3, 7, '#fff', 4, 2); px(T.rosto, 9, 7, '#fff', 4, 2); px(T.rosto, 5, 7, '#2a2a33', 2, 2); px(T.rosto, 9, 7, '#2a2a33', 2, 2); px(T.rosto, 6, 12, '#9c5f45', 4, 1);
    ruido(T.manga, ['#23355c', '#1d2c4e', '#2b4070'], 60); ruido(T.punho, ['#eceef2', '#dcdfe6'], 40); ruido(T.tira, ['#b3221c', '#9c1b16', '#c93029'], 50);
    ruido(T.casa, ['#c9812f', '#bb7427', '#d68f3b', '#a9651f'], 90); [[1, 2, 4], [8, 1, 5], [4, 8, 4], [11, 9, 4], [0, 12, 3], [8, 13, 3]].forEach(([x, y, w]) => { px(T.casa, x, y, '#e7b768', w + 1, w); px(T.casa, x, y, '#24140a', w, w - 1); });
    for (let y = 0; y < 16; y += 2) for (let x = 0; x < 16; x += 2) px(T.palha, x, y, (x + y) % 4 ? '#d9b45a' : '#b88f3c', 2, 2); px(T.palha, 0, 12, '#8d2018', 16, 2);
    for (let y = 0; y < 16; y += 4) { px(T.listra, 0, y, '#f1f1f1', 16, 2); px(T.listra, 0, y + 2, '#22262e', 16, 2); }
    ruido(T.macacao, ['#e8b21c', '#d9a214', '#f3c22f'], 50); px(T.macacao, 4, 2, '#b98608', 8, 1); px(T.macacao, 4, 2, '#b98608', 1, 6); px(T.macacao, 11, 2, '#b98608', 1, 6); ruido(T.bota, ['#3e5a34', '#354e2c'], 40);
    ruido(T.formiga, ['#1c1a1d', '#252227', '#141215'], 60); for (let i = 0; i < 8; i++) px(T.formiga, (rnd() * 14) | 0, (rnd() * 14) | 0, '#4a444e', 2, 1); ruido(T.formigaOlho, ['#1c1a1d', '#252227'], 30); px(T.formigaOlho, 2, 4, '#e9e4da', 4, 4); px(T.formigaOlho, 10, 4, '#e9e4da', 4, 4); px(T.formigaOlho, 4, 5, '#a01f14', 2, 2); px(T.formigaOlho, 10, 5, '#a01f14', 2, 2);
    px(T.florA, 7, 7, '#3f8f2a', 1, 9); px(T.florA, 5, 4, '#ffd23a', 5, 5); px(T.florA, 6, 5, '#7a4a12', 3, 3); px(T.florB, 7, 6, '#3f8f2a', 1, 10); [3, 5, 7, 9].forEach((y, i) => px(T.florB, 6 - i % 2, y, '#3f6fe0', 3 + i % 2, 2));
    ruido(T.folhaRosa, E.neve ? E.f : ['#d65f8e', '#c44c7c', '#e884a8', '#a83a66'], 130, 2);
    ruido(T.cara, ['#f0c6a8', '#e8bb9b'], 20); px(T.cara, 0, 0, '#2a1c14', 16, 3); px(T.cara, 3, 6, '#fff', 4, 2); px(T.cara, 9, 6, '#fff', 4, 2); px(T.cara, 5, 6, '#2a2a33', 2, 2); px(T.cara, 9, 6, '#2a2a33', 2, 2); px(T.cara, 4, 11, '#2a1c14', 8, 2);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folhaTex);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(f => gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(f => gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE));
  }

  // ---------- mundo ----------
  const N = 24, H = 26, CH = 11, M = N / 2; // CH: altura do chão dentro da grade
  const B = { ar: 0, grama: 1, terra: 2, pedra: 3, calcada: 4, areia: 5, tabua: 6, tronco: 7, folha: 8, telha: 9, cacto: 10, horta: 11, planta: 12,
    flor: 13, tufo: 14, tocha: 15, agua: 16, janela: 17, porta: 18, melao: 19, pinho: 20, viga: 21, formigueiro: 22, folhaRosa: 23, florA: 24, florB: 25 };
  const caras = { // [topo, lado, fundo]
    1: [T.grama, T.gramaLado, T.terra], 2: [T.terra, T.terra, T.terra], 3: [T.pedra, T.pedra, T.pedra], 4: [T.calcada, T.calcada, T.calcada],
    5: [T.areia, T.areia, T.areia], 6: [T.tabua, T.tabua, T.tabua], 7: [T.troncoTopo, T.tronco, T.troncoTopo], 8: [T.folha, T.folha, T.folha],
    9: [T.telha, T.telha, T.telha], 10: [T.cactoTopo, T.cacto, T.cactoTopo], 11: [T.horta, T.terra, T.terra], 16: [T.agua, T.agua, T.agua],
    17: [T.tabua, T.janela, T.tabua], 18: [T.tabua, T.porta, T.tabua], 19: [T.melao, T.melao, T.melao], 20: [T.pinho, T.pinho, T.pinho], 21: [T.viga, T.viga, T.viga], 22: [T.casa, T.casa, T.casa], 23: [T.folhaRosa, T.folhaRosa, T.folhaRosa] };
  const cruz = { 12: 0, 13: T.flor, 14: T.tufo, 15: T.tocha, 24: T.florA, 25: T.florB };
  let g;
  const id = (x, y, z) => (y * N + z) * N + x;
  const em = (x, y, z) => x < 0 || z < 0 || y < 0 || x >= N || z >= N || y >= H ? 0 : g[id(x, y, z)];
  const opaco = b => b && b !== B.agua && !(b in cruz);

  function criaMundo() {
    g = new Uint8Array(N * N * H);
    semente = 42;
    const poe = (x, y, z, b) => { if (x >= 0 && z >= 0 && x < N && z < N && y >= 0 && y < H) g[id(x, y, z)] = b; };
    const alt = [];
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
      const dx = x - M + .5, dz = z - M + .5, a = Math.atan2(dz, dx);
      const raio = 10.6 + Math.sin(a * 3 + 1) * .7 + Math.sin(a * 7) * .45, r = Math.hypot(dx, dz);
      if (r > raio) { alt.push(-1); continue; }
      const mar = dx + dz * .9 - 6.2 + Math.sin(a * 6) * .5; // positivo: água
      let h = 1;
      if (mar > -3.2) h = 0;
      if (mar > -.6) h = -2;
      const morro = 6.4 - Math.hypot(dx + 4.5, dz + 6.5); if (morro > 0 && h > 0) h = 1 + Math.min(4, Math.round(morro * .85));
      alt.push(h);
      const fundo = Math.max(0, CH - 1 - Math.round(Math.pow(1 - r / raio, .62) * 9.5 + rnd() * 1.6));
      for (let y = fundo; y <= CH + h; y++) {
        const p = CH + h - y;
        poe(x, y, z, h <= 0 && p < 2 ? B.areia : p === 0 ? B.grama : p < 3 ? B.terra : B.pedra);
      }
      if (h === -2) for (let y = CH - 1; y <= CH; y++) poe(x, y, z, B.agua);
      if (h > 3 && rnd() > .5) poe(x, CH + h, z, B.pedra);
    }
    const chao = (x, z) => { for (let y = H - 1; y >= 0; y--) if (opaco(em(x, y, z))) return y; return -1; };
    // cachoeira na beirada da água
    for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) if (alt[z * N + x] === -2 && x - z >= -1 && x - z <= 1 && alt[z * N + x + 1] === -1)
      for (let y = CH; y > CH - 9; y--) if (!em(x + 1, y, z)) poe(x + 1, y, z, B.agua);
    // casa
    const cx = 5, cz = 11, cy = CH + 2;
    for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++) {
      for (let y = cy - 1; y >= CH - 1; y--) if (!em(cx + x, y, cz + z)) poe(cx + x, y, cz + z, B.calcada);
      poe(cx + x, cy - 1, cz + z, B.calcada);
      for (let y = 0; y < 3; y++) {
        const borda = x === 0 || x === 5 || z === 0 || z === 4, canto = (x === 0 || x === 5) && (z === 0 || z === 4);
        poe(cx + x, cy + y, cz + z, canto ? B.viga : borda ? B.tabua : B.ar);
      }
    }
    poe(cx + 2, cy, cz + 4, B.porta); poe(cx + 2, cy + 1, cz + 4, B.porta); poe(cx + 4, cy + 1, cz + 4, B.janela); poe(cx + 5, cy + 1, cz + 2, B.janela); poe(cx, cy + 1, cz + 2, B.janela);
    for (let k = 0; k < 4; k++) for (let x = -1; x < 7; x++) { poe(cx + x, cy + 2 + k, cz - 1 + k, B.telha); poe(cx + x, cy + 2 + k, cz + 5 - k, B.telha); if (k < 3 && (x === 0 || x === 5)) for (let z = k; z < 5 - k; z++) poe(cx + x, cy + 3 + k - (k ? 0 : 0), cz + z, em(cx + x, cy + 3 + k, cz + z) || B.tabua); }
    for (let x = -1; x < 7; x++) poe(cx + x, cy + 5, cz + 2, B.telha);
    poe(cx + 3, cy, cz + 5, B.tocha);
    // caminho, horta, melões, cactos
    for (let z = cz + 5; z < cz + 9; z++) for (const X of [cx + 2, cx + 1]) if (alt[z * N + X] === 1 && (X === cx + 2 || rnd() > .5)) poe(X, CH + 1, z, B.calcada);
    for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) { const X = 13 + x, Z = 6 + z, y = CH + 1; if (alt[Z * N + X] >= 0) { for (let k = CH; k <= y; k++) poe(X, k, Z, B.terra); poe(X, y, Z, B.horta); for (let k = y + 1; k < y + 5; k++) poe(X, k, Z, B.ar); poe(X, y + 1, Z, B.planta); } }
    const planta = (x, z, b, n = 1) => { const y = chao(x, z); if (y > 0) for (let k = 1; k <= n; k++) poe(x, y + k, z, b); };
    planta(18, 5, B.cacto, 4); planta(19, 8, B.cacto, 2); planta(12, 17, B.melao); planta(13, 17, B.melao); planta(12, 18, B.melao);
    // árvores
    const arvore = (x, z, h, tipo = B.folha) => {
      const y = chao(x, z); if (y < 0) return;
      for (let dy = 0; dy < 4; dy++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
        const r = dy > 1 ? 1 : 2; if (Math.abs(dx) > r || Math.abs(dz) > r || (Math.abs(dx) === r && Math.abs(dz) === r && (dy === 3 || rnd() > .55))) continue;
        if (!em(x + dx, y + h - 1 + dy, z + dz)) poe(x + dx, y + h - 1 + dy, z + dz, tipo);
      }
      for (let k = 1; k <= h + 1; k++) poe(x, y + k, z, B.tronco);
    };
    const pinheiro = (x, z, h) => {
      const y = chao(x, z); if (y < 0) return;
      for (let k = 2; k <= h + 1; k++) { const r = k > h ? 0 : (h - k) % 2 ? 1 : k < 4 ? 2 : 1; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r && !em(x + dx, y + k, z + dz)) poe(x + dx, y + k, z + dz, B.pinho); }
      for (let k = 1; k < h; k++) poe(x, y + k, z, B.tronco);
    };
    for (const [x, z] of [[4, 17], [5, 17], [4, 18]]) { planta(x, z, B.formigueiro, x === 4 && z === 17 ? 2 : 1); } arvore(17, 3, 3, B.folhaRosa); arvore(12, 3, 4); pinheiro(8, 4, 7); pinheiro(5, 7, 6); pinheiro(4, 4, 5);
    for (let i = 0; i < 90; i++) { const x = (rnd() * N) | 0, z = (rnd() * N) | 0, y = chao(x, z); if (y > 0 && em(x, y, z) === B.grama && !em(x, y + 1, z) && !(z >= 16 && z <= 19 && x < 12)) poe(x, y + 1, z, rnd() > .5 ? B.tufo : [B.flor, B.florA, B.florB][(rnd() * 3) | 0]); }
  }

  // ---------- malha ----------
  const sol = (() => { const v = [.55, .78, .42], l = Math.hypot(...v); return v.map(a => a / l); })();
  const lados = [
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1], o: [0, 1, 0], k: 1 }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], o: [0, 0, 0], k: .62 },
    { n: [1, 0, 0], u: [0, 0, 1], v: [0, -1, 0], o: [1, 1, 0], k: .88 }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, -1, 0], o: [0, 1, 0], k: .74 },
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0], o: [0, 1, 1], k: .82 }, { n: [0, 0, -1], u: [1, 0, 0], v: [0, -1, 0], o: [0, 1, 0], k: .70 }];
  const naSombra = (x, y, z) => {
    for (let t = .25; t < 14; t += .33) if (opaco(em(Math.floor(x + sol[0] * t), Math.floor(y + sol[1] * t), Math.floor(z + sol[2] * t)))) return 1;
    return 0;
  };
  // vértice: x y z u v luz sol tipo
  const uvDe = t => [(t % 8) / 8, (t >> 3) / 8];
  const quad = (out, p, t, luz, s, tipo) => {
    const [U, V] = uvDe(t), e = .02 / 8, w = 1 / 8 - e * 2, uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const ordem = luz[0] + luz[2] >= luz[1] + luz[3] ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0];
    for (const i of ordem) out.push(p[i][0], p[i][1], p[i][2], U + e + uv[i][0] * w, V + e + uv[i][1] * w, luz[i], s[i], tipo);
  };
  let fase = 3, nSolido = 0, nAgua = 0;
  const bufSolido = gl.createBuffer(), bufAgua = gl.createBuffer(), bufBicho = gl.createBuffer(), bufPontos = gl.createBuffer();

  function malha() {
    const S = [], A = [];
    for (let y = 0; y < H; y++) for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
      const b = g[id(x, y, z)]; if (!b) continue;
      if (b in cruz) {
        const t = b === B.planta ? T.planta0 + fase : cruz[b], s = 1 - naSombra(x + .5, y + .5, z + .5), q = [s, s, s, s], L = b === B.tocha ? 1.25 : 1;
        const a = .1, c = .9;
        quad(S, [[x + a, y + 1, z + a], [x + c, y + 1, z + c], [x + c, y, z + c], [x + a, y, z + a]], t, [L, L, L * .8, L * .8], q, 0);
        quad(S, [[x + c, y + 1, z + a], [x + a, y + 1, z + c], [x + a, y, z + c], [x + c, y, z + a]], t, [L, L, L * .8, L * .8], q, 0);
        continue;
      }
      const agua = b === B.agua;
      for (let f = 0; f < 6; f++) {
        const F = lados[f], viz = em(x + F.n[0], y + F.n[1], z + F.n[2]);
        if (agua ? viz : opaco(viz)) continue;
        const p = [], luz = [], s = [], topoLivre = agua && em(x, y + 1, z) !== B.agua;
        for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
          const v = [x + F.o[0] + F.u[0] * i + F.v[0] * j, y + F.o[1] + F.u[1] * i + F.v[1] * j, z + F.o[2] + F.u[2] * i + F.v[2] * j];
          const su = i ? 1 : -1, sv = j ? 1 : -1, base = [x + F.n[0], y + F.n[1], z + F.n[2]];
          const o1 = opaco(em(base[0] + F.u[0] * su, base[1] + F.u[1] * su, base[2] + F.u[2] * su)), o2 = opaco(em(base[0] + F.v[0] * sv, base[1] + F.v[1] * sv, base[2] + F.v[2] * sv));
          const o3 = opaco(em(base[0] + F.u[0] * su + F.v[0] * sv, base[1] + F.u[1] * su + F.v[1] * sv, base[2] + F.u[2] * su + F.v[2] * sv));
          const oc = o1 && o2 ? 3 : (o1 ? 1 : 0) + (o2 ? 1 : 0) + (o3 ? 1 : 0);
          luz.push(F.k * (agua ? 1 : 1 - oc * .15));
          const dir = F.n[0] * sol[0] + F.n[1] * sol[1] + F.n[2] * sol[2];
          s.push(agua ? 1 : dir <= 0 ? 0 : 1 - naSombra(v[0] + F.n[0] * .06 + (x + .5 - v[0]) * .12, v[1] + F.n[1] * .06 + (y + .5 - v[1]) * .12, v[2] + F.n[2] * .06 + (z + .5 - v[2]) * .12));
          if (topoLivre && v[1] === y + 1) v[1] -= .14;
          p.push(v);
        }
        quad(agua ? A : S, p, caras[b][f === 0 ? 0 : f === 1 ? 2 : 1], luz, s, agua ? (f === 0 ? 1 : 2) : 0);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufSolido); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(S), gl.STATIC_DRAW); nSolido = S.length / 8;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufAgua); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.STATIC_DRAW); nAgua = A.length / 8;
  }

  // ---------- bichos feitos de caixas ----------
  function caixa(out, m, x, y, z, w, h, d, t, frente) {
    const P = (a, b, c) => m([x + a * w, y + b * h, z + c * d]);
    const f = (p, k, tt) => quad(out, p, tt, [k, k, k, k], [k > .75 ? 1 : 0, k > .75 ? 1 : 0, k > .75 ? 1 : 0, k > .75 ? 1 : 0], 0);
    f([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], 1, t); f([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], .6, t);
    f([P(1, 1, 0), P(1, 1, 1), P(1, 0, 1), P(1, 0, 0)], .9, frente ?? t); f([P(0, 1, 0), P(0, 1, 1), P(0, 0, 1), P(0, 0, 0)], .72, t);
    f([P(0, 1, 1), P(1, 1, 1), P(1, 0, 1), P(0, 0, 1)], .84, t); f([P(0, 1, 0), P(1, 1, 0), P(1, 0, 0), P(0, 0, 0)], .7, t);
  }
  const gira = (ox, oy, oz, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return p => [ox + p[0] * c + p[2] * s, oy + p[1], oz - p[0] * s + p[2] * c]; };
  const pend = (m, ox, oy, a) => { const c = Math.cos(a), s = Math.sin(a); return p => { const x = p[0] - ox, y = p[1] - oy; return m([ox + x * c - y * s, oy + x * s + y * c, p[2]]); }; };
  let nBicho = 0;
  function bichos(t) {
    const o = [];
    // javali anda de um lado para o outro na frente da casa
    const ciclo = 14, k = (t % ciclo) / ciclo, vai = k < .5, q = vai ? k * 2 : 2 - k * 2, x = 3.6 + q * 5.2, vira = Math.min(1, Math.min(k % .5, .5 - k % .5) * 24);
    let xi = Math.floor(x), y = CH + 2; const zj = 18.2; while (y > 2 && !opaco(em(xi, y - 1, Math.floor(zj)))) y--;
    const m = gira(x, y, zj, (vai ? 0 : Math.PI) + (1 - vira) * 1.2), pa = Math.sin(t * 7) * .45, bal = Math.abs(Math.sin(t * 7)) * .04;
    const mb = p => m([p[0], p[1] + bal, p[2]]);
caixa(o, mb, -1.25, .42, -.4, .95, .62, .8, T.formiga); caixa(o, mb, -.34, .46, -.24, .62, .42, .48, T.formiga); caixa(o, mb, .24, .44, -.32, .6, .54, .64, T.formiga, T.formigaOlho);
    caixa(o, mb, .8, .46, -.26, .24, .1, .1, T.tira); caixa(o, mb, .8, .46, .16, .24, .1, .1, T.tira);
    caixa(o, mb, .7, .94, -.22, .08, .36, .07, T.formiga); caixa(o, mb, .7, .94, .15, .08, .36, .07, T.formiga); caixa(o, mb, .72, 1.24, -.22, .3, .07, .07, T.formiga); caixa(o, mb, .72, 1.24, .15, .3, .07, .07, T.formiga);
    [-.3, -.04, .22].forEach((x, i) => [-1, 1].forEach(l => { const a = (i % 2 ? 1 : -1) * l * pa * .8, p = pend(m, x, .6, a); caixa(o, p, x - .04, .5, l > 0 ? .24 : -.72, .1, .1, .48, T.formiga); caixa(o, p, x - .04, 0, l > 0 ? .64 : -.74, .1, .58, .1, T.formiga); }));
    // morador ao lado da horta
    const v = gira(12.1, CH + 2, 9.4, -.9 + Math.sin(t * .5) * .25), br = Math.sin(t * 1.6) * .12;
    let yv = CH + 3; while (yv > 2 && !opaco(em(12, yv - 1, 9))) yv--;
    const mv = p => { const r = v(p); r[1] += yv - CH - 2; return r; };
    caixa(o, mv, -.14, 0, -.26, .28, .3, .24, T.bota); caixa(o, mv, -.14, 0, .02, .28, .3, .24, T.bota); caixa(o, mv, -.14, .3, -.26, .28, .42, .52, T.macacao); caixa(o, mv, -.17, .7, -.3, .34, .72, .6, T.macacao);
    caixa(o, pend(mv, 0, 1.36, br), -.12, .74, -.52, .24, .66, .22, T.listra); caixa(o, pend(mv, 0, 1.36, -br), -.12, .74, .3, .24, .66, .22, T.listra);
    caixa(o, mv, -.26, 1.42, -.27, .52, .52, .54, T.pele, T.cara); caixa(o, mv, -.44, 1.86, -.45, .88, .08, .9, T.palha); caixa(o, mv, -.28, 1.94, -.29, .56, .22, .58, T.palha);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufBicho); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW); nBicho = o.length / 8;
  }

  // ---------- programas ----------
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p;
  };
  const P1 = prog(`attribute vec3 p;attribute vec2 uv;attribute vec3 l;uniform mat4 m;uniform mediump float t;varying vec2 U;varying vec2 L;varying float K;varying float D;
    void main(){vec3 q=p;U=uv;L=l.xy;K=l.z;if(l.z>.5&&l.z<1.5)q.y+=sin(p.x*1.3+t*1.6)*.05+cos(p.z*1.7+t*1.2)*.05;D=p.y;gl_Position=m*vec4(q,1.);}`,
    `precision mediump float;varying vec2 U;varying vec2 L;varying float K;varying float D;uniform sampler2D s;uniform vec3 a,b;uniform float t,ch;
    void main(){vec2 u=U;if(K>1.5){vec2 o=floor(U*8.);vec2 f=fract(U*8.);f.y=fract(f.y-t*.9);u=(o+clamp(f,.02,.98))/8.;}
    vec4 c=texture2D(s,u);if(c.a<.5)discard;vec3 r=c.rgb*mix(b,a,L.y)*L.x;float al=1.;
    if(K>.5){al=K>1.5?.86*smoothstep(ch-8.,ch-4.,D):.84;}gl_FragColor=vec4(r*al,al);}`);
  const P2 = prog(`attribute vec4 p;attribute vec4 c;uniform mat4 m;uniform float e;varying vec4 C;void main(){C=c;gl_Position=m*vec4(p.xyz,1.);gl_PointSize=p.w*e/gl_Position.w;}`,
    `precision mediump float;varying vec4 C;void main(){gl_FragColor=vec4(C.rgb*C.a,C.a);}`);
  const loc = (p, a, u) => Object.assign({}, ...a.map(n => ({ [n]: gl.getAttribLocation(p, n) })), ...u.map(n => ({ ['$' + n]: gl.getUniformLocation(p, n) })));
  const L1 = loc(P1, ['p', 'uv', 'l'], ['m', 't', 'a', 'b', 'ch']), L2 = loc(P2, ['p', 'c'], ['m', 'e']);

  // ---------- câmera ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  const cam = { ang: .74, alvo: .74, incl: .27, dist: 34 };
  const alvo = [M, CH + .4, M];
  let base, vp, fov = .86;
  function camera() {
    const asp = canvas.width / canvas.height;
    cam.dist = asp > 1.15 ? 29.5 : Math.max(27.5, 26 / asp); alvo[1] = CH + (asp > 1.15 ? 1.6 : 1.2);
    const s = Math.sin(cam.ang), c = Math.cos(cam.ang), ci = Math.cos(cam.incl), si = Math.sin(cam.incl);
    const f = [-s * ci, -si, -c * ci], r = [c, 0, -s], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const e = alvo.map((a, i) => a - f[i] * cam.dist), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    base = { e, f, r, u, asp };
    const V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]);
    const q = 1 / Math.tan(fov / 2), n = 8, F = 110;
    vp = mul(new Float32Array([q / asp, 0, 0, 0, 0, q, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]), V);
  }

  // ---------- partículas ----------
  let cacos = [];
  const clima = Array.from({ length: 150 }, () => [rnd() * N, rnd() * 17, rnd() * N, rnd()]);
  const cores = { 1: '#6d5023', 2: '#6d5023', 3: '#8b8e84', 4: '#777759', 5: '#e6bf5c', 6: '#b57a35', 7: '#6a4627', 8: '#3f8f2a', 9: '#c33a28', 10: '#2f7a4b', 11: '#4f3515', 12: '#c9a22c', 13: '#e2453a', 14: '#6fb02f', 15: '#ffd84a', 17: '#ffdf8a', 18: '#7b4a22', 19: '#8fae35', 20: '#24633c', 21: '#7b4a22', 22: '#c9812f', 23: '#d65f8e', 24: '#ffd23a', 25: '#3f6fe0' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  function pontos(t, dt) {
    const o = [];
    cacos = cacos.filter(c => (c.v[1] -= 16 * dt, c.p = c.p.map((a, i) => a + c.v[i] * dt), (c.t -= dt) > 0));
    for (const c of cacos) o.push(...c.p, c.s, ...c.c, 1);
    const tipo = estacao === 'inverno' ? 1 : estacao === 'primavera' ? 2 : estacao === 'outono' ? 3 : 0;
    if (tipo) for (const [x, y, z, k] of clima) {
      if (tipo === 3 && k > .3) continue;
      const vel = tipo === 2 ? 15 : tipo === 1 ? 1.6 : 1.1, Y = CH + 1 + ((y - t * vel * (.7 + k * .5)) % 17 + 17) % 17;
      const X = x + (tipo === 2 ? 0 : Math.sin(t * .8 + k * 9) * .8), Z = z + (tipo === 2 ? 0 : Math.cos(t * .6 + k * 7) * .8);
      if (Math.hypot(X - M, Z - M) > 10.5) continue;
      if (opaco(em(Math.floor(X), Math.floor(Y), Math.floor(Z)))) continue;
      if (tipo === 2) for (let i = 0; i < 5; i++) o.push(X, Y + i * .13, Z, .07, .86, .95, 1, .8);
      else o.push(X, Y, Z, tipo === 1 ? .16 : .2, ...(tipo === 1 ? [1, 1, 1] : k > .15 ? [.85, .45, .15] : [.75, .33, .1]), 1);
    }
    return o;
  }

  // ---------- a mão do jogador, como no jogo ----------
  let golpe = 0;
  const bufMao = gl.createBuffer();
  function mao(t) {
    const o = [], g = golpe > 0 ? Math.sin((1 - golpe) * Math.PI) : 0, bal = calmo ? 0 : Math.sin(t * 1.7) * .035;
    const asp = canvas.width / canvas.height, largo = asp > 1.15, X = largo ? asp * .80 : asp * .86, Y = largo ? -.98 : -.78;
    const rot = (p, a, b, c) => { let [x, y, z] = p, q; q = y * Math.cos(a) - z * Math.sin(a); z = y * Math.sin(a) + z * Math.cos(a); y = q; q = x * Math.cos(b) + z * Math.sin(b); z = -x * Math.sin(b) + z * Math.cos(b); x = q; q = x * Math.cos(c) - y * Math.sin(c); y = x * Math.sin(c) + y * Math.cos(c); return [q, y, z]; };
    const E = largo ? .7 : .66, m = p => { const q = rot(p, -.12 - g * .12, .34, .2 + g * .06); return [q[0] * E + X * 1.02, q[1] * E + Y + (largo ? -.02 : .06) + bal - g * .05, q[2] * E - 3.2 + g * .12]; };
caixa(o, m, -.2, -1.1, -.2, .4, .9, .4, T.manga); caixa(o, m, -.21, -.24, -.21, .42, .14, .42, T.punho); caixa(o, m, -.17, -.1, -.17, .34, .42, .34, T.pele);
    caixa(o, m, -.07, .22, -.09, .14, .42, .16, T.viga); caixa(o, m, -.34, .58, -.09, .68, .13, .16, T.viga); caixa(o, m, -.42, .62, -.09, .14, .62, .16, T.viga); caixa(o, m, .28, .62, -.09, .14, .62, .16, T.viga);
    caixa(o, m, -.44, 1.02, -.11, .18, .13, .2, T.tira); caixa(o, m, .26, 1.02, -.11, .18, .13, .2, T.tira);
    const px = .42 * (1 - g); caixa(o, m, -.36, 1.05, -.05, .3, .07, .1 + px, T.tira); caixa(o, m, .06, 1.05, -.05, .3, .07, .1 + px, T.tira);
    if (golpe < .3) caixa(o, m, -.13, .96, px - .12, .26, .24, .26, T.pedra);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufMao); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW);
    const k = 1 / Math.tan(.36), n = .5, F = 12;
    gl.uniformMatrix4fv(L1.$m, false, new Float32Array([k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]));
    liga1(bufMao); gl.drawArrays(gl.TRIANGLES, 0, o.length / 8);
  }

  // ---------- desenho ----------
  const liga1 = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(L1.p, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(L1.uv, 2, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(L1.l, 3, gl.FLOAT, false, 32, 20); };
  function medida() {
    const d = Math.min(devicePixelRatio || 1, 1.75), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
  }
  function desenha(t, dt) {
    medida(); camera(); bichos(t);
    const E = estacoes[estacao];
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(P1); gl.bindTexture(gl.TEXTURE_2D, tex); [L1.p, L1.uv, L1.l].forEach(a => gl.enableVertexAttribArray(a));
    gl.uniformMatrix4fv(L1.$m, false, vp); gl.uniform1f(L1.$t, t % 1000); gl.uniform1f(L1.$ch, CH); gl.uniform3fv(L1.$a, E.luz); gl.uniform3fv(L1.$b, E.sombra);
    liga1(bufSolido); gl.drawArrays(gl.TRIANGLES, 0, nSolido);
    liga1(bufBicho); gl.drawArrays(gl.TRIANGLES, 0, nBicho);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    liga1(bufAgua); gl.drawArrays(gl.TRIANGLES, 0, nAgua); gl.depthMask(true);
    const o = pontos(t, dt);
    if (o.length) {
      gl.useProgram(P2); gl.disableVertexAttribArray(L1.l);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPontos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(L2.p); gl.enableVertexAttribArray(L2.c);
      gl.vertexAttribPointer(L2.p, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(L2.c, 4, gl.FLOAT, false, 32, 16);
      gl.uniformMatrix4fv(L2.$m, false, vp); gl.uniform1f(L2.$e, canvas.height / Math.tan(fov / 2) / 2 * 1.9); gl.drawArrays(gl.POINTS, 0, o.length / 8);
    }
    golpe = Math.max(0, golpe - dt * 3.4);
    gl.useProgram(P1); [L1.p, L1.uv, L1.l].forEach(a => gl.enableVertexAttribArray(a)); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); mao(t);
  }

  // ---------- laço: 30 quadros por segundo, só com a ilha na tela ----------
  let visivel = true, antes = 0, tempo = 0, pedido = 0, arrasta = null, cresce = 0;
  function passo(agora) {
    pedido = 0;
    if (!visivel || document.hidden) return;
    const dt = Math.min(.06, (agora - antes) / 1000);
    if (dt >= .03 || !antes) {
      antes = agora; tempo += dt;
      if (!arrasta) cam.alvo += dt * .045;
      cam.ang += (cam.alvo - cam.ang) * .16;
      if (estacao === 'primavera' && fase < 3 && (cresce += dt) > 1.6) { cresce = 0; fase++; malha(); }
      desenha(tempo, dt);
    }
    pedido = requestAnimationFrame(passo);
  }
  const acorda = () => { if (calmo) { cam.ang = cam.alvo; cacos = []; desenha(tempo, 0); } else if (!pedido) { antes = 0; pedido = requestAnimationFrame(passo); } };
  new IntersectionObserver(e => { visivel = e[0].isIntersecting; if (visivel) acorda(); }).observe(canvas);
  document.addEventListener('visibilitychange', acorda); addEventListener('resize', acorda);

  // ---------- toque: quebrar e girar ----------
  function quebra(cx, cy, ja) {
    const R = canvas.getBoundingClientRect(), nx = (cx - R.left) / R.width * 2 - 1, ny = 1 - (cy - R.top) / R.height * 2, k = Math.tan(fov / 2);
    const d = base.f.map((a, i) => a + base.r[i] * nx * k * base.asp + base.u[i] * ny * k), l = Math.hypot(...d), v = d.map(a => a / l);
    const p = base.e.map(Math.floor), st = v.map(Math.sign), tD = v.map(a => Math.abs(1 / a)), tM = v.map((a, i) => (a > 0 ? p[i] + 1 - base.e[i] : base.e[i] - p[i]) * tD[i]);
    for (let n = 0; n < 220; n++) {
      const b = em(...p);
      if (b && b !== B.agua && !calmo && !ja) {
        const de = base.e.map((a, i) => a + base.f[i] * 9 + base.r[i] * 3.2 * Math.min(1, base.asp) - base.u[i] * 2.2), al = p.map(a => a + .5), T0 = .17;
        cacos.push({ p: de, v: al.map((a, i) => (a - de[i]) / T0 + (i === 1 ? 8 * T0 : 0)), s: .34, c: [.62, .64, .6], t: T0 });
        golpe = 1; acorda(); setTimeout(() => quebra(cx, cy, true), T0 * 1000); return true;
      }
      if (b && b !== B.agua) {
        g[id(...p)] = 0; const acima = em(p[0], p[1] + 1, p[2]); if (acima in cruz) g[id(p[0], p[1] + 1, p[2])] = 0;
        const cor = rgb(cores[b] || '#888888');
        if (!calmo) for (let i = 0; i < 16; i++) { const e = .8 + rnd() * .4; cacos.push({ p: p.map(a => a + .2 + rnd() * .6), v: [(rnd() - .5) * 6, 3 + rnd() * 4, (rnd() - .5) * 6], s: .12 + rnd() * .16, c: cor.map(a => a * e), t: .9 }); }
        malha(); acorda(); canvas.dispatchEvent(new CustomEvent('quebrou')); return true;
      }
      const i = tM[0] < tM[1] ? (tM[0] < tM[2] ? 0 : 2) : (tM[1] < tM[2] ? 1 : 2); p[i] += st[i]; tM[i] += tD[i];
    }
    return false;
  }
  canvas.addEventListener('pointerdown', e => { arrasta = { x: e.clientX, y: e.clientY, a: cam.alvo, andou: 0 }; });
  addEventListener('pointermove', e => { if (!arrasta) return; const dx = e.clientX - arrasta.x; arrasta.andou = Math.max(arrasta.andou, Math.abs(dx), Math.abs(e.clientY - arrasta.y)); if (arrasta.andou > 8) { cam.alvo = arrasta.a - dx * .009; if (calmo) acorda(); } });
  addEventListener('pointerup', e => { if (arrasta && arrasta.andou <= 8 && e.target === canvas) quebra(e.clientX, e.clientY); arrasta = null; });
  addEventListener('pointercancel', () => { arrasta = null; });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (k) { e.preventDefault(); cam.alvo += k; acorda(); } });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); visivel = false; canvas.classList.remove('viva'); });

  window.ilha = {
    estacao(nome) { estacao = nome; fase = nome === 'primavera' ? (calmo ? 2 : 0) : nome === 'inverno' ? 0 : nome === 'verao' ? 2 : 3; cresce = 0; pintaAtlas(); malha(); acorda(); },
    refaz() { criaMundo(); malha(); acorda(); }
  };
  criaMundo(); window.ilha.estacao('verao'); desenha(0, 0);
  canvas.classList.add('viva');
})();
