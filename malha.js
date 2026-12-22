// Uma única malha de 30 x 30 nós. Ela é rede, tarrafa, planilha e mar: só muda a posição de cada nó.
window.Malha = tela => {
  const N = 30, c = tela.getContext('2d'), X = new Float32Array(N * N), Y = new Float32Array(N * N), TAU = Math.PI * 2;
  const area = { balanca: { x: 0, y: 0, w: 100, h: 100 }, colunas: { x: 0, y: 0, w: 100, h: 100 }, atrio: { x: 0, y: 0 }, caduceu: { x: 0, y: 0, w: 100, h: 100 }, calc: { x: 0, y: 0, w: 100, h: 100 } }; let ang = 0;
  // Balança: dois pratos feitos de rede (nós 0 a 9 e 20 a 29) e a haste no meio.
  function eixo() { const a = area.balanca, R = Math.min(a.w * .34, a.h * .62), bag = Math.min(R * .62, a.w * .16), alt = Math.min(a.h * .56, R * 1.5), topo = a.y + Math.max(26, (a.h - alt * 1.62) / 2 + R * .12); return { cx: a.x + a.w / 2, topo, R, bag, alt, base: Math.min(a.y + a.h - 14, topo + alt * 1.55) }; }
  // Caduceu: serpentes nos nós 0 a 9 e 20 a 29, bastão no meio. As asas e as cabeças são desenhadas por cima.
  function bastao() { const a = area.caduceu, h = Math.min(a.h, a.w * 1.18); return { cx: a.x + a.w / 2, y: a.y + (a.h - h) / 2, h }; }
  function serpente(s, v, t) { const b = bastao(), A = b.h * (.155 - .115 * v), a = Math.PI * (.62 + 2.9 * v) + Math.sin(t * .9 + v * 4) * .1; return [b.cx + s * Math.sin(a) * A, b.y + b.h * (.31 + .63 * v)]; }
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
    caduceu(i, j, t) { const b = bastao(), v = j / (N - 1); if (i >= 10 && i < 20) { P[0] = b.cx + (i - 14.5) / 4.5 * b.h * (.016 - .006 * v); P[1] = b.y + b.h * (.07 + .92 * v); return; }
      const s = i < 10 ? -1 : 1, u = ((i % 10) / 9 - .5) * 2, p = serpente(s, v, t), q = serpente(s, v + .01, t), dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, g = b.h * .027 * (1 - .8 * v * v); P[0] = p[0] - dy / d * u * g; P[1] = p[1] + dx / d * u * g; },
    // Túnel em perspectiva que continua as linhas do prédio da foto.
    atrio(i, j, t) { const a = area.atrio, u = i / (N - 1) * 4, l = Math.floor(u) % 4, k = u % 1, L = Math.max(W, H) * .95, px = l === 0 ? k * 2 - 1 : l === 1 ? 1 : l === 2 ? 1 - k * 2 : -1, py = l === 0 ? -1 : l === 1 ? k * 2 - 1 : l === 2 ? 1 : 1 - k * 2, z = j - (t * .55) % 1, e = 1.7 / (1 + Math.max(0, z) * .34); P[0] = a.x + px * L * e; P[1] = a.y + py * L * .8 * e; },
    colunas(i, j) { const c = templo(), g = Math.floor(i / 5), v = j / (N - 1), lc = c.w * .052, abre = v < .07 || v > .93 ? 1.35 : 1 - .1 * Math.sin(v * Math.PI) + .1 * v; P[0] = c.cx + (g - 2.5) * c.w * .172 + ((i % 5) - 2) / 2 * lc * abre; P[1] = c.y + (c.base - c.y) * v; },
    roda(i, j, t) { const v = j / (N - 1), a = i / (N - 1) * TAU + v * .6 + t * .02, r = Math.hypot(W, H) * (.17 + .4 * v); P[0] = W / 2 + Math.cos(a) * r; P[1] = H * .52 + Math.sin(a) * r; }
  };
  function pos(f, i, j, t) { formas[f](i, j, t); }
  // Travessão, ganchos e nomes da balança; frontão e degraus do fórum.
  function traco(pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  function detalhes(E, wb, wc, wd) {
    if (wd > .02) { const b = bastao(), h = b.h, k = wd * wd; c.globalAlpha = k; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#8c1230'; c.lineWidth = Math.max(2, h * .006); const bate = Math.sin(E.t * 1.4) * .035;
      for (const s of [-1, 1]) for (let n = 4; n >= 0; n--) { const w = h * (.46 - n * .068) * (.4 + .6 * k), y0 = b.y + h * (.135 + n * .022), yp = b.y + h * (.02 + n * .052 - bate * (1 - n * .15)); c.fillStyle = n % 2 ? '#f2c65f' : '#f58bbd'; c.beginPath(); c.moveTo(b.cx + s * h * .012, y0); c.quadraticCurveTo(b.cx + s * w * .55, yp - h * .045, b.cx + s * w, yp); c.quadraticCurveTo(b.cx + s * w * .72, yp + h * .085, b.cx + s * h * .012, y0 + h * .045); c.closePath(); c.fill(); c.stroke(); }
      c.fillStyle = '#8c1230'; c.beginPath(); c.arc(b.cx, b.y + h * .062, h * .034, 0, TAU); c.fill();
      for (const s of [-1, 1]) { const p = serpente(s, 0, E.t); c.save(); c.translate(p[0], p[1] - h * .012); c.scale(s, 1); c.fillStyle = '#c2247a'; c.beginPath(); c.moveTo(h * .032, h * .03); c.quadraticCurveTo(h * .045, -h * .03, 0, -h * .03); c.quadraticCurveTo(-h * .05, -h * .025, -h * .062, h * .004); c.quadraticCurveTo(-h * .03, h * .02, -h * .024, h * .03); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-h * .012, -h * .008, h * .0065, 0, TAU); c.fill(); c.restore(); } }
    if (wb > .02) { const b = eixo(), k = wb * wb, dx = Math.cos(ang) * b.R, dy = Math.sin(ang) * b.R; c.globalAlpha = k; c.strokeStyle = c.fillStyle = '#f2c65f'; c.lineCap = 'round'; c.lineWidth = Math.max(5, b.R * .035); c.beginPath(); c.moveTo(b.cx - dx, b.topo - dy); c.quadraticCurveTo(b.cx, b.topo - b.R * .13, b.cx + dx, b.topo + dy); c.stroke(); c.beginPath(); c.arc(b.cx, b.topo - b.R * .07, b.R * .055, 0, TAU); c.arc(b.cx - dx, b.topo - dy, b.R * .03, 0, TAU); c.arc(b.cx + dx, b.topo + dy, b.R * .03, 0, TAU); c.fill(); c.fillRect(b.cx - b.R * .42, b.base, b.R * .84, Math.max(5, b.R * .035));
      // No prato dos números, uma calculadora; no das leis, um livro.
      for (const s of [-1, 1]) { const g = b.bag * .5, x = b.cx + s * dx + ang * 26, y = b.topo + s * dy + b.alt * .62 - g * .42; c.save(); c.translate(x, y); c.rotate(ang * .5); c.fillStyle = '#fff'; if (s < 0) { c.fillRect(-g * .5, -g * .7, g, g * 1.4); c.fillStyle = '#8c1230'; c.fillRect(-g * .36, -g * .54, g * .72, g * .3); for (let n = 0; n < 9; n++) c.fillRect(g * (-.36 + (n % 3) * .27), g * (-.08 + Math.floor(n / 3) * .24), g * .18, g * .15); } else { c.fillRect(-g * .55, -g * .7, g * 1.1, g * 1.4); c.fillStyle = '#f2c65f'; c.fillRect(-g * .55, -g * .7, g * .16, g * 1.4); c.fillStyle = '#8c1230'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${g * .95}px Titulo,serif`; c.fillText('§', g * .08, 0); c.textBaseline = 'alphabetic'; } c.restore(); }
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `${Math.max(16, Math.min(30, b.R * .115))}px Titulo,serif`; const ty = b.alt * .62 + b.bag * .5 + Math.max(24, b.R * .16); c.fillText('números', b.cx - dx + ang * 26, b.topo - dy + ty); c.fillText('leis', b.cx + dx + ang * 26, b.topo + dy + ty); }
    if (wc > .02) { const q = templo(), k = wc * wc, l = q.w / 2, hf = q.w * .17, y = q.y - q.w * .035; c.globalAlpha = k; c.strokeStyle = c.fillStyle = '#8c1230'; c.lineJoin = 'miter'; c.lineWidth = Math.max(4, q.w * .011); traco([[q.cx - l * k, y], [q.cx + l * k, y]]); traco([[q.cx - l, y - 1], [q.cx - l + l * k, y - hf * k], [q.cx, y - hf * k]]); traco([[q.cx + l, y - 1], [q.cx + l - l * k, y - hf * k], [q.cx, y - hf * k]]); c.fillRect(q.cx - l * k, q.y - q.w * .022, l * 2 * k, q.w * .012); for (let i = 0; i < 3; i++) { const m = l * (1 + i * .05) * k; c.fillRect(q.cx - m, q.base + q.w * (.012 + i * .026), m * 2, q.w * .012); } }
    c.globalAlpha = 1;
  }
  // Calculadora com quinze teclas: treze caem, duas ficam (a última incompleta). O visor acompanha.
  const TECLAS = '789÷%456×−123+=';
  function calculadora(E) {
    const a = area.calc, v = suave(lim(E.entra * 1.4)), p = a.w * .045, vis = a.h * .24, lx = (a.w - p) / 5, ly = (a.h - vis - p * 2) / 3, falta = Math.round(15 - 13 * lim(E.cai * 1.25));
    c.save(); c.globalAlpha = v; c.translate(0, (1 - v) * H * .15);
    c.fillStyle = '#5b4459'; c.beginPath(); c.roundRect(a.x, a.y, a.w, a.h, p * .8); c.fill();
    c.fillStyle = '#d9e8c4'; c.fillRect(a.x + p, a.y + p, a.w - p * 2, vis - p * .4);
    const txt = falta > 2 ? `${falta} milhões` : 'menos de 2 milhões'; let f = vis * .5; c.font = `700 ${f}px Texto,sans-serif`; const lt = c.measureText(txt).width, mx = a.w - p * 4; if (lt > mx) { f *= mx / lt; c.font = `700 ${f}px Texto,sans-serif`; }
    c.fillStyle = '#2a1f2b'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(txt, a.x + a.w - p * 2, a.y + p + (vis - p * .4) / 2);
    c.textAlign = 'center';
    for (let k = 0; k < 15; k++) { const w = lx - p, h = ly - p * .8; c.fillStyle = '#463345'; c.fillRect(a.x + p + (k % 5) * lx, a.y + vis + p * 1.6 + Math.floor(k / 5) * ly, w, h); }
    for (let k = 0; k < 15; k++) {
      const col = k % 5, lin = Math.floor(k / 5), fica = k >= 13, cai = fica ? 0 : lim(E.cai * 1.55 - ((k * 7) % 13) * .045), g = cai * cai, w = lx - p, h = ly - p * .8, parte = k === 14 ? .72 : 1;
      c.save(); c.translate(a.x + p + col * lx + w / 2, a.y + vis + p * 1.6 + lin * ly + h / 2 + g * H * 1.25); c.rotate((k % 2 ? 1 : -1) * g * (1 + k % 3 * .5));
      c.fillStyle = '#8f1a31'; c.fillRect(-w / 2, -h / 2, w * parte, h); c.fillStyle = '#d8304a'; c.fillRect(-w / 2, -h / 2, w * parte, h * .9);
      c.fillStyle = '#fff'; c.font = `700 ${Math.min(w, h) * .56}px Texto,sans-serif`; c.fillText(TECLAS[k], -w / 2 + w * parte / 2, -h * .02); c.restore();
    }
    c.textBaseline = 'alphabetic'; c.restore();
  }
  return {
    tamanho(w, h, d) { W = w; H = h; tela.width = w * d; tela.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); },
    foto(f) { foto = f; }, horizonte(y) { hz = y; }, area(n, a) { area[n] = a; }, templo,
    desenhar(E) {
      c.clearRect(0, 0, W, H); ang = E.ang; const peso = f => E.de === f && E.para === f ? 1 : E.de === f ? lim(1 - E.f * 1.8) : E.para === f ? lim(E.f * 1.8 - .8) : 0, wb = peso('balanca'), wc = peso('colunas'), wd = peso('caduceu');
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const n = j * N + i; pos(E.de, i, j, E.t); let x = P[0], y = P[1];
        if (E.f > 0 && E.de !== E.para) { const m = suave(lim(E.f * 1.6 - (i + j) / (2 * N - 2) * .6)); if (m > 0) { pos(E.para, i, j, E.t); x += (P[0] - x) * m; y += (P[1] - y) * m; } }
        if (E.forca > .01) { const dx = x - E.mx, dy = y - E.my, d = Math.hypot(dx, dy) + .01, k = E.forca * 58 * Math.exp(-d * d / 26000); x += dx / d * k; y += dy / d * k; }
        X[n] = x; Y[n] = y;
      }
      c.globalAlpha = E.alfa; c.strokeStyle = E.linha; c.lineWidth = E.grossura; c.lineJoin = 'round'; c.beginPath();
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; i && !((wb || wc || wd) && i % 5 === 0) ? c.lineTo(X[n], Y[n]) : c.moveTo(X[n], Y[n]); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const n = j * N + i; j ? c.lineTo(X[n], Y[n]) : c.moveTo(X[n], Y[n]); }
      c.stroke();
      if (wb || wc || wd) for (const [r, a] of [[0, 1 - Math.max(wb, wc, wd)], [5, 1 - wc]]) { if (a <= .01) continue; c.globalAlpha = E.alfa * a; c.beginPath(); for (let j = 0; j < N; j++) for (let i = r || 10; i < N; i += 10) { const n = j * N + i; c.moveTo(X[n - 1], Y[n - 1]); c.lineTo(X[n], Y[n]); } c.stroke(); }
      c.globalAlpha = E.alfa; if (E.sinais > .1) { c.fillStyle = E.corNo; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.round((W < 800 ? 15 : 22) * E.sinais)}px Texto,sans-serif`; for (let n = 0; n < N * N; n++) if (X[n] > -20 && X[n] < W + 20 && Y[n] > 0 && Y[n] < H + 20) c.fillText('+−×÷=%§'[(n * 3 + Math.floor(n / N)) % 7], X[n], Y[n]); c.textBaseline = 'alphabetic'; } else if (E.no > .2) { c.fillStyle = E.corNo; c.beginPath(); for (let n = 0; n < N * N; n++) { const r = E.no * (E.pesos && n >= N * (N - 1) ? 1 + 1.6 * E.pesos : 1); c.moveTo(X[n] + r, Y[n]); c.arc(X[n], Y[n], r, 0, TAU); } c.fill(); }
      c.globalAlpha = 1; if (E.entra > 0) calculadora(E); if (wb || wc || wd) detalhes(E, wb, wc, wd);
    }
  };
};
