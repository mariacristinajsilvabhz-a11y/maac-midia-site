/* =========================================================
   MAAC Mídia — scripts do site
   ✏️  Contatos: troque aqui se mudar o número.
   ========================================================= */
const WHATSAPP = "5531993181939";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

/* ---------- Links de WhatsApp com mensagem pronta ---------- */
$$("[data-wa]").forEach((a) => {
  const extra = a.dataset.wa;
  a.href = waLink(`Olá, MAAC! Vim pelo site.${extra ? " " + extra : ""}`);
});
const ano = $("#ano");
if (ano) ano.textContent = new Date().getFullYear();

/* ---------- Header, botão flutuante e barra de progresso ---------- */
const header = $(".header");
const waFloat = $(".wa-float");
const bar = $("#progress");
function onScrollUI() {
  const y = scrollY;
  header?.classList.toggle("is-scrolled", y > 24);
  waFloat?.classList.toggle("is-visible", y > innerHeight * 0.6);
  if (bar) {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
}
addEventListener("scroll", onScrollUI, { passive: true });
onScrollUI();

/* ---------- Menu do celular ---------- */
const burger = $("#burger");
const nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  document.body.classList.toggle("menu-open", open);
}
if (burger && nav) {
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
}

/* ---------- Revelar só os títulos e o case ---------- */
if (!reduceMotion && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  $$(".h2, .megui__title, .megui__story, .megui__spread, .why__big, .chapter__page").forEach((el) => {
    el.classList.add("rv");
    io.observe(el);
  });
}

/* =========================================================
   A FITA VERMELHA
   - Computador: uma fita contínua pelas laterais, que se desenha
     conforme a rolagem e entra por baixo da seção vermelha final.
   - Celular: trechos curtos entre as seções.
   - Nunca segura a rolagem. Com "reduzir movimento", fica parada.
   ========================================================= */
const flow = $("#flow");
const NS = "http://www.w3.org/2000/svg";
let segs = [];     // { paths, L, ys?, top?, cur, mode }
let tip = null;
let running = false;
let lastW = 0;

function el(name, attrs) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}

function docRect(node) {
  const r = node.getBoundingClientRect();
  return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left, right: r.right, cx: r.left + r.width / 2, cy: r.top + scrollY + r.height / 2 };
}

function addRibbon(d, sw) {
  const g = el("g", {});
  const base = el("path", { d, class: "f-base", "stroke-width": sw, transform: "translate(3 5)" });
  const main = el("path", { d, class: "f-main", "stroke-width": sw });
  const sheen = el("path", { d, class: "f-sheen", "stroke-width": Math.max(2, sw * 0.16), transform: `translate(${-sw * 0.22} ${-sw * 0.18})` });
  g.append(base, main, sheen);
  flow.append(g);
  const L = main.getTotalLength();
  const paths = [base, main, sheen];
  paths.forEach((p) => { p.style.strokeDasharray = `${L} ${L + 50}`; p.style.strokeDashoffset = reduceMotion ? 0 : L; });
  return { paths, L, main, cur: reduceMotion ? L : 0 };
}

function buildFlow() {
  if (!flow) return;
  const W = document.documentElement.clientWidth;
  const H = document.documentElement.scrollHeight;
  flow.setAttribute("viewBox", `0 0 ${W} ${H}`);
  flow.setAttribute("width", W);
  flow.setAttribute("height", H);
  flow.style.height = H + "px";
  flow.replaceChildren();
  segs = [];
  tip = null;
  lastW = W;

  const sections = $$("[data-side]");
  const end = $("#contato") || $(".footer");
  if (!sections.length) return;

  const wrapW = Math.min(W - 48, 1200);
  const gutter = Math.max(12, (W - wrapW) / 2);
  const desktop = W >= 900;

  if (desktop) {
    const sw = Math.max(12, Math.min(40, gutter * 0.6));
    const xL = Math.max(sw, gutter / 2);
    const xR = W - xL;
    const X = (side) => (side === "l" ? xL : xR);
    const wave = Math.min(gutter * 0.3, 26);
    let d = "";
    let px, py;

    sections.forEach((sec, i) => {
      const r = docRect(sec);
      const side = sec.dataset.side;
      const x = X(side);
      const stage = i === 0 && $("#stage", sec);

      if (i === 0) {
        if (stage) {
          // entra pela direita e dá uma volta "abraçando" as artes do topo
          const s = docRect(stage);
          d += `M ${W + 60} ${s.top - 10}`;
          d += ` C ${s.right - 40} ${s.top - 90}, ${s.left + 40} ${s.top - 110}, ${s.left - 30} ${s.top + 120}`;
          d += ` C ${s.left - 80} ${s.cy + 140}, ${s.left - 20} ${s.bottom + 70}, ${s.cx} ${s.bottom + 50}`;
          d += ` C ${s.right + 40} ${s.bottom + 30}, ${s.right + 70} ${s.cy + 60}, ${s.right - 20} ${s.cy - 20}`;
          px = s.right - 20; py = s.cy - 20;
          return;
        }
        d += `M ${x} ${r.top - 20}`;
        px = x; py = r.top - 20;
      }
      // cruza de um lado para o outro no espaço entre as seções
      const yIn = r.top + 90;
      if (i === 1 && $("#stage", sections[0])) {
        // sai de trás das artes e desce pelo rodapé do topo, sem cruzar o texto
        const s = docRect($("#stage", sections[0]));
        d += ` C ${s.cx - 40} ${s.bottom + 130}, ${x + 320 * (side === "l" ? 1 : -1)} ${r.top + 10}, ${x} ${yIn}`;
      } else if (i > 0) {
        d += ` C ${px} ${py + 140}, ${x} ${yIn - 140}, ${x} ${yIn}`;
      }
      // corre pela lateral, com uma leve ondulação
      const yOut = r.bottom - 90;
      const h = yOut - yIn;
      const dir = side === "l" ? 1 : -1;
      d += ` C ${x + wave * dir} ${yIn + h / 3}, ${x - wave * dir} ${yIn + (2 * h) / 3}, ${x} ${yOut}`;
      px = x; py = yOut;
    });

    // mergulha por baixo do papel vermelho do contato
    if (end) {
      const e = docRect(end);
      d += ` C ${px} ${py + 160}, ${W * 0.62} ${e.top - 120}, ${W * 0.58} ${e.top + 90}`;
    }

    const s = addRibbon(d, sw);
    s.mode = "doc";
    // tabela: altura (y) → comprimento da fita
    const N = Math.min(1600, Math.ceil(s.L / 6));
    s.ys = new Float32Array(N + 1);
    let maxY = -Infinity;
    for (let k = 0; k <= N; k++) {
      const y = s.main.getPointAtLength((k / N) * s.L).y;
      maxY = Math.max(maxY, y);
      s.ys[k] = maxY;
    }
    s.N = N;
    // no carregamento, a fita já atravessa as artes do topo
    const st = $("#stage");
    s.minL = 0;
    if (st) {
      const yMin = docRect(st).bottom + 80;
      let k = 0;
      while (k < N && s.ys[k] < yMin) k++;
      s.minL = (k / N) * s.L;
    }
    segs.push(s);

    if (matchMedia("(pointer: fine)").matches && !reduceMotion) {
      tip = el("g", { class: "flow__tip" });
      tip.innerHTML = `<defs><linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#bfc3c9"/><stop offset=".55" stop-color="#7d838b"/><stop offset="1" stop-color="#eef0f3"/></linearGradient></defs>
        <path d="M0 0 L0 30 L8 23 L14 36 L20 33 L14 21 L25 21 Z" fill="url(#chrome)" stroke="#2a2a2a" stroke-width="1.4" stroke-linejoin="round"/>`;
      flow.append(tip);
    }
  } else {
    // celular: trechos curtos, cada um no espaço entre duas seções
    const sw = 12;
    const all = [...sections, end].filter(Boolean);
    const hero = sections[0];
    const stage = $("#stage", hero);
    if (stage) {
      const s = docRect(stage);
      const seg = addRibbon(`M -30 ${s.cy + 90} C ${W * 0.25} ${s.cy + 170}, ${W * 0.7} ${s.cy - 170}, ${W + 30} ${s.cy - 60}`, sw);
      seg.mode = "view"; seg.top = s.cy - 170; seg.span = 340;
      segs.push(seg);
    }
    for (let i = 1; i < all.length; i++) {
      const b = docRect(all[i]).top;
      const ltr = i % 2 === 1;
      const x0 = ltr ? -30 : W + 30, x1 = ltr ? W + 30 : -30;
      const seg = addRibbon(`M ${x0} ${b - 60} C ${W * (ltr ? 0.35 : 0.65)} ${b - 120}, ${W * (ltr ? 0.65 : 0.35)} ${b + 110}, ${x1} ${b + 50}`, sw);
      seg.mode = "view"; seg.top = b - 120; seg.span = 240;
      segs.push(seg);
    }
  }
  kick();
}

function targetFor(s) {
  const vh = innerHeight;
  if (s.mode === "doc") {
    const max = document.documentElement.scrollHeight - vh;
    if (scrollY >= max - 4) return s.L;
    const y = scrollY + vh * 0.62;
    let lo = 0, hi = s.N;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (s.ys[m] <= y) lo = m; else hi = m - 1; }
    return Math.max(s.minL, (lo / s.N) * s.L);
  }
  // trecho do celular: desenha enquanto passa pela parte de baixo da tela
  const start = s.top - scrollY;
  const p = (vh * 0.95 - start) / (vh * 0.45 + s.span * 0.5);
  return Math.max(0, Math.min(1, p)) * s.L;
}

function tick() {
  let moving = false;
  for (const s of segs) {
    const t = targetFor(s);
    const diff = t - s.cur;
    if (Math.abs(diff) > 0.5) { s.cur += diff * (s.mode === "doc" ? 0.28 : 0.35); moving = true; }
    else s.cur = t;
    const off = s.L - s.cur;
    for (const p of s.paths) p.style.strokeDashoffset = off;
    if (tip && s.mode === "doc") {
      const pt = s.main.getPointAtLength(Math.max(0, s.cur));
      tip.setAttribute("transform", `translate(${pt.x - 4} ${pt.y - 4})`);
      tip.style.opacity = s.cur > 20 && s.cur < s.L - 20 ? 1 : 0;
    }
  }
  if (moving) requestAnimationFrame(tick);
  else running = false;
}
function kick() {
  if (reduceMotion || running) return;
  running = true;
  requestAnimationFrame(tick);
}

if (flow) {
  addEventListener("scroll", kick, { passive: true });
  let t;
  const rebuild = () => { clearTimeout(t); t = setTimeout(buildFlow, 160); };
  addEventListener("resize", () => {
    // ignora o "pulo" da barra de endereço do celular
    if (document.documentElement.clientWidth !== lastW) rebuild();
  });
  addEventListener("load", rebuild);
  if ("ResizeObserver" in window) {
    let lastH = 0;
    new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight;
      if (Math.abs(h - lastH) > 60) { lastH = h; rebuild(); }
    }).observe(document.body);
  }
  document.fonts?.ready.then(rebuild);
  buildFlow();
}

/* =========================================================
   ESTEIRA DE PRODUTOS
   Anda sozinha, acelera quando a pessoa rola a página,
   para com o mouse em cima e pode ser arrastada (dedo ou mouse).
   ========================================================= */
const beltView = $("#belt");
const beltTrack = $("#belt-track");
if (beltView && beltTrack && !reduceMotion) {
  // duplica os cards para a esteira nunca acabar
  [...beltTrack.children].forEach((n) => {
    const c = n.cloneNode(true);
    c.setAttribute("aria-hidden", "true");
    c.tabIndex = -1;
    beltTrack.append(c);
  });
  const floor = $(".belt__floor", beltView);
  const BASE = 42;               // px por segundo
  let x = 0, v = BASE, boost = 0, half = 0;
  let hover = false, visible = false, raf = 0, last = 0;
  let drag = null, moved = 0;

  const measure = () => { half = beltTrack.scrollWidth / 2; };
  measure();
  addEventListener("resize", measure);
  addEventListener("load", measure);

  const render = () => {
    if (half) { x %= half; if (x > 0) x -= half; }
    beltTrack.style.transform = `translate3d(${x}px,0,0)`;
    floor?.style.setProperty("--belt-x", `${x}px`);
  };

  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    if (!drag) {
      const target = hover ? 0 : BASE + boost;
      v += (target - v) * Math.min(1, dt * 4);
      x -= v * dt;
    }
    boost *= Math.pow(0.04, dt);  // o embalo da rolagem passa rápido
    render();
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(beltView);

  // rolar a página dá um "empurrão" na esteira
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const dy = Math.abs(scrollY - lastY);
    lastY = scrollY;
    boost = Math.min(900, boost + dy * 4);
  }, { passive: true });

  if (matchMedia("(hover: hover)").matches) {
    beltView.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    beltView.addEventListener("pointerleave", () => { hover = false; });
  }

  // arrastar
  beltView.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = { x0: e.clientX, y0: e.clientY, x: x, lx: e.clientX, lt: performance.now(), vx: 0, axis: null, id: e.pointerId };
    moved = 0;
  });
  beltView.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.axis && Math.hypot(dx, dy) > 6) {
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (drag.axis === "x") { beltView.setPointerCapture(e.pointerId); beltView.classList.add("is-dragging"); }
    }
    if (drag.axis !== "x") return;
    moved = Math.abs(dx);
    x = drag.x + dx;
    const now = performance.now();
    drag.vx = (e.clientX - drag.lx) / Math.max(1, now - drag.lt) * 1000;
    drag.lx = e.clientX; drag.lt = now;
    render();
  });
  const endDrag = () => {
    if (!drag) return;
    if (drag.axis === "x") v = Math.max(-1200, Math.min(1200, -drag.vx)); // solta com embalo
    drag = null;
    beltView.classList.remove("is-dragging");
  };
  beltView.addEventListener("pointerup", endDrag);
  beltView.addEventListener("pointercancel", endDrag);
  // se arrastou, não abre o card
  beltView.addEventListener("click", (e) => {
    if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; }
  }, true);
  // teclado: o card focado entra na tela
  beltView.addEventListener("focusin", (e) => {
    const card = e.target.closest(".bcard");
    if (!card) return;
    hover = true;
    beltView.scrollLeft = 0;
    x = -(card.offsetLeft - 60);
    render();
  });
  beltView.addEventListener("focusout", () => { hover = false; });
}

/* =========================================================
   SERVIÇOS: a frase em foco acende e a vitrine ao lado troca
   (só no computador; no celular cada frase tem a sua imagem)
   ========================================================= */
const svcRows = $$(".svc__row");
const svcStage = $("#svc-stage");
if (svcRows.length && svcStage) {
  const frames = $$(".svc-stage__frame img", svcStage);
  const nEl = $("#svc-n"), capEl = $("#svc-cap");
  let active = -1, holdUntil = 0;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    svcRows.forEach((r, k) => r.classList.toggle("is-active", k === i));
    frames.forEach((f, k) => f.classList.toggle("is-on", k === i));
    nEl.textContent = String(i + 1).padStart(2, "0");
    capEl.textContent = $(".svc__name", svcRows[i]).textContent;
  };
  setActive(0);
  const desk = matchMedia("(min-width: 901px)");
  const onScroll = () => {
    if (!desk.matches || performance.now() < holdUntil) return;
    const line = innerHeight * 0.45;
    let pick = 0;
    svcRows.forEach((r, k) => { if (r.getBoundingClientRect().top < line) pick = k; });
    setActive(pick);
  };
  addEventListener("scroll", onScroll, { passive: true });
  svcRows.forEach((r, k) => {
    r.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && desk.matches) { holdUntil = performance.now() + 900; setActive(k); } });
    r.addEventListener("focusin", () => setActive(k));
    r.addEventListener("click", (e) => { if (!e.target.closest("a")) setActive(k); });
  });
  // tocar na vitrine abre as peças do serviço em foco
  $(".svc-stage__frame", svcStage).addEventListener("click", () => $(".svc__art", svcRows[active])?.click());
  $(".svc-stage__frame", svcStage).style.cursor = "zoom-in";
}

/* "Designer, agência, programador" riscados quando a seção aparece */
const swap = $(".why__swap");
if (swap) {
  if (reduceMotion || !("IntersectionObserver" in window)) swap.classList.add("is-in");
  else {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { swap.classList.add("is-in"); o.disconnect(); } }, { threshold: 0.6 });
    o.observe(swap);
  }
}

/* Portfólio: filtros por tipo de trabalho */
const chipsF = $$("#portfolio .chip-f");
if (chipsF.length) {
  const items = $$("#portfolio [data-tags]");
  chipsF.forEach((c) => c.addEventListener("click", () => {
    const f = c.dataset.f;
    chipsF.forEach((x) => { const on = x === c; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
    items.forEach((it) => it.classList.toggle("is-out", f !== "*" && !it.dataset.tags.split(" ").includes(f)));
  }));
}

/* Vitrine: abas Pacotes / Avulsos e filtro por área */
const vitTabs = $$(".vit__tabs [role=tab]");
if (vitTabs.length) {
  const show = (tab) => vitTabs.forEach((t) => {
    const on = t === tab;
    t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on);
    $("#" + t.getAttribute("aria-controls")).hidden = !on;
  });
  vitTabs.forEach((t) => t.addEventListener("click", () => show(t)));
  show(vitTabs[0]);
  const vChips = $$(".vit__filters .chip-f"), vCards = $$(".vit__card");
  vChips.forEach((c) => c.addEventListener("click", () => {
    const f = c.dataset.vf;
    vChips.forEach((x) => { const on = x === c; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
    vCards.forEach((it) => it.classList.toggle("is-out", f !== "*" && it.dataset.c !== f));
  }));
}

/* ---------- Galerias ---------- */
const img = (n) => `/assets/img/${n}.webp`;
const seq = (p, n) => Array.from({ length: n }, (_, i) => img(`${p}-${String(i + 1).padStart(2, "0")}`));
const GALERIAS = {
  megui: { titulo: "Megui · As histórias da MAAC", fotos: seq("megui", 9) },
  mgsite: { titulo: "Megui · páginas do site", fotos: seq("mg-site", 6) },
  mgig: { titulo: "Megui · posts no Instagram", fotos: seq("mg-ig", 6) },
  tdf: { titulo: "Todas as Formas · carrossel de lançamento", fotos: [...seq("tdf", 7), img("proj-tdf")] },
  vidareal: { titulo: "É vida real ou estratégia?", fotos: seq("vida-real", 7) },
  social: { titulo: "Redes sociais · uma campanha por serviço", fotos: seq("social", 5) },
  sites: { titulo: "A primeira impressão decide", fotos: [...seq("sites", 3), img("servico-sq-01"), img("servico-03")] },
  design: { titulo: "Identidade visual", fotos: [img("servico-sq-02"), img("servico-02"), img("megui-01")] },
  marketing: { titulo: "Anúncios e tráfego pago", fotos: [img("servico-sq-03"), img("servico-01")] },
  sistemas: { titulo: "Página com agendamento", fotos: [img("campanha-matriculas")] },
  video: { titulo: "Vídeo & foto de produto", fotos: [img("social-04"), img("social-05")] },
  maac: { titulo: "MAAC por ela mesma", fotos: [img("servico-03"), img("servico-02"), img("servico-01"), img("og-banner")] },
};

const lb = $("#lightbox");
if (lb) {
  const lbImg = $("#lb-img"), lbTitle = $("#lb-title"), lbCount = $("#lb-count"), lbThumbs = $("#lb-thumbs");
  let atual = null, idx = 0;
  const pad = (n) => String(n).padStart(2, "0");

  const mostrar = (i) => {
    const f = atual.fotos;
    idx = (i + f.length) % f.length;
    lbImg.src = f[idx];
    lbImg.alt = `${atual.titulo} — peça ${idx + 1} de ${f.length}`;
    lbCount.textContent = `${pad(idx + 1)} / ${pad(f.length)}`;
    $$("button", lbThumbs).forEach((b, j) => b.setAttribute("aria-current", String(j === idx)));
    new Image().src = f[(idx + 1) % f.length];
  };
  const abrir = (key, start = 0) => {
    atual = GALERIAS[key];
    if (!atual) return;
    lbTitle.textContent = atual.titulo;
    lbThumbs.replaceChildren(...atual.fotos.map((src, j) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", `Ver peça ${j + 1}`);
      b.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
      b.onclick = () => mostrar(j);
      return b;
    }));
    lbThumbs.hidden = atual.fotos.length < 2;
    $("#lb-prev").hidden = $("#lb-next").hidden = atual.fotos.length < 2;
    lb.showModal();
    document.body.style.overflow = "hidden";
    mostrar(start);
  };
  $$("[data-gallery]").forEach((b) => b.addEventListener("click", () => abrir(b.dataset.gallery, +(b.dataset.index || 0))));
  $("#lb-prev").onclick = () => mostrar(idx - 1);
  $("#lb-next").onclick = () => mostrar(idx + 1);
  $("#lb-close").onclick = () => lb.close();
  lb.addEventListener("close", () => (document.body.style.overflow = ""));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lightbox__stage")) lb.close(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") mostrar(idx + 1);
    if (e.key === "ArrowLeft") mostrar(idx - 1);
  });
  let x0 = null;
  lbImg.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  lbImg.addEventListener("touchend", (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) mostrar(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });
}

/* ---------- Dúvidas em forma de conversa ---------- */
const faq = $("#faq");
if (faq) {
  const chat = $("#chat");
  const bubble = (cls, html) => {
    const p = document.createElement("p");
    p.className = `msg ${cls} is-new`;
    p.innerHTML = html;
    chat.insertBefore(p, faq);
    return p;
  };
  $$(".faq__item", faq).forEach((item) => {
    const q = $(".faq__q", item), a = $(".faq__a", item);
    q.setAttribute("aria-pressed", "false");
    q.addEventListener("click", () => {
      if (q.getAttribute("aria-pressed") === "true") return;
      q.setAttribute("aria-pressed", "true");
      q.disabled = true;
      bubble("msg--you", q.textContent);
      const typing = bubble("msg--maac msg--typing", "<i></i><i></i><i></i>");
      typing.setAttribute("aria-label", "digitando");
      setTimeout(() => {
        typing.className = "msg msg--maac is-new";
        typing.removeAttribute("aria-label");
        typing.textContent = a.textContent;
      }, reduceMotion ? 0 : 750);
    });
  });
}

/* ---------- Formulário → WhatsApp, com prévia ao vivo ---------- */
const form = $("#form");
if (form) {
  const preview = $("#preview");
  const erro = $("#form-error");
  const compor = () => {
    const d = new FormData(form);
    const nome = (d.get("nome") || "").trim();
    const empresa = (d.get("empresa") || "").trim();
    const servicos = d.getAll("servico");
    const msg = (d.get("mensagem") || "").trim();
    let t = `Olá, MAAC! ${nome ? `Meu nome é ${nome}` : "Vim pelo site"}${empresa ? `, da ${empresa}` : ""}.`;
    if (servicos.length) t += `\nTenho interesse em: ${servicos.join(", ")}.`;
    if (msg) t += `\n\n${msg}`;
    return { t, nome };
  };
  const atualizar = () => (preview.textContent = compor().t);
  form.addEventListener("input", atualizar);
  form.addEventListener("change", atualizar);
  atualizar();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { t, nome } = compor();
    const input = form.elements.nome;
    if (!nome) {
      erro.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    erro.hidden = true;
    input.removeAttribute("aria-invalid");
    window.open(waLink(t), "_blank", "noopener");
  });
}

/* ---------- Esconde o botão flutuante quando o formulário está na tela ---------- */
const contato = $("#contato");
if (contato && waFloat && "IntersectionObserver" in window) {
  new IntersectionObserver(([en]) => waFloat.classList.toggle("is-hidden", en.isIntersecting), { threshold: 0.15 }).observe(contato);
}
