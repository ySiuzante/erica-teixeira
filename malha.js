// Uma única malha de 30 x 30 nós. Ela é rede, tarrafa, planilha e mar: só muda a posição de cada nó.
window.Malha = tela => {
  const N = 30, c = tela.getContext('2d'), X = new Float32Array(N * N), Y = new Float32Array(N * N), TAU = Math.PI * 2;
  let W = 1, H = 1, hz = 0, foto = { x: 0, y: 0, r: 100 }, P = [0, 0];
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => t * t * (3 - 2 * t);
  const formas = {
    rede(i, j, t) { const s = (W + H) / (N - 2), x = W / 2 + (i - j) * s / 2, y = H / 2 + (i + j - N + 1) * s / 2; P[0] = x + Math.sin(t * .7 + y * .006 + x * .002) * 9; P[1] = y + Math.sin(t * .9 + x * .005) * 10 + Math.sin(x / W * Math.PI * 3) * 16; },
    tarrafa(i, j, t) { const q = W < 800 ? 4 : 3, v = j === N - 1 ? 1 : Math.floor(j / q) * q / (N - 1), a = i / (N - 1) * TAU + v * .5 + t * .025, r = foto.r + (foto.fora - foto.r) * v; P[0] = foto.x + Math.cos(a) * r * (1 + .012 * Math.sin(t + i)); P[1] = foto.y + Math.sin(a) * r * (1 + .012 * Math.sin(t * 1.2 + i * 2)); },
    planilha(i, j) { P[0] = i / (N - 1) * W; P[1] = j / (N - 1) * H; },
    mar(i, j, t) { const v = j / (N - 1), u = i / (N - 1) - .5, h = Math.min(1, Math.max(W < 800 ? .72 : .66, hz / H)); P[0] = W / 2 + u * W * (1.05 + 2.4 * v); P[1] = H * h + H * (1.08 - h) * v * v + Math.sin(u * 26 + t * 1.1 + v * 8) * (3 + 15 * v) + Math.sin(u * 9 - t * .8 + v * 5) * (2 + 10 * v); },
    roda(i, j, t) { const v = j / (N - 1), a = i / (N - 1) * TAU + v * .6 + t * .02, r = Math.hypot(W, H) * (.17 + .4 * v); P[0] = W / 2 + Math.cos(a) * r; P[1] = H * .52 + Math.sin(a) * r; }
  };
  function pos(f, i, j, t) { formas[f](i, j, t); }
  // Quinze quadros presos às casas da planilha; treze caem, dois ficam (o último incompleto).
  function quadros(E) {
    const cel = W < 800, cw = W / (N - 1), ch = H / (N - 1), lar = cel ? (W - 40) / 5 : Math.min(W * .4 / 5, H * .19), nx = Math.max(1, Math.floor(lar / cw)), ny = Math.max(1, Math.round(nx * cw / ch * (cel ? .8 : 1.25)));
    const i0 = cel ? Math.round((N - 1 - nx * 5) / 2) : N - 2 - nx * 5, j0 = cel ? N - 2 - ny * 3 : Math.round((N - 1 - ny * 3) / 2) + 1;
    for (let k = 0; k < 15; k++) {
      const col = k % 5, lin = Math.floor(k / 5), fica = k >= 13, ordem = (k * 7) % 13;
      const entra = suave(lim(E.entra * 1.7 - (col + lin) * .1)); if (!entra) continue;
      const cai = fica ? 0 : lim(E.cai * 1.55 - ordem * .045), g = cai * cai;
      const w = nx * cw - 7, h = ny * ch - 7, parte = k === 14 ? .72 : 1, x = (i0 + col * nx) * cw + 3.5, y = (j0 + lin * ny) * ch + 3.5 + g * H * 1.25;
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((k % 2 ? 1 : -1) * g * (1 + k % 3 * .5)); c.scale(entra, entra);
      c.fillStyle = fica ? E.corFica : '#d8304a'; c.fillRect(-w / 2, -h / 2, w * parte, h);
      c.strokeStyle = '#2b202966'; c.lineWidth = 1; c.beginPath(); for (let q = 1; q < nx; q++) { const qx = -w / 2 + w * q / nx; if (qx < -w / 2 + w * parte) { c.moveTo(qx, -h / 2); c.lineTo(qx, h / 2); } } for (let q = 1; q < ny; q++) { c.moveTo(-w / 2, -h / 2 + h * q / ny); c.lineTo(-w / 2 + w * parte, -h / 2 + h * q / ny); } c.stroke(); c.restore();
    }
  }
  return {
    tamanho(w, h, d) { W = w; H = h; tela.width = w * d; tela.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); },
    foto(f) { foto = f; }, horizonte(y) { hz = y; },
    desenhar(E) {
      c.clearRect(0, 0, W, H); if (E.alfa < .01) return;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const n = j * N + i; pos(E.de, i, j, E.t); let x = P[0], y = P[1];
        if (E.f > 0 && E.de !== E.para) { const m = suave(lim(E.f * 1.6 - (i + j) / (2 * N - 2) * .6)); if (m > 0) { pos(E.para, i, j, E.t); x += (P[0] - x) * m; y += (P[1] - y) * m; } }
        if (E.forca > .01) { const dx = x - E.mx, dy = y - E.my, d = Math.hypot(dx, dy) + .01, k = E.forca * 58 * Math.exp(-d * d / 26000); x += dx / d * k; y += dy / d * k; }
        X[n] = x; Y[n] = y;
      }
      c.globalAlpha = E.alfa; c.strokeStyle = E.linha; c.lineWidth = E.grossura; c.lineJoin = 'round'; c.beginPath();
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; i ? c.lineTo(X[n], Y[n]) : c.moveTo(X[n], Y[n]); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const n = j * N + i; j ? c.lineTo(X[n], Y[n]) : c.moveTo(X[n], Y[n]); }
      c.stroke();
      if (E.no > .2) { c.fillStyle = E.corNo; c.beginPath(); for (let n = 0; n < N * N; n++) { const r = E.no * (E.pesos && n >= N * (N - 1) ? 1 + 1.6 * E.pesos : 1); c.moveTo(X[n] + r, Y[n]); c.arc(X[n], Y[n], r, 0, TAU); } c.fill(); }
      c.globalAlpha = 1; if (E.entra > 0) quadros(E);
    }
  };
};
