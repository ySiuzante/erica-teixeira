(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement, calmo = matchMedia('(prefers-reduced-motion:reduce)');
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), tela = $('#malha'), malha = window.Malha(tela), rola = window.Rolagem(calmo);
  // Um estado por parada: forma da malha, fio, espessura, nó e opacidade.
  const M = [
    { forma: 'rede', linha: [255, 255, 255], g: 2, no: 3.4, cor: [205, 40, 125], a: .8 },
    { forma: 'tarrafa', linha: [255, 255, 255], g: 1.1, no: 1.7, cor: [242, 198, 95], a: .75, pesos: 1 },
    { forma: 'planilha', linha: [190, 168, 194], g: 1, no: 0, cor: [190, 168, 194], a: .4 },
    { forma: 'planilha', linha: [150, 122, 145], g: 1, no: 0, cor: [216, 48, 74], a: .4, entra: 1 },
    { forma: 'planilha', linha: [255, 255, 255], g: 1, no: 0, cor: [255, 255, 255], a: .5, entra: 1, cai: 1 },
    { forma: 'mar', linha: [11, 125, 119], g: 2.2, no: 0, cor: [11, 125, 119], a: 1 },
    { forma: 'rede', linha: [255, 255, 255], g: 2, no: 3.4, cor: [205, 40, 125], a: .45 },
    { forma: 'rede', linha: [245, 139, 189], g: 1.4, no: 2.6, cor: [242, 198, 95], a: .3 },
    { forma: 'rede', linha: [245, 139, 189], g: 1.4, no: 2.6, cor: [242, 198, 95], a: 0 },
    { forma: 'roda', linha: [245, 139, 189], g: 1.6, no: 2.4, cor: [242, 198, 95], a: .9, pesos: 1 }
  ];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a + (b - a) * t, cor = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join()})`;
  const els = $$('[data-parada]'), est = els.map(e => { const s = getComputedStyle(e); return { f: hex(s.getPropertyValue('--f').trim()), t: s.getPropertyValue('--t').trim() }; });
  $$('.cena h1,.cena h2,.divida h2').forEach(h => { const ps = h.innerHTML.trim().split(' '); h.setAttribute('aria-label', h.textContent); h.replaceChildren(...ps.flatMap((p, i) => { const f = document.createElement('span'), d = document.createElement('span'); f.className = 'pal'; f.setAttribute('aria-hidden', 'true'); d.innerHTML = p; d.style.setProperty('--i', i); f.append(d); return i ? [' ', f] : [f]; })); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', h.tagName[1]); });

  let paradas = [], alvo = {}, W, H, dens = Math.min(devicePixelRatio || 1, 1.5);
  function medir() {
    W = raiz.clientWidth; H = innerHeight; malha.tamanho(W, H, dens); const fim = raiz.scrollHeight - H;
    paradas = els.map(e => { if (e.classList.contains('fala')) { const s = e.closest('section'), t = s.offsetTop + (e.classList.contains('depois') ? s.offsetHeight - H : 0); return [Math.round(t), Math.round(t)]; } return [Math.min(fim, e.offsetTop), Math.min(fim, Math.max(e.offsetTop, e.offsetTop + e.offsetHeight - H))]; });
    rola.definir(paradas); $$('main>section').forEach(s => { alvo[s.id] = s.offsetTop; });
    const f = $('.mar'), r = f.offsetWidth / 2, x = f.offsetLeft + r, y = f.offsetTop + r; malha.foto({ x, y, r: r + 5, fora: Math.min(r * 1.85, x - 14, W < 800 ? r * 1.6 : 9999) }); const d = $('.dois'); let base = 0; for (let e = d; e && !e.matches('section'); e = e.offsetParent) base += e.offsetTop; malha.horizonte(base + d.offsetHeight + 34);
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.hash.slice(1), s = document.getElementById(id); if (!s) return; e.preventDefault(); history.replaceState(null, '', a.hash); rola.ir(alvo[id], () => { s.tabIndex = -1; s.focus({ preventScroll: true }); }); });
  if (/^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) $('#zap').href += encodeURIComponent(': ' + location.origin + location.pathname);

  const rato = { x: -999, y: -999, f: 0, q: 0 }; addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; rato.x = e.clientX; rato.y = e.clientY; rato.q = performance.now(); }, { passive: true });
  const navs = $$('nav a'); let atual = -1, antes = 0, media = 16, t = 0;
  function quadro(agora) {
    const dt = Math.min(60, agora - antes); antes = agora; if (!calmo.matches) t += dt / 1000;
    const y = scrollY; let k = 0; while (k < paradas.length - 1 && y > paradas[k][1]) k++; // próxima parada ainda não ultrapassada
    let a = k, b = k, f = 0; if (k && y < paradas[k][0]) { a = k - 1; f = (y - paradas[a][1]) / Math.max(1, paradas[k][0] - paradas[a][1]); }
    const p = a + f, A = M[a], B = M[b], perto = f > .5 ? b : a;
    raiz.style.setProperty('--fundo', cor(est[a].f, est[b].f, f));
    if (perto !== atual) { atual = perto; raiz.style.setProperty('--tinta', est[perto].t); els.forEach((e, i) => e.classList.toggle('vez', i === perto)); const id = els[perto].closest('section').id; navs.forEach(n => n.hash === '#' + id ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current')); }
    els.forEach((e, i) => { const v = lim(1 - Math.abs(p - i) * 1.35).toFixed(3); if (e.dataset.v !== v) { e.dataset.v = v; e.style.setProperty('--v', v); } });
    rato.f += ((agora - rato.q < 900 && !calmo.matches ? 1 : 0) - rato.f) * .07;
    malha.desenhar({ t, de: A.forma, para: B.forma, f, linha: cor(A.linha, B.linha, f), corNo: cor(A.cor, B.cor, f), grossura: mix(A.g, B.g, f), no: mix(A.no, B.no, f) * (W < 800 ? .7 : 1), alfa: mix(A.a, B.a, f), pesos: mix(A.pesos || 0, B.pesos || 0, f),
      entra: a === 4 && b === 5 ? 1 - f * 2.5 : mix(A.entra || 0, B.entra || 0, f), cai: a === 4 ? 1 : mix(A.cai || 0, B.cai || 0, f), corFica: '#d8304a', mx: rato.x, my: rato.y, forca: rato.f });
    media += (dt - media) * .03; if (media > 24 && dens > .8 && agora > 3000) { dens = Math.max(.75, dens * .8); media = 16; malha.tamanho(W, H, dens); }
    requestAnimationFrame(quadro);
  }
  medir(); const h = alvo[location.hash.slice(1)]; if (h) scrollTo({ top: h, behavior: 'instant' });
  let r; addEventListener('resize', () => { clearTimeout(r); r = setTimeout(() => { if (W !== raiz.clientWidth || Math.abs(H - innerHeight) > 120) medir(); }, 120); }); addEventListener('load', medir); document.fonts?.ready.then(medir);
  requestAnimationFrame(quadro);
})();
