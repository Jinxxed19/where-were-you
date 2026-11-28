/* Where Were You? — reflection screens, v2 (shorter: no required typing)
   Replay + mark the moment, notice / thought / action / body, How We Feel style emotion picker,
   intensity, the "I felt ___ when ___ because ___" sentence, Rao's logbook, debrief, and the
   end screen. Plugs into the engine through window.WWYK. */
(() => {
'use strict';
const K = window.WWYK, NODES = K.NODES, $ = K.$;
const esc = K.escapeHtml;
const R = () => (K.log.reflection = K.log.reflection || {});
const STEPS = ['replay', 'thought', 'urge', 'feel', 'logbook', 'SAM-2', 'debrief'];

function progress(key) {
  let p = $('prog');
  if (!p) { p = document.createElement('div'); p.id = 'prog'; p.innerHTML = '<i></i>'; $('stage').appendChild(p); }
  const i = STEPS.indexOf(key); p.hidden = i < 0; if (i >= 0) p.firstChild.style.width = (100 * (i + 1) / STEPS.length) + '%';
}
function over(on) { $('screen').classList.toggle('over', !!on); }
function removeReplay() { K.roomOn(false); const rp = $('rp'); if (rp) { rp.querySelectorAll('video').forEach(v => v.pause()); rp.remove(); } }
const choiceFor = ex => { const cs = K.log.choices; if (!cs.length) return null; return cs.find(c => c.ex === ex) || [...cs].reverse().find(c => c.ex <= ex) || cs[0]; };
const okTok = tok => tok === K.RUN;
let markedFrame = null; // { src, still, time } of the replay moment the player marked, shown again later
function momentEl(cls) {
  if (!markedFrame) return '';
  const media = markedFrame.src ? `<video src="${K.MEDIA + markedFrame.src}#t=${markedFrame.time.toFixed(2)}" muted playsinline preload="auto"></video>` : `<img src="${K.MEDIA + markedFrame.still}" alt="">`;
  return `<figure class="moment ${cls || ''}"><div class="mpic">${media}</div><figcaption>The moment you marked${R().markedExchange ? ' · exchange ' + R().markedExchange : ''}</figcaption></figure>`;
}

/* ---------------- 1. replay + mark the moment ---------------- */
NODES.replay = (n, tok) => new Promise(res => {
  K.stopScene(); K.clearMedia(); K.setTag(null); K.setLight('L1', true);
  K.setBedKind('office'); K.roomOn(true);  // the office's own room tone stays on under the replay, at the menu's background level
  const segs = n.segments; let total = 0; segs.forEach(s => { s.t0 = total; total += s.dur; });
  // exchange marks sit where each exchange's first segment starts
  const marks = []; segs.forEach(s => { if (s.ex && !marks.find(m => m.ex === s.ex)) marks.push({ ex: s.ex, t: s.t0 }); });
  const rp = document.createElement('div'); rp.id = 'rp';
  rp.innerHTML = `<div id="rpView" class="outside"></div><div class="wmshade" style="z-index:1"></div>
    <div id="rpHead"><h1>Was there a moment it felt like they suspected you?</h1><p class="small">You know how it ended now. Try to remember how it felt then, and drag the pin to that moment.</p></div>
    <div id="cctv"><div class="rec">REC · CAM 01</div><div id="cctvT">SECURITY OFFICE · 20:36:00</div></div>
    <div id="youSay" class="youSay"><b>You</b><span class="t"></span><small class="g"></small></div>
    <div id="rpSub"></div>
    <div id="rpBar">
      <div class="track" id="trk"><div class="rail"></div>${marks.map(m => `<span class="mk" style="left:${100 * m.t / total}%">${m.ex}</span>`).join('')}<div class="fill"></div><div class="knob"><span class="kc kl" aria-hidden="true">&#8592;</span><span class="kc kr" aria-hidden="true">&#8594;</span></div></div>
      <div class="row"><button class="pill" id="rpMark">Mark this moment</button><button class="mbtn" id="rpPlay">Pause</button><span class="keyhint" aria-hidden="true"><span class="kc">Space</span> play or pause &nbsp; <span class="kc">&#8592;</span><span class="kc">&#8594;</span> step back or forward</span><button class="mbtn" id="rpNever">There wasn't one</button></div>
    </div>`;
  $('stage').appendChild(rp);
  K.hideScreen(); over(false); progress('replay'); K.ev('replay');
  const view = rp.querySelector('#rpView'), trk = rp.querySelector('#trk'), fill = trk.querySelector('.fill'), knob = trk.querySelector('.knob');
  let cur = -1, el = null, playing = true, t = 0, last = K.now(), done = false;
  const segAt = tt => { for (let i = segs.length - 1; i >= 0; i--) if (tt >= segs[i].t0) return i; return 0; };
  // every replay clip is loaded up front and stacked; moving to the next exchange crossfades picture and sound
  // so the four clips play as one continuous recording instead of stopping and restarting
  const XF = K.settings.cut === 'blink' ? 0 : 0.55; let zTop = 1;
  const vids = segs.map(s => { if (!s.src) return null; const v = document.createElement('video'); v.src = K.MEDIA + s.src; v.preload = 'auto'; v.playsInline = true; v.style.opacity = 0; view.appendChild(v); return v; });
  function ramp(v, to, secs, then) { const from = v.volume, t0 = K.now();
    const st = () => { const k = Math.min(1, (K.now() - t0) / (secs * 1000)); v.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1 && !done) requestAnimationFrame(st); else if (then) then(); }; st(); }
  function load(i, local, fade) {
    const s = segs[i], prev = el;
    if (i !== cur) {
      cur = i;
      el = vids[i]; if (!el) { el = new Image(); el.src = K.MEDIA + s.still; view.appendChild(el); }
      el.style.zIndex = ++zTop;
      if (fade && XF && prev && prev !== el) {
        el.style.transition = `opacity ${XF}s ease`; el.style.opacity = 1;
        if (prev.tagName === 'VIDEO') ramp(prev, 0, XF, () => { prev.pause(); prev.style.transition = 'none'; prev.style.opacity = 0; });
        else setTimeout(() => { prev.style.opacity = 0; }, XF * 1000);
      } else {
        el.style.transition = 'none'; el.style.opacity = 1;
        vids.forEach(v => { if (v && v !== el) { v.pause(); v.style.transition = 'none'; v.style.opacity = 0; } });
      }
      if (K.settings.labels && s.label && !/^RP-/.test(s.src || '')) { const tg = document.createElement('div'); tg.className = 'segtag'; tg.textContent = 'STAND-IN · ' + s.label; view.appendChild(tg); }
    }
    if (el.tagName === 'VIDEO') {
      const go = () => { el.currentTime = (s.in || 0) + local;
        if (fade && XF) { el.volume = 0; ramp(el, 1, XF); } else el.volume = 1;
        if (playing) el.play().catch(() => {}); else el.pause(); };
      if (el.readyState >= 1) go(); else el.addEventListener('loadedmetadata', go, { once: true });
    }
  }
  function seek(tt) { t = Math.max(0, Math.min(total - 0.01, tt)); const i = segAt(t); load(i, t - segs[i].t0); draw(); }
  function setPlaying(p) { playing = p; rp.querySelector('#rpPlay').textContent = playing ? 'Pause' : (t >= total - 0.05 ? 'Play again' : 'Play'); if (el && el.tagName === 'VIDEO') { if (playing) el.play().catch(() => {}); else el.pause(); } }
  // your chosen line, written beside the pixelated you; the guards' lines as subtitles
  const youSay = rp.querySelector('#youSay'), rpSub = rp.querySelector('#rpSub');
  const lineFor = ex => { const c = K.log.choices.find(x => x.ex === ex), nd = c && choiceNode(c.id), o = nd && nd.options.find(x => x.code === c.code); return o || null; };
  let youKey = '';
  function captions() {
    const s = segs[segAt(t)], lt = t - s.t0 + (s.in || 0);
    const on = !!(s.you && lt >= s.you.t && lt < s.you.te), o = on ? lineFor(s.ex) : null, key = o ? s.id : '';
    if (key !== youKey) {
      youKey = key;
      if (o) { youSay.querySelector('.t').textContent = o.text; youSay.querySelector('.g').textContent = o.en || '';
        const at = s.youAt || { x: 9, y: 43 }; youSay.style.left = at.x + '%'; youSay.style.top = at.y + '%'; }
      youSay.classList.toggle('show', !!o);
    }
    const sb = (s.subs || []).find(x => lt >= x.t && lt < x.te);
    const txt = sb ? sb.en : ''; if (rpSub.textContent !== txt) { rpSub.textContent = txt; rpSub.classList.toggle('show', !!txt); }
  }
  function draw() {
    const f = 100 * t / total; fill.style.width = f + '%'; knob.style.left = f + '%'; captions();
    const secs = 36 * 60 + Math.floor(t * 6); // replay compresses ~6 minutes of the evening
    const ct = rp.querySelector('#cctvT'); if (ct) ct.textContent = `SECURITY OFFICE · 20:${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  }
  function tick() {
    if (done || !okTok(tok)) return;
    const s = segs[cur], dt = (K.now() - last) / 1000; last = K.now();
    if (playing && s) {
      if (el.tagName === 'VIDEO' && !el.paused && el.readyState >= 2) {
        t = s.t0 + Math.max(0, el.currentTime - (s.in || 0));
        if (el.currentTime >= (s.in || 0) + s.dur - 0.04 || el.ended) next();
      } else if (el.tagName !== 'VIDEO') { t += dt; if (t >= s.t0 + s.dur) next(); }
    }
    draw(); requestAnimationFrame(tick);
  }
  function next() { if (cur + 1 >= segs.length) { t = total; setPlaying(false); return; } t = segs[cur + 1].t0; load(cur + 1, 0, true); }
  // scrubbing
  const toT = e => { const r = trk.getBoundingClientRect(); return total * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  trk.addEventListener('pointerdown', e => { trk.setPointerCapture(e.pointerId); setPlaying(false); seek(toT(e)); });
  trk.addEventListener('pointermove', e => { if (trk.hasPointerCapture(e.pointerId)) seek(toT(e)); });
  const togglePlay = () => { if (!playing && t >= total - 0.05) seek(0); setPlaying(!playing); };
  rp.querySelector('#rpPlay').onclick = togglePlay;
  // keyboard: left/right step through the timeline (hold Shift for bigger steps), space plays or pauses
  const onKey = e => {
    if (done || !okTok(tok)) { document.removeEventListener('keydown', onKey); return; }
    if (document.getElementById('menu') && !document.getElementById('menu').hidden) return;
    const step = e.shiftKey ? 5 : 1;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); seek(t + (e.key === 'ArrowLeft' ? -step : step)); setPlaying(playing);
      knob.classList.remove('nudge-l', 'nudge-r'); void knob.offsetWidth; knob.classList.add(e.key === 'ArrowLeft' ? 'nudge-l' : 'nudge-r');
    } else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); togglePlay(); }
  };
  document.addEventListener('keydown', onKey);
  rp.querySelector('#rpMark').onclick = () => {
    const s = segs[segAt(t)]; done = true; setPlaying(false);
    markedFrame = { src: s.src || null, still: s.still || null, time: (s.in || 0) + Math.max(0, t - s.t0) };
    Object.assign(R(), { neverAccused: false, markedAt: +t.toFixed(2), markedSegment: s.id, markedExchange: s.ex || 0 });
    K.ev('marked', { at: +t.toFixed(2), seg: s.id }); rp.classList.add('dim'); K.roomOn(false); document.removeEventListener('keydown', onKey);
    setTimeout(() => { if (okTok(tok)) res(); }, 500);
  };
  rp.querySelector('#rpNever').onclick = () => {
    done = true; setPlaying(false); Object.assign(R(), { neverAccused: true }); K.ev('neverAccused'); document.removeEventListener('keydown', onKey); removeReplay(); res();
  };
  load(0, 0); tick();
});

/* ---------------- 2. the thought: pick it, then rate how sure you were ---------------- */
const THOUGHTS = ['They think it was me', 'I look guilty', "They've already decided", 'Why are they asking me?', "I'd better watch what I say", 'I just want to get out of here', "This is just routine"];
function beliefSlider(id, label, ref) {
  return `<div class="belief"><p>${label}</p>
    <div class="bl"><input type="range" id="${id}" min="0" max="100" step="5" value="50" aria-label="${esc(label)}">${ref != null ? `<span class="bref" style="left:${ref}%" title="Before: ${ref}%"></span>` : ''}</div>
    <div class="bends"><span>Not at all</span><b id="${id}V">—</b><span>Completely</span></div></div>`;
}
function wireSlider(id, onSet) { const el = $(id), out = $(id + 'V'); let touched = false;
  const upd = () => { touched = true; out.textContent = el.value + '%'; el.style.setProperty('--p', el.value + '%'); onSet(+el.value); };
  el.addEventListener('input', upd); el.addEventListener('change', upd); return () => touched; }
NODES.thought = (n, tok) => new Promise(res => {
  if (R().neverAccused) return res();
  removeReplay(); progress('thought'); over(true);
  K.showScreen(`<div class="sc wide thoughtsc">
    <div class="tgrid">${momentEl() || '<div></div>'}
      <div class="tside"><h1>What went through your head?</h1><p class="small">Pick any that fit.</p>
        <div class="chips col" id="tc">${THOUGHTS.map(t => `<button class="chip" aria-pressed="false">${esc(t)}</button>`).join('')}<button class="chip" aria-pressed="false" data-own="1">Something else</button><button class="chip" aria-pressed="false">None of these</button></div>
        <input class="ta" id="tOwn" placeholder="what you were thinking" hidden></div></div>
    ${beliefSlider('bB', 'At that moment, how sure were you that they suspected you?')}
    <button class="pill" id="go" disabled>Continue</button></div>`);
  const mv = document.querySelector('.thoughtsc .moment video'); if (mv) mv.addEventListener('loadedmetadata', () => { mv.currentTime = markedFrame.time; }, { once: true });
  const sel = new Set(); let belief = null;
  const upd = () => { $('go').disabled = !(sel.size && belief != null); };
  $('tc').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const v = b.textContent;
    if (v === 'None of these') { const on = !sel.has(v); sel.clear(); if (on) sel.add(v); } else { sel.delete('None of these'); sel.has(v) ? sel.delete(v) : sel.add(v); }
    $('tc').querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', sel.has(x.textContent)));
    $('tOwn').hidden = !sel.has('Something else'); if (!$('tOwn').hidden) $('tOwn').focus(); upd(); };
  wireSlider('bB', v => { belief = v; upd(); });
  $('go').onclick = () => {
    const own = sel.has('Something else') ? $('tOwn').value.trim() : '';
    R().thoughts = [...sel].filter(x => x !== 'Something else' && x !== 'None of these').concat(own ? [own] : []); R().thoughtNone = sel.has('None of these'); R().thought = R().thoughts.join('; '); R().beliefBefore = belief;
    K.ev('thought', { thoughts: R().thoughts, belief }); if (okTok(tok)) res();
  };
});

/* the urge: defensiveness is something we do, not a feeling, so it is asked about here, not on the mood meter */
const URGES = ['Explain myself', 'Prove I\'m right', 'Keep it short', 'Push back', 'Get out of there', 'Help them', 'Stay quiet'];
const choiceNode = id => K.FLOW.find(x => x.type === 'choice' && x.id === id);
NODES.urge = (n, tok) => new Promise(res => {
  if (R().neverAccused) return res();
  progress('urge'); over(true);
  K.showScreen(`<div class="sc">
    <h1>At that moment, what did you feel like doing?</h1>
    <p class="small">Pick as many as you like. Feeling like it is not the same as doing it.</p>
    <div class="chips" id="uc">${URGES.map(o => `<button class="chip" aria-pressed="false">${esc(o)}</button>`).join('')}<button class="chip" aria-pressed="false">Something else</button></div>
    <input class="ta" id="uOther" placeholder="What did you feel like doing?" hidden>
    <button class="pill" id="go" disabled>Continue</button></div>`);
  const sel = new Set();
  $('uc').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const v = b.textContent; sel.has(v) ? sel.delete(v) : sel.add(v); b.setAttribute('aria-pressed', sel.has(v)); $('uOther').hidden = !sel.has('Something else'); $('go').disabled = !sel.size; };
  $('go').onclick = () => {
    R().urge = [...sel].filter(x => x !== 'Something else'); R().urgeOther = sel.has('Something else') ? $('uOther').value.trim() : '';
    const c = choiceFor(R().markedExchange || 1);
    R().actionLine = c ? c.text : ''; R().actionCode = c ? c.code : '';
    res();
  };
});


/* body map: the pencil figure; tap where you felt it, an ink ring marks it, then pick sensations */
const SENSATIONS = ['Tight', 'Tense', 'Heavy', 'Hot', 'Cold', 'Racing heartbeat', 'Shallow breathing', 'Knotted', 'Fluttery', 'Shaky', 'Sweaty', 'Pressure', 'Numb', 'Empty'];
function regionAt(x, y) { // x, y as fractions of the figure image
  if (y < .145) return 'head'; if (y < .2) return 'throat';
  const off = Math.abs(x - .5);
  if (y < .62 && off > .2) return y > .5 ? 'hands' : 'arms';
  if (y < .37) return 'chest'; if (y < .55) return 'stomach'; return 'legs';
}
// hover: the part under the cursor warms with a soft lamp tint, clipped to the figure, and a few specks of dust drift up from it
const REGION_SHAPES = { // centre and radii as fractions of the figure image
  head: [[.5, .075, .12, .085]], throat: [[.5, .175, .07, .035]], chest: [[.5, .29, .21, .09]], stomach: [[.5, .46, .18, .09]],
  arms: [[.225, .38, .075, .15], [.775, .38, .075, .15]], hands: [[.1, .565, .075, .06], [.9, .565, .075, .06]], legs: [[.5, .78, .18, .22]]
};
function bodyHover(img, bw) {
  const cv = document.createElement('canvas'); cv.className = 'bodyfx'; bw.appendChild(cv);
  const ctx = cv.getContext('2d'); let reg = null, side = 0, glow = 0, raf = 0; const dots = [];
  const fit = () => { const W = img.clientWidth, H = img.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    Object.assign(cv.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: W + 'px', height: H + 'px' });
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } };
  const shapes = () => { const s = REGION_SHAPES[reg] || []; return s.length > 1 ? [s[side]] : s; };
  function frame() {
    if (!document.body.contains(cv)) return; fit();
    const W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
    glow += ((reg ? 1 : 0) - glow) * .12;
    if (reg && Math.random() < .6) for (const [cx, cy, rx, ry] of shapes()) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random());
      dots.push({ x: (cx + Math.cos(a) * rx * d) * W, y: (cy + Math.sin(a) * ry * d) * H, vy: -(.15 + Math.random() * .35) * W / 240, vx: (Math.random() - .5) * .2 * W / 240, life: 1, r: (.9 + Math.random() * 1.5) * W / 240 });
    }
    if (glow > .01 && reg) {
      for (const [cx, cy, rx, ry] of shapes()) {
        const g = ctx.createRadialGradient(cx * W, cy * H, 0, cx * W, cy * H, rx * W * 1.3);
        g.addColorStop(0, `rgba(226,128,52,${.62 * glow})`); g.addColorStop(.55, `rgba(233,160,80,${.32 * glow})`); g.addColorStop(1, 'rgba(233,180,106,0)');
        ctx.save(); ctx.translate(cx * W, cy * H); ctx.scale(1, (ry * H) / (rx * W) || 1); ctx.translate(-cx * W, -cy * H);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx * W, cy * H, rx * W * 1.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(img, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    }
    for (let i = dots.length - 1; i >= 0; i--) { const p = dots[i]; p.x += p.vx; p.y += p.vy; p.life -= .012;
      if (p.life <= 0) { dots.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(190,110,45,${.75 * p.life * Math.min(1, (1 - p.life) * 6)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    raf = (reg || glow > .01 || dots.length) ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  img.addEventListener('pointermove', e => { const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    reg = regionAt(x, y); side = x < .5 ? 0 : 1; kick(); });
  img.addEventListener('pointerleave', () => { reg = null; kick(); });
}
// body answers in plain words: "your chest felt tight", "a racing heartbeat"
const ADJ = ['Tight', 'Tense', 'Heavy', 'Hot', 'Cold', 'Knotted', 'Fluttery', 'Shaky', 'Sweaty', 'Numb', 'Empty'];
function bodyClauses(body) {
  const out = [];
  for (const [reg, sens] of Object.entries(body || {})) {
    const adj = sens.filter(s => ADJ.includes(s)).map(s => s.toLowerCase());
    const other = sens.filter(s => !ADJ.includes(s));
    if (adj.length) out.push(`your ${reg} felt ${adj.length > 1 ? adj.slice(0, -1).join(', ') + ' and ' + adj.slice(-1) : adj[0]}`);
    other.forEach(s => out.push(s === 'Pressure' ? `pressure in your ${reg}` : s === 'Racing heartbeat' ? 'your heart was racing' : s === 'Shallow breathing' ? 'your breathing went shallow' : s.toLowerCase()));
    if (!sens.length) out.push(`you noticed something in your ${reg}`);
  }
  return out;
}
const joinAnd = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : (a[0] || '');

/* ---------------- 3. emotion picker: a mood-meter sheet ---------------- */
// energy runs up, pleasantness runs right; each word sits where it belongs on the sheet
const QUADS = { red: { c: '#8f3a28' }, yellow: { c: '#86661a' }, blue: { c: '#34497e' }, green: { c: '#3d6a4c' } };
// emotions only: behaviours (defensive), situations (suspected, cornered) and slang (small) are kept off the sheet
const WORDS = [
  ['anxious', 'red', 'worried about what might happen', 14, 12], ['nervous', 'red', 'jittery and unsure of yourself', 34, 9],
  ['scared', 'red', 'feeling under threat', 24, 25], ['indignant', 'red', 'angry at being treated unfairly', 41, 24],
  ['frustrated', 'red', 'blocked from getting yourself across', 12, 32], ['irritated', 'red', 'annoyed that this is happening', 35, 41],
  ['curious', 'yellow', 'wanting to know more', 64, 15], ['confident', 'yellow', 'sure of yourself and your answers', 84, 26], ['eager', 'yellow', 'keen to help', 68, 39],
  ['embarrassed', 'blue', 'self-conscious about how you are seen', 17, 60], ['ashamed', 'blue', 'feeling bad about who you are, not just what you did', 39, 62],
  ['insecure', 'blue', 'unsure of where you stand', 25, 74], ['hurt', 'blue', 'wounded by how you were treated', 44, 80],
  ['guilty', 'blue', 'feeling you did something wrong', 11, 87], ['helpless', 'blue', 'unable to change what is happening', 30, 89],
  ['calm', 'green', 'settled and steady', 63, 62], ['relieved', 'green', 'like a weight has lifted', 84, 71], ['at ease', 'green', 'comfortable, nothing to worry about', 67, 86]
];
function pickEmotion(title, exclude, tok) {
  return new Promise(res => {
    const ws = WORDS.filter(w => !exclude.includes(w[0]));
    K.showScreen(`<div class="sc wide bfeel" style="gap:.8cqi">
      <h1>${title}</h1>
      <p class="small">Higher up means more energy. Further right means more pleasant.</p>
      <div class="mfield" id="mf">
        <div class="axis x"></div><div class="axis y"></div>
        <span class="ax top">High energy</span><span class="ax bottom">Low energy</span><span class="ax left">Unpleasant</span><span class="ax right">Pleasant</span>
        <div class="spot" id="spot"></div>
        ${ws.map((w, i) => `<button class="mw" data-w="${w[0]}" style="left:${w[3]}%;top:${w[4]}%;--qc:${QUADS[w[1]].c};animation-delay:${80 + i * 45}ms">${w[0]}</button>`).join('')}
      </div>
      <div class="card2" id="sh"><div><div class="w" id="shW"></div><p id="shD"></p></div>
        <div class="istr"><span>How strong?</span><div class="dots" id="it" role="radiogroup" aria-label="How strong">${[1, 2, 3, 4, 5].map(i => `<button type="button" aria-pressed="false" aria-label="${i} of 5" data-v="${i}"></button>`).join('')}</div><span class="iends"><i>a little</i><i>a lot</i></span></div>
        <button class="pill" id="shGo" disabled>This one</button></div></div>`);
    const mf = $('mf'), spot = $('spot'), words = [...mf.querySelectorAll('.mw')];
    mf.addEventListener('pointermove', e => { const r = mf.getBoundingClientRect(); spot.style.left = (e.clientX - r.left) + 'px'; spot.style.top = (e.clientY - r.top) + 'px'; });
    // hover a word: a small slip with what it means appears just above it (below it near the top edge)
    const tip = document.createElement('div'); tip.className = 'mtip'; tip.setAttribute('role', 'tooltip'); mf.appendChild(tip);
    const showTip = b => { const w = WORDS.find(x => x[0] === b.dataset.w); if (!w) return;
      const r = mf.getBoundingClientRect(), br = b.getBoundingClientRect();
      tip.textContent = w[2]; tip.style.setProperty('--qc', QUADS[w[1]].c);
      const below = br.top - r.top < tip.offsetHeight + 14 || w[4] < 20;
      tip.classList.toggle('below', below);
      tip.style.left = Math.min(Math.max(br.left + br.width / 2 - r.left, 90), r.width - 90) + 'px';
      tip.style.top = (below ? br.bottom - r.top + 6 : br.top - r.top - 6) + 'px';
      tip.classList.add('on'); b.setAttribute('aria-describedby', 'mtip'); };
    tip.id = 'mtip';
    words.forEach(b => { b.addEventListener('pointerenter', () => showTip(b)); b.addEventListener('focus', () => showTip(b));
      b.addEventListener('pointerleave', () => tip.classList.remove('on')); b.addEventListener('blur', () => tip.classList.remove('on')); });
    let chosen = null, strength = 0;
    $('it').onclick = e => { const b = e.target.closest('button'); if (!b) return; strength = +b.dataset.v; $('it').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('shGo').disabled = !chosen; };
    words.forEach(b => b.onclick = () => {
      chosen = WORDS.find(w => w[0] === b.dataset.w);
      words.forEach(x => { x.classList.toggle('sel', x === b); x.classList.toggle('dim', x !== b); });
      const sh = $('sh'); sh.style.setProperty('--qc', QUADS[chosen[1]].c);
      $('shW').textContent = chosen[0]; $('shD').textContent = chosen[2]; sh.classList.add('up'); $('shGo').disabled = !strength;
      const r = mf.getBoundingClientRect(), br = b.getBoundingClientRect(); spot.style.left = (br.left + br.width / 2 - r.left) + 'px'; spot.style.top = (br.top + br.height / 2 - r.top) + 'px';
    });
    $('shGo').onclick = () => { if (chosen && strength && okTok(tok)) res({ word: chosen[0], quadrant: chosen[1], intensity: strength }); };
  });
}
NODES.feel = async (n, tok) => {
  removeReplay(); over(false); progress('feel');
  const title = R().neverAccused ? 'During the questioning, which emotion feels closest?' : 'At that moment, which emotion feels closest?';
  const first = await pickEmotion(title, [], tok); if (!okTok(tok)) return;
  R().emotion = first.word; R().quadrant = first.quadrant; R().intensity = first.intensity;
  K.ev('emotion', { word: R().emotion, intensity: R().intensity });
};

/* ---------------- 4. Rao's logbook: guess, see his page, rate again ---------------- */
const GUESSES = ['That I looked nervous', 'That I was lying', 'Something about my attitude', 'Just times and places'];
NODES.logbook = (n, tok) => new Promise(res => {
  progress('logbook'); over(false);
  K.showScreen(`<div class="sc">
    <h1>What do you think Rao was writing about you?</h1>
    <div class="chips col" id="gc">${GUESSES.map(g => `<button class="chip" aria-pressed="false">${esc(g)}</button>`).join('')}</div>
    <button class="pill" id="go" disabled>Show me his page</button></div>`);
  let guess = '';
  $('gc').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; guess = b.textContent; $('gc').querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); $('go').disabled = false; };
  $('go').onclick = async () => {
    R().logbookGuess = guess; K.ev('logbookReveal');
    const ex = R().neverAccused || R().markedExchange == null ? -1 : R().markedExchange;
    K.showScreen(`<div class="sc wide">
      <h1>This is what Rao wrote.</h1>
      <div class="lbgrid">
        <div class="lbleft">
          <div class="guesscard"><p class="small">You guessed:</p><div class="guess">${esc(guess)}</div></div>
          ${R().thought ? `<div class="guesscard th"><p class="small">At the moment you marked, you thought:</p><div class="guess">${esc(R().thought)}</div></div>` : ''}
        </div>
        <div class="lbwrap"><div class="paper" id="pp">${n.entries.map((e, i) => `<div class="${i === ex ? 'hl' : ''}">${esc(e)}</div>`).join('')}</div></div>
      </div>
      <button class="pill" id="go2" style="opacity:0;pointer-events:none;transition:opacity .4s">Continue</button></div>`);
    const lines = [...$('pp').children];
    lines.forEach(l => { l.style.clipPath = 'inset(0 100% 0 0)'; });
    for (const l of lines) { await K.sleep(250); const an = l.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'linear' }); an.onfinish = () => { l.style.clipPath = 'none'; }; await K.sleep(620); }
    setTimeout(() => lines.forEach(l => { l.style.clipPath = 'none'; }), 900);  // make sure every line ends fully visible
    const hl = $('pp').querySelector('.hl'); if (hl) hl.classList.add('on');
    $('go2').style.opacity = 1; $('go2').style.pointerEvents = 'auto';
    $('go2').onclick = () => (R().beliefBefore != null ? rerate() : (okTok(tok) && res()));
  };
  // the same question as before, with their first answer marked on the line
  function rerate() {
    K.showScreen(`<div class="sc">
      <h1>Knowing what he was writing…</h1>
      ${beliefSlider('bA', 'How sure are you now that they suspected you?', R().beliefBefore)}
      <p class="small">The small mark is what you said before: ${R().beliefBefore}%.</p>
      <button class="pill" id="go" disabled>Continue</button></div>`);
    let v = null; wireSlider('bA', x => { v = x; $('go').disabled = false; });
    $('go').onclick = () => { R().beliefAfter = v; R().reappraised = v < R().beliefBefore; K.ev('rerated', { before: R().beliefBefore, after: v }); if (okTok(tok)) res(); };
  }
});

/* ---------------- 5. debrief: what happened in you, then the close ---------------- */
const MOMENTS = { 1: 'Rao asked where you were', 2: 'Rao asked who was with you, and they looked at each other', 3: 'Meena said the laptop was there at seven', 4: 'Rao asked when you left and closed the logbook' };
const you = s => s.replace(/\bmyself\b/gi, 'yourself').replace(/\bI'm\b/g, "you're").replace(/\bmy\b/gi, 'your');
const SAMROWS = [['valence', 'Unpleasant → pleasant'], ['arousal', 'Calm → excited'], ['control', 'Powerless → in control']];
NODES.debrief = (n, tok) => new Promise(res => {
  removeReplay(); over(false); progress('debrief'); K.stopScene();
  const log = K.log, r = R();
  const next = fn => () => { if (okTok(tok)) fn(); };
  function mine() {
    const parts = [];
    if (r.neverAccused) parts.push(`You didn't feel suspected at any point${r.emotion ? `, and what you felt during the questioning was closest to <span class="em-word">${esc(r.emotion)}</span>` : ''}.`);
    else {
      parts.push(`When ${esc(MOMENTS[r.markedExchange] || 'they questioned you')},`);
      if (r.thoughts && r.thoughts.length) parts.push(`you thought <q>${esc(r.thoughts[0])}</q>,`);
      if (r.emotion) parts.push(`felt <span class="em-word">${esc(r.emotion)}</span>`);
      if (r.urge && r.urge.length) parts.push(`and wanted to ${esc(you(r.urge[0]).toLowerCase())}.`); else parts[parts.length - 1] += '.';
    }
    const shift = r.beliefBefore != null && r.beliefAfter != null
      ? `<div class="shift"><p class="small">How sure you were that they suspected you</p>
          <div class="sbar"><span class="sb" style="--w:${r.beliefBefore}%"><i>Then</i><b>${r.beliefBefore}%</b></span><span class="sb now" style="--w:${r.beliefAfter}%"><i>After his page</i><b>${r.beliefAfter}%</b></span></div></div>` : '';
    const cols = [['SAM-0', 'Before'], ['SAM-1', 'Right after'], ['SAM-2', 'Now']];
    const cell = (k, key) => { const v = log.sam[k] && log.sam[k][key]; return v ? `<div class="ac"><img src="ui/sam/${key}_${v}.webp" alt="${v} of 9"><span>${v}</span></div>` : '<div class="ac">—</div>'; };
    K.showScreen(`<div class="sc wide debrief">
      <h1>What happened in you</h1>
      <p class="summary">${parts.join(' ')}</p>
      <div class="dgrid">${shift}
        <div class="arc"><div></div>${cols.map(c => `<div class="ah">${c[1]}</div>`).join('')}
          ${SAMROWS.map(([key, lbl]) => `<div class="arl">${lbl}</div>${cols.map(c => cell(c[0], key)).join('')}`).join('')}</div></div>
      <button class="pill" id="go">Continue</button></div>`);
    $('go').onclick = next(close);
  }
  const ELSEWHERE = ['At home', 'With teachers or professors', 'At work', 'With friends', 'With police or security', 'Online', 'Nowhere really'];
  function close() {
    const marked = !r.neverAccused && r.markedExchange;
    const signal = r.thoughts && r.thoughts.length ? [`The thought <q>${esc(r.thoughts[0])}</q>`] : [];
    K.showScreen(`<div class="sc closesc">
      <h1>Nobody accused you.</h1>
      <p>Rao was putting together a timeline of the evening. You were the seventh person they asked.</p>
      <p>${marked ? `Everyone hears the same questions in the same room. At exchange ${r.markedExchange}, you heard suspicion.` : `You didn't hear suspicion in it. A lot of people do.`}</p>
      ${signal.length ? `<div class="signal2"><span>Your early signal</span><p>${signal.join(', and ')}.</p><p class="small">Next time you notice it, that's your cue to pause before you answer.</p></div>` : ''}
      <p class="q">Where else have you felt like this?</p>
      <div class="chips" id="ew">${ELSEWHERE.map(x => `<button class="chip" aria-pressed="false">${x}</button>`).join('')}</div>
      <button class="pill" id="go">Finish</button></div>`);
    const ew = new Set();
    $('ew').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const v = b.textContent;
      if (v === 'Nowhere really') { const on = !ew.has(v); ew.clear(); if (on) ew.add(v); } else { ew.delete('Nowhere really'); ew.has(v) ? ew.delete(v) : ew.add(v); }
      $('ew').querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', ew.has(x.textContent))); };
    $('go').onclick = () => { r.elsewhere = [...ew]; K.ev('debrief', { elsewhere: r.elsewhere }); if (okTok(tok)) res(); };
  }
  mine();
});

/* ---------------- 7. sharing data (only if the player chose to share) ---------------- */
const STEP = () => { const n = K.FLOW[window.WWY.idx]; return n ? (n.id || n.type) : ''; };
const RANK = { 'left early': 1, stopped: 2, 'scene done': 2, reflected: 3, completed: 4, feedback: 5 };
let sentRank = 0;
function flat(log, status) {
  const r = log.reflection || {}, sam = k => log.sam[k] || {}, e = log.env || {};
  const row = { sid: log.sid, status, lastStep: STEP(), startedAt: log.startedAt, durationS: Math.round(K.now() / 1000),
    lang: e.lang, tz: e.tz, device: e.device, screen: e.screen, cut: K.settings.cut, sound: K.settings.bed };
  ['SAM-0', 'SAM-1', 'SAM-2'].forEach(k => { row[k + '_pleasant'] = sam(k).valence ?? ''; row[k + '_excited'] = sam(k).arousal ?? ''; row[k + '_inControl'] = sam(k).control ?? ''; });
  log.choices.forEach(c => { row[c.id + '_code'] = c.code; row[c.id + '_rt_s'] = (c.rtMs / 1000).toFixed(2); });
  Object.assign(row, {
    neverAccused: r.neverAccused ?? '', markedExchange: r.markedExchange ?? '', markedAt_s: r.markedAt ?? '',
    thoughts: (r.thoughts || []).join('; '), beliefBefore: r.beliefBefore ?? '', beliefAfter: r.beliefAfter ?? '',
    urge: (r.urge || []).join('; '), actionLine: r.actionLine || '', emotion: r.emotion || '', intensity: r.intensity ?? '',
    logbookGuess: r.logbookGuess || '', elsewhere: (r.elsewhere || []).join('; '),
    takeaway: log.feedback ? log.feedback.takeaway : '', rating: log.feedback ? log.feedback.rating ?? '' : '', hasVoice: !!(log.feedback && log.feedback.voice)
  });
  return row;
}
// sends one snapshot of the session; the sheet keeps one row per player and updates it as they go
function sendData(status, beacon) {
  const log = K.log, url = window.WWY_DATA_URL;
  if (!url || !log || !log.shared || log.dev || (RANK[status] || 0) < sentRank) return Promise.resolve();
  sentRank = RANK[status] || 0;
  const payload = { sid: log.sid, status, row: flat(log, status), log: { ...log, feedback: log.feedback ? { ...log.feedback, voice: undefined } : undefined } };
  if (status === 'feedback' && log.feedback && log.feedback.voice) payload.voice = log.feedback.voice;
  const body = JSON.stringify(payload);
  if (beacon && navigator.sendBeacon) { navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' })); return Promise.resolve(); }
  return fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, keepalive: body.length < 60000 }).catch(() => {});
}
// checkpoints, so people who leave halfway still show where they stopped
const samNode = NODES.sam;
NODES.sam = async (n, tok) => { await samNode(n, tok); if (n.id === 'SAM-1') sendData('scene done'); if (n.id === 'SAM-2') sendData('reflected'); };
addEventListener('pagehide', () => { if (sentRank < RANK.completed) sendData('left early', true); });
const ESC_STOP = () => { const l = K.log; return l && l.events.some(e => e.what === 'stopped'); };

/* ---------------- 8. end: takeaway (typed or spoken), then thanks ---------------- */
function recorder(onChange) {
  let rec = null, chunks = [], stream = null, timer = 0, started = 0, blob = null;
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  const stop = () => { if (rec && rec.state === 'recording') rec.stop(); clearInterval(timer); };
  return {
    ok: !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
    get blob() { return blob; },
    async start() {
      blob = null; chunks = [];
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined);
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.onstop = () => { blob = new Blob(chunks, { type: rec.mimeType || type || 'audio/webm' }); stream.getTracks().forEach(t => t.stop()); onChange('done', 0); };
      rec.start(); started = Date.now();
      timer = setInterval(() => { const s = (Date.now() - started) / 1000; onChange('rec', s); if (s >= 180) stop(); }, 250);
      onChange('rec', 0);
    },
    stop, clear() { blob = null; }
  };
}
const toB64 = blob => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.readAsDataURL(blob); });
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function thanks(sent) {
  K.showScreen(`<div class="sc">
    <h1>Thank you for playing</h1>
    <p>The next time a question feels like an accusation, notice what goes through your head before you answer.</p>
    ${sent ? '<p class="small">Your answers were sent. They help shape what this becomes next.</p>' : ''}
    <p class="small">If this brought up something heavy, talk to someone you trust.</p>
    <p class="small"><i>Where Were You?</i> is a design thesis project by Himanshu Sejwar, B.Des, IIT Delhi.</p>
    <button class="pill" id="playAgain">Play again</button></div>`);
  $('playAgain').onclick = () => { sentRank = 0; K.restart(); };
}

NODES.end = (n, tok) => new Promise(() => {
  removeReplay(); over(false); progress(null); K.stopScene(); K.clearMedia(); K.setTag(null); K.soundReset(true); K.roomOn(false);
  if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  const log = K.log;
  if (!log || !log.shared || !window.WWY_DATA_URL) { thanks(false); return; }
  sendData(ESC_STOP() ? 'stopped' : 'completed');
  let rating = 0;
  const mic = recorder((state, s) => {
    const b = $('recBtn'), t = $('recT'); if (!b) return;
    if (state === 'rec') { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg><span>Stop recording</span>'; b.classList.add('on'); t.textContent = mmss(s) + ' / 3:00'; }
    if (state === 'done') { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg><span>Record again</span>'; b.classList.remove('on'); const a = $('recPlay'); a.src = URL.createObjectURL(mic.blob); a.hidden = false; t.textContent = 'Voice note ready'; }
  });
  K.showScreen(`<div class="sc fb">
    <h1>Before you go</h1>
    <p class="q">What will you take away from this?</p>
    <textarea id="tk" rows="3" maxlength="1500" placeholder="A line or two is enough. Please don't include your name."></textarea>
    ${mic.ok ? `<div class="recrow"><button type="button" class="mbtn mic" id="recBtn"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg><span>Say it out loud instead</span></button><span class="small" id="recT">Up to 3 minutes, sent with your answers</span><audio id="recPlay" controls hidden></audio></div>` : ''}
    <p class="q">How was this for you?</p>
    <div class="rate" id="rt" role="radiogroup" aria-label="How was this for you">${[1, 2, 3, 4, 5].map(i => `<button type="button" aria-pressed="false" data-v="${i}">${i}</button>`).join('')}<span class="small">1 · not for me &nbsp; 5 · really worth it</span></div>
    <div class="row"><button class="pill" id="send">Send</button><button class="mbtn" id="skip">Skip</button></div></div>`);
  $('rt').onclick = e => { const b = e.target.closest('button'); if (!b) return; rating = +b.dataset.v; $('rt').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  if (mic.ok) $('recBtn').onclick = async () => {
    if ($('recBtn').classList.contains('on')) { mic.stop(); return; }
    try { $('recPlay').hidden = true; await mic.start(); } catch (e) { $('recT').textContent = 'Microphone not available. You can type instead.'; }
  };
  $('skip').onclick = () => { mic.stop(); thanks(true); };
  $('send').onclick = async () => {
    mic.stop(); $('send').disabled = true; $('send').textContent = 'Sending…';
    await new Promise(r => setTimeout(r, 300));
    const fb = { takeaway: ($('tk').value || '').trim().slice(0, 1500), rating: rating || null };
    if (mic.blob && mic.blob.size) fb.voice = { type: mic.blob.type, data: await toB64(mic.blob) };
    log.feedback = fb; K.ev('feedback', { rating: fb.rating, typed: !!fb.takeaway, voice: !!fb.voice });
    await sendData('feedback');
    thanks(true);
  };
});
})();
