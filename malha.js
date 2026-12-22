// Uma única malha de 30 x 30 nós. Ela é rede, tarrafa, planilha e mar: só muda a posição de cada nó.
window.Malha = tela => {
  const N = 30, c = tela.getContext('2d'), X = new Float32Array(N * N), Y = new Float32Array(N * N), TAU = Math.PI * 2;
  const area = { balanca: { x: 0, y: 0, w: 100, h: 100 }, colunas: { x: 0, y: 0, w: 100, h: 100 }, atrio: { x: 0, y: 0 } }; let ang = 0;
  // Balança: dois pratos feitos de rede (nós 0 a 9 e 20 a 29) e a haste no meio.
  function eixo() { const a = area.balanca, R = Math.min(a.w * .34, a.h * .62), bag = Math.min(R * .62, a.w * .16), alt = Math.min(a.h * .56, R * 1.5), topo = a.y + Math.max(26, (a.h - alt * 1.62) / 2 + R * .12); return { cx: a.x + a.w / 2, topo, R, bag, alt, base: Math.min(a.y + a.h - 14, topo + alt * 1.55) }; }
  function templo() { const a = area.colunas, w = Math.min(a.w, a.h * 1.35), alt = Math.min(a.h * .62, w * .62), y = a.y + (a.h - alt) / 2 + w * .06; return { cx: a.x + a.w / 2, w, y, base: y + alt }; }
  let W = 1, H = 1, hz = 0, foto = { x: 0, y: 0, r: 100 }, P = [0, 0];
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => t * t * (3 - 2 * t);
  const formas = {
    rede(i, j, t) { const s = (W + H) / (N - 2), x = W / 2 + (i - j) * s / 2, y = H / 2 + (i + j - N + 1) * s / 2; P[0] = x + Math.sin(t * .7 + y * .006 + x * .002) * 9; P[1] = y + Math.sin(t * .9 + x * .005) * 10 + Math.sin(x / W * Math.PI * 3) * 16; },
    tarrafa(i, j, t) { const q = W < 800 ? 4 : 3, v = j === N - 1 ? 1 : Math.floor(j / q) * q / (N - 1), a = i / (N - 1) * TAU + v * .5 + t * .025, r = foto.r + (foto.fora - foto.r) * v; P[0] = foto.x + Math.cos(a) * r * (1 + .012 * Math.sin(t + i)); P[1] = foto.y + Math.sin(a) * r * (1 + .012 * Math.sin(t * 1.2 + i * 2)); },
    planilha(i, j) { P[0] = i / (N - 1) * W; P[1] = j / (N - 1) * H; },
    mar(i, j, t) { const v = j / (N - 1), u = i / (N - 1) - .5, h = Math.min(1, Math.max(W < 800 ? .72 : .66, hz / H)); P[0] = W / 2 + u * W * (1.05 + 2.4 * v); P[1] = H * h + H * (1.08 - h) * v * v + Math.sin(u * 26 + t * 1.1 + v * 8) * (3 + 15 * v) + Math.sin(u * 9 - t * .8 + v * 5) * (2 + 10 * v); },
    balanca(i, j, t) { const b = eixo(), v = j / (N - 1); if (i >= 10 && i < 20) { const u = (i - 14.5) / 4.5, larg = v < .9 ? b.R * .028 : b.R * (.028 + .36 * ((v - .9) / .1) ** 1.6); P[0] = b.cx + u * larg; P[1] = b.topo + (b.base - b.topo) * v; return; }
      const s = i < 10 ? -1 : 1, u = ((i % 10) / 9 - .5) * 2, ex = b.cx + s * Math.cos(ang) * b.R, ey = b.topo + s * Math.sin(ang) * b.R, bal = Math.sin(t * 1.3 + s) * 3 + ang * 26; if (v < .66) { const k = v / .66; P[0] = ex + u * b.bag * k + bal * k; P[1] = ey + b.alt * .62 * k; } else { const k = (v - .66) / .34; P[0] = ex + u * b.bag * Math.cos(k * 1.35) + bal; P[1] = ey + b.alt * .62 + Math.sin(k * 1.57) * b.bag * .5 * (1 - u * u * .45); } },
    // Túnel em perspectiva que continua as linhas do prédio da foto.
    atrio(i, j, t) { const a = area.atrio, u = i / (N - 1) * 4, l = Math.floor(u) % 4, k = u % 1, L = Math.max(W, H) * .95, px = l === 0 ? k * 2 - 1 : l === 1 ? 1 : l === 2 ? 1 - k * 2 : -1, py = l === 0 ? -1 : l === 1 ? k * 2 - 1 : l === 2 ? 1 : 1 - k * 2, z = j - (t * .55) % 1, e = 1.7 / (1 + Math.max(0, z) * .34); P[0] = a.x + px * L * e; P[1] = a.y + py * L * .8 * e; },
    colunas(i, j) { const c = templo(), g = Math.floor(i / 5), v = j / (N - 1), lc = c.w * .052, abre = v < .07 || v > .93 ? 1.35 : 1 - .1 * Math.sin(v * Math.PI) + .1 * v; P[0] = c.cx + (g - 2.5) * c.w * .172 + ((i % 5) - 2) / 2 * lc * abre; P[1] = c.y + (c.base - c.y) * v; },
    roda(i, j, t) { const v = j / (N - 1), a = i / (N - 1) * TAU + v * .6 + t * .02, r = Math.hypot(W, H) * (.17 + .4 * v); P[0] = W / 2 + Math.cos(a) * r; P[1] = H * .52 + Math.sin(a) * r; }
  };
  function pos(f, i, j, t) { formas[f](i, j, t); }
  // Travessão, ganchos e nomes da balança; frontão e degraus do fórum.
  function traco(pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  function detalhes(E, wb, wc) {
    if (wb > .02) { const b = eixo(), k = wb * wb, dx = Math.cos(ang) * b.R, dy = Math.sin(ang) * b.R; c.globalAlpha = k; c.strokeStyle = c.fillStyle = '#f2c65f'; c.lineCap = 'round'; c.lineWidth = Math.max(5, b.R * .035); c.beginPath(); c.moveTo(b.cx - dx, b.topo - dy); c.quadraticCurveTo(b.cx, b.topo - b.R * .13, b.cx + dx, b.topo + dy); c.stroke(); c.beginPath(); c.arc(b.cx, b.topo - b.R * .07, b.R * .055, 0, TAU); c.arc(b.cx - dx, b.topo - dy, b.R * .03, 0, TAU); c.arc(b.cx + dx, b.topo + dy, b.R * .03, 0, TAU); c.fill(); c.fillRect(b.cx - b.R * .42, b.base, b.R * .84, Math.max(5, b.R * .035));
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `${Math.max(16, Math.min(30, b.R * .115))}px Titulo,serif`; const ty = b.alt * .62 + b.bag * .5 + Math.max(24, b.R * .16); c.fillText('números', b.cx - dx + ang * 26, b.topo - dy + ty); c.fillText('leis', b.cx + dx + ang * 26, b.topo + dy + ty); }
    if (wc > .02) { const q = templo(), k = wc * wc, l = q.w / 2, hf = q.w * .17, y = q.y - q.w * .035; c.globalAlpha = k; c.strokeStyle = c.fillStyle = '#8c1230'; c.lineJoin = 'miter'; c.lineWidth = Math.max(4, q.w * .011); traco([[q.cx - l * k, y], [q.cx + l * k, y]]); traco([[q.cx - l, y - 1], [q.cx - l + l * k, y - hf * k], [q.cx, y - hf * k]]); traco([[q.cx + l, y - 1], [q.cx + l - l * k, y - hf * k], [q.cx, y - hf * k]]); c.fillRect(q.cx - l * k, q.y - q.w * .022, l * 2 * k, q.w * .012); for (let i = 0; i < 3; i++) { const m = l * (1 + i * .05) * k; c.fillRect(q.cx - m, q.base + q.w * (.012 + i * .026), m * 2, q.w * .012); } }
    c.globalAlpha = 1;
  }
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
    foto(f) { foto = f; }, horizonte(y) { hz = y; }, area(n, a) { area[n] = a; }, templo,
    desenhar(E) {
      c.clearRect(0, 0, W, H); ang = E.ang; const peso = f => E.de === f && E.para === f ? 1 : E.de === f ? lim(1 - E.f * 1.8) : E.para === f ? lim(E.f * 1.8 - .8) : 0, wb = peso('balanca'), wc = peso('colunas');
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const n = j * N + i; pos(E.de, i, j, E.t); let x = P[0], y = P[1];
        if (E.f > 0 && E.de !== E.para) { const m = suave(lim(E.f * 1.6 - (i + j) / (2 * N - 2) * .6)); if (m > 0) { pos(E.para, i, j, E.t); x += (P[0] - x) * m; y += (P[1] - y) * m; } }
        if (E.forca > .01) { const dx = x - E.mx, dy = y - E.my, d = Math.hypot(dx, dy) + .01, k = E.forca * 58 * Math.exp(-d * d / 26000); x += dx / d * k; y += dy / d * k; }
        X[n] = x; Y[n] = y;
      }
      c.globalAlpha = E.alfa; c.strokeStyle = E.linha; c.lineWidth = E.grossura; c.lineJoin = 'round'; c.beginPath();
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; i && !((wb || wc) && i % 5 === 0) ? c.lineTo(X[n], Y[n]) : c.moveTo(X[n], Y[n]); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const n = j * N + i; j ? c.lineTo(X[n], Y[n]) : c.moveTo(X[n], Y[n]); }
      c.stroke();
      if (wb || wc) for (const [r, a] of [[0, 1 - Math.max(wb, wc)], [5, 1 - wc]]) { if (a <= .01) continue; c.globalAlpha = E.alfa * a; c.beginPath(); for (let j = 0; j < N; j++) for (let i = r || 10; i < N; i += 10) { const n = j * N + i; c.moveTo(X[n - 1], Y[n - 1]); c.lineTo(X[n], Y[n]); } c.stroke(); }
      c.globalAlpha = E.alfa; if (E.no > .2) { c.fillStyle = E.corNo; c.beginPath(); for (let n = 0; n < N * N; n++) { const r = E.no * (E.pesos && n >= N * (N - 1) ? 1 + 1.6 * E.pesos : 1); c.moveTo(X[n] + r, Y[n]); c.arc(X[n], Y[n], r, 0, TAU); } c.fill(); }
      c.globalAlpha = 1; if (E.entra > 0) quadros(E); if (wb || wc) detalhes(E, wb, wc);
    }
  };
};
