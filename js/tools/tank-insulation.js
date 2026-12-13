/* Tank insulation comparison. Model and sketch code as in the draft; interface strings are localised (EN/DE). */
/* Interface strings, English and German. The calculation code below is unchanged from the draft. */
const LANG = (document.documentElement.lang || 'en').slice(0, 2) === 'de' ? 'de' : 'en';
const I = {
en: {
  locale:'en-GB', days:' days', hours:' hours', underHour:'under 1 hour',
  perliteTitle:'Vacuum + perlite', perliteSub:'200 mm gap', perliteKind:'Double-walled tank, evacuated gap filled with perlite powder',
  mliTitle:'Vacuum + MLI', mliSub:'50 mm gap, foil layers', mliKind:'Double-walled tank, evacuated gap with multilayer foil',
  boil:'Boil-off if vented', kgDay:'kg/day', heatIn:'Heat in', jacket:'Outer jacket', surface:' surface', vessel:'Inner vessel', inside:' inside',
  fullStart:' % full at start', wool:'Mineral wool',
  ariaVac:(n,q,h)=>`Cross-section of a vacuum insulated ${n} tank: ${q} W heat inflow, holding time ${h}.`,
  ariaWool:(n,q,h)=>`Cross-section of a mineral wool insulated ${n} tank: ${q} W heat inflow, holding time ${h}.`,
  woolKind:'Single-walled tank, mineral wool under sheet-metal cladding',
  holdFull:(a,b)=>`closed tank, ${a} bar(g) until liquid-full at ${b} bar(g)`, holdRange:(a,b)=>`closed tank, ${a} → ${b} bar(g)`,
  perDay:' %/day', ventedKg:' kg/day, vented',
  noteVac:n=>`The usual design for pressurised cryogenic tanks. Supports and pipework account for about ${n} % of the remaining heat inflow.`,
  warnLh2:'Comparison only, not a buildable design: at −253 °C air liquefies and freezes inside open insulation.',
  warnLin:'Marginal in practice: at atmospheric pressure LIN is colder than the dew point of air (about −191 °C), so open insulation needs a gas-tight vapour barrier.',
  warnLng:'Needs a gas-tight vapour barrier. Moisture and ice raise the conductivity over time, so real values drift above the dry figure used here.',
  take:(x,n)=>`With these settings the vacuum tank lets in <strong>${x} times less heat</strong>, so it holds pressure ${x} times longer and loses ${x} times less ${n} when vented.`,
  takeFull:p=>` At this fill level the tank becomes liquid-full at ${p} bar(g), before the relief valve setting, so the holding time is counted to that point.`,
  rows:{dia:'Inner vessel, diameter × height', area:'Inner surface', dT:'Temperature difference ΔT', thick:'Insulation thickness', k:'Conductivity', qIns:'Heat through insulation', sup:'Supports and pipework', qTot:'Total heat inflow', cont:'Contents at start', en:p=>`Energy absorbed up to ${p} bar(g)`, bo:'Boil-off, vented', hold:'Holding time'}
},
de: {
  locale:'de-DE', days:' Tage', hours:' Stunden', underHour:'unter 1 Stunde',
  perliteTitle:'Vakuum + Perlite', perliteSub:'200 mm Spalt', perliteKind:'Doppelwandiger Tank, evakuierter Spalt mit Perlite-Pulver',
  mliTitle:'Vakuum + MLI', mliSub:'50 mm Spalt, Folienlagen', mliKind:'Doppelwandiger Tank, evakuierter Spalt mit Mehrlagenisolierung (MLI)',
  boil:'Boil-off bei offener Entlüftung', kgDay:'kg/Tag', heatIn:'Wärmeeintrag', jacket:'Außenmantel', surface:' Oberfläche', vessel:'Innenbehälter', inside:' innen',
  fullStart:' % gefüllt zu Beginn', wool:'Mineralwolle',
  ariaVac:(n,q,h)=>`Querschnitt eines vakuumisolierten ${n}-Tanks: ${q} W Wärmeeintrag, Standzeit ${h}.`,
  ariaWool:(n,q,h)=>`Querschnitt eines mit Mineralwolle isolierten ${n}-Tanks: ${q} W Wärmeeintrag, Standzeit ${h}.`,
  woolKind:'Einwandiger Tank, Mineralwolle unter Blechmantel',
  holdFull:(a,b)=>`geschlossener Tank, ${a} bar(g) bis voll mit Flüssigkeit bei ${b} bar(g)`, holdRange:(a,b)=>`geschlossener Tank, ${a} → ${b} bar(g)`,
  perDay:' %/Tag', ventedKg:' kg/Tag, abgeblasen',
  noteVac:n=>`Die übliche Bauart für druckbeaufschlagte Kryotanks. Stützen und Rohrleitungen machen rund ${n} % des verbleibenden Wärmeeintrags aus.`,
  warnLh2:'Nur zum Vergleich, keine ausführbare Bauart: Bei −253 °C verflüssigt und gefriert Luft in offener Isolierung.',
  warnLin:'In der Praxis grenzwertig: Bei Atmosphärendruck ist LIN kälter als der Taupunkt von Luft (etwa −191 °C), daher braucht offene Isolierung eine gasdichte Dampfsperre.',
  warnLng:'Benötigt eine gasdichte Dampfsperre. Feuchtigkeit und Eis erhöhen mit der Zeit die Wärmeleitfähigkeit, daher liegen reale Werte über dem hier verwendeten Trockenwert.',
  take:(x,n)=>`Mit diesen Einstellungen lässt der Vakuumtank <strong>${x}-mal weniger Wärme</strong> ein, hält den Druck also ${x}-mal länger und verliert beim Abblasen ${x}-mal weniger ${n}.`,
  takeFull:p=>` Bei diesem Füllgrad ist der Tank bei ${p} bar(g) voll mit Flüssigkeit, noch vor dem Ansprechdruck des Sicherheitsventils; die Standzeit wird bis zu diesem Punkt gerechnet.`,
  rows:{dia:'Innenbehälter, Durchmesser × Höhe', area:'Innere Oberfläche', dT:'Temperaturdifferenz ΔT', thick:'Isolierdicke', k:'Wärmeleitfähigkeit', qIns:'Wärme durch die Isolierung', sup:'Stützen und Rohrleitungen', qTot:'Gesamter Wärmeeintrag', cont:'Inhalt zu Beginn', en:p=>`Aufgenommene Energie bis ${p} bar(g)`, bo:'Boil-off, abgeblasen', hold:'Standzeit'}
}
}[LANG];

const MEDIA = {
  lng:{name:'LNG', vac:'perlite', set:8, setMax:16},
  lin:{name:'LIN', vac:'perlite', set:8, setMax:16},
  lh2:{name:'LH₂', vac:'mli', set:5, setMax:9}
};
const VAC = {
  perlite:{k:0.0015, s:0.2, title:I.perliteTitle, sub:I.perliteSub, kind:I.perliteKind},
  mli:{k:0.0001, s:0.05, title:I.mliTitle, sub:I.mliSub, kind:I.mliKind}
};
const H_OUT = 8, P_ATM = 1.01325;
const $ = id => document.getElementById(id);

function sat(key, p){
  const t = PROPS[key].t, n = t.length;
  let x = (p - t[0][0]) / 0.5; x = Math.max(0, Math.min(n - 1, x));
  const i = Math.min(n - 2, Math.floor(x)), f = x - i, a = t[i], b = t[i + 1];
  const L = j => a[j] + (b[j] - a[j]) * f;
  return {T:L(1), rl:L(2), rv:L(3), ul:L(4), uv:L(5)};
}
function shell(D, H, dT, k, s, h){
  const Do = D + 2 * s;
  let Rc = Math.log(Do / D) / (2 * Math.PI * k * H);
  if (h) Rc += 1 / (h * Math.PI * Do * H);
  const Am = Math.PI / 4 * ((D + Do) / 2) ** 2;
  let Re = s / (k * Am);
  if (h) Re += 1 / (h * Math.PI / 4 * Do * Do);
  const Qc = dT / Rc;
  return {Q: Qc + 2 * dT / Re, dTs: Qc / (H_OUT * Math.PI * Do * H)};
}
function model(p){
  const pr = PROPS[p.medium];
  const D = Math.cbrt(p.V / (0.75 * Math.PI)), H = 3 * D;
  const Ai = Math.PI * D * H + Math.PI / 2 * D * D;
  const dT = p.Tamb + 273.15 - pr.Tb;
  const v = VAC[p.vac];
  const Qsup = 0.3 * shell(D, H, dT, VAC.perlite.k, VAC.perlite.s).Q;
  const sv = shell(D, H, dT, v.k, v.s), sw = shell(D, H, dT, p.lam, p.sW, H_OUT);
  const p1 = p.pg1 + P_ATM, p2 = p.pg2 + P_ATM;
  const s1 = sat(p.medium, p1);
  const rho = p.fill * s1.rl + (1 - p.fill) * s1.rv;
  const U1 = p.fill * s1.rl * s1.ul + (1 - p.fill) * s1.rv * s1.uv;
  let pend = p2, full = false;
  for (let q = p1; q < p2; q += 0.02){ if (sat(p.medium, q).rl < rho){ pend = q; full = true; break; } }
  const s2 = sat(p.medium, pend);
  const phi2 = Math.min(1, (rho - s2.rv) / (s2.rl - s2.rv));
  const U2 = phi2 * s2.rl * s2.ul + (1 - phi2) * s2.rv * s2.uv;
  const dU = p.V * (U2 - U1) * 1000;            // J
  const mliq = p.V * p.fill * pr.rhoL;          // kg
  const opt = (Qins, s, dTs) => {
    const Q = Qins + Qsup, bo = Q / (pr.hfg * 1000) * 86400;
    return {Q, Qins, s, q: Q / Ai, bo, pct: bo / mliq * 100, hold: dU / Q / 86400, Ts: p.Tamb - dTs};
  };
  return {D, H, Ai, dT, Qsup, dU, m: p.V * rho, pend: pend - P_ATM, full, Tliq: pr.Tb - 273.15,
          vac: opt(sv.Q, v.s, sv.dTs), wool: opt(sw.Q, p.sW, sw.dTs)};
}

/* ---------- formatting ---------- */
const nf = (x, d = 0) => x.toLocaleString(I.locale, {minimumFractionDigits:d, maximumFractionDigits:d});
const sig = x => x >= 100 ? nf(Math.round(x / 10) * 10) : x >= 10 ? nf(x) : x >= 1 ? nf(x, 1) : nf(x, 2);
const fmtHold = d => d >= 10 ? nf(d) + I.days : d >= 1 ? nf(d, 1) + I.days : d * 24 >= 1 ? nf(d * 24) + I.hours : I.underHour;
const fmtT = c => (c < 0 ? '−' : '') + nf(Math.abs(c)) + ' °C';
const fmtX = x => x >= 10 ? nf(x) : nf(x, 1);

/* ---------- sketch ---------- */
function sketch(o, c){
  const cx = 140, base = 360, lx = 226, sc = c.sc;
  const Do = (c.D + 2 * o.s) * sc, Ho = (c.H + 2 * o.s) * sc, Di = c.D * sc, Hi = c.H * sc;
  const top = base - Ho, xi = cx - Di / 2, yi = top + o.s * sc, id = o.id;
  const r2 = n => Math.round(n * 10) / 10;
  const aw = Math.max(1, 14 * o.q / c.qmax), hl = Math.max(7, aw * 1.1), hh = Math.max(3.5, aw * 0.85);
  const vw = Math.max(1, 10 * o.Q / c.Qmax), vl = Math.max(6, vw * 1.1), vh = Math.max(3.5, vw * 0.85);
  const ylev = yi + Hi * (1 - c.fill);
  let s = `<svg viewBox="0 0 380 400" role="img" aria-label="${o.aria}"><defs>`;
  s += `<clipPath id="${id}-clip"><rect x="${r2(xi)}" y="${r2(yi)}" width="${r2(Di)}" height="${r2(Hi)}" rx="${r2(Di / 2)}" ry="${r2(Di / 4)}"/></clipPath>`;
  s += o.wool
    ? `<pattern id="${id}-pat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="s-hatch" x1="0" y1="0" x2="0" y2="7"/></pattern>`
    : `<pattern id="${id}-pat" width="6" height="6" patternUnits="userSpaceOnUse"><circle class="s-dot" cx="3" cy="3" r="0.6"/></pattern>`;
  s += `</defs>`;
  // ground and legs
  s += `<line class="s-ground" x1="${r2(cx - Do / 2 - 16)}" y1="${base + 10}" x2="${r2(cx + Do / 2 + 16)}" y2="${base + 10}"/>`;
  for (const k of [-0.3, 0.3]) s += `<line class="s-steel" x1="${r2(cx + k * Do)}" y1="${r2(base - Do / 6)}" x2="${r2(cx + k * Do)}" y2="${base + 10}"/>`;
  // jacket with insulation fill
  const jr = `x="${r2(cx - Do / 2)}" y="${r2(top)}" width="${r2(Do)}" height="${r2(Ho)}" rx="${r2(Do / 2)}" ry="${r2(Do / 4)}"`;
  s += `<rect class="${o.wool ? 's-woolfill' : 's-vacfill'}" ${jr}/><rect fill="url(#${id}-pat)" ${jr}/><rect class="s-jacket" ${jr}/>`;
  // inner vessel, liquid
  const ir = `x="${r2(xi)}" y="${r2(yi)}" width="${r2(Di)}" height="${r2(Hi)}" rx="${r2(Di / 2)}" ry="${r2(Di / 4)}"`;
  s += `<rect class="s-vessel" ${ir}/>`;
  s += `<rect class="s-liquid" clip-path="url(#${id}-clip)" x="${r2(xi)}" y="${r2(ylev)}" width="${r2(Di)}" height="${r2(yi + Hi - ylev)}"/>`;
  s += `<rect class="s-vessel-line" ${ir}/>`;
  // vent and vapour arrow
  s += `<line class="s-vap" stroke-width="${r2(vw)}" x1="${cx}" y1="${r2(top - 2)}" x2="${cx}" y2="${r2(top - 30 + vl)}"/>`;
  s += `<polygon class="s-vapfill" points="${cx},${r2(top - 34)} ${r2(cx - vh)},${r2(top - 30 + vl)} ${r2(cx + vh)},${r2(top - 30 + vl)}"/>`;
  s += `<text class="s-s" x="${cx + 18}" y="${r2(top - 24)}">${I.boil}</text><text class="s-cv" x="${cx + 18}" y="${r2(top - 10)}">${sig(o.bo)} ${I.kgDay}</text>`;
  // heat arrows, drawn through the insulation to the inner vessel wall
  for (const f of [0.3, 0.5, 0.7]){
    const y = top + Ho * f, tip = xi - 1.5;
    s += `<line class="s-heat" stroke-width="${r2(aw)}" x1="14" y1="${r2(y)}" x2="${r2(tip - hl)}" y2="${r2(y)}"/>`;
    s += `<polygon class="s-heatfill" points="${r2(tip)},${r2(y)} ${r2(tip - hl)},${r2(y - hh)} ${r2(tip - hl)},${r2(y + hh)}"/>`;
  }
  const hy = top + Ho * 0.3 - aw / 2 - 8;
  s += `<text class="s-s" x="14" y="${r2(hy - 14)}">${I.heatIn}</text><text class="s-hv" x="14" y="${r2(hy)}">${sig(o.q)} W/m²</text>`;
  // labels with leaders
  const labs = [
    [cx + Do / 2, 0.24, I.jacket, fmtT(o.Ts) + I.surface],
    [cx + Di / 2 + o.s * sc / 2, 0.42, o.title, o.sub],
    [cx + Di / 2, 0.60, I.vessel, fmtT(c.Tliq) + I.inside],
    [cx + Di * 0.2, 0.78, c.name, nf(c.fill * 100) + I.fullStart]
  ];
  for (const [x, f, t, u] of labs){
    const y = top + Ho * f;
    s += `<line class="s-lead" x1="${r2(x)}" y1="${r2(y)}" x2="${lx - 6}" y2="${r2(y)}"/><circle class="s-leaddot" cx="${r2(x)}" cy="${r2(y)}" r="2"/>`;
    s += `<text class="s-t" x="${lx}" y="${r2(y - 1)}">${t}</text><text class="s-s" x="${lx}" y="${r2(y + 12)}">${u}</text>`;
  }
  // scale bar
  s += `<line class="s-lead" x1="14" y1="390" x2="${r2(14 + sc)}" y2="390"/><line class="s-lead" x1="14" y1="386" x2="14" y2="394"/><line class="s-lead" x1="${r2(14 + sc)}" y1="386" x2="${r2(14 + sc)}" y2="394"/>`;
  s += `<text class="s-s" x="${r2(14 + sc + 6)}" y="394">1 m</text></svg>`;
  return s;
}

/* ---------- render ---------- */
function params(){
  return {
    medium: document.querySelector('input[name=medium]:checked').value,
    V: +$('vol').value, sW: +$('wool').value / 1000, fill: +$('fill').value / 100,
    Tamb: +$('tamb').value, pg1: +$('p1').value, pg2: +$('p2').value, lam: +$('lam').value, vac: $('vac').value
  };
}
function render(){
  const p = params(), md = MEDIA[p.medium], r = model(p), v = VAC[p.vac];
  $('o-vol').textContent = nf(p.V) + ' m³';
  $('o-wool').textContent = nf(p.sW * 1000) + ' mm';
  $('o-fill').textContent = nf(p.fill * 100) + ' %';
  $('o-tamb').textContent = fmtT(p.Tamb);
  $('o-p1').textContent = nf(p.pg1, 1) + ' bar(g)';
  $('o-p2').textContent = nf(p.pg2, 1) + ' bar(g)';
  $('o-lam').textContent = nf(p.lam, 3) + ' W/mK';

  const DoMax = r.D + 2 * Math.max(v.s, p.sW), HoMax = r.H + 2 * Math.max(v.s, p.sW);
  const c = {D:r.D, H:r.H, sc:Math.min(290 / HoMax, 130 / DoMax), qmax:Math.max(r.vac.q, r.wool.q),
             Qmax:Math.max(r.vac.Q, r.wool.Q), fill:p.fill, Tliq:r.Tliq, name:md.name};
  const ratio = r.wool.Q / r.vac.Q;
  $('sk-vac').innerHTML = sketch({...r.vac, id:'v', wool:false, title:v.title, sub:v.sub,
    aria:I.ariaVac(md.name, sig(r.vac.Q), fmtHold(r.vac.hold))}, c);
  $('sk-wool').innerHTML = sketch({...r.wool, id:'w', wool:true, title:I.wool, sub:`${nf(p.sW * 1000)} mm · λ ${nf(p.lam, 3)}`,
    aria:I.ariaWool(md.name, sig(r.wool.Q), fmtHold(r.wool.hold))}, c);
  $('kind-vac').textContent = v.kind;
  $('kind-wool').textContent = I.woolKind;

  const holdSub = r.full
    ? I.holdFull(nf(p.pg1, 1), nf(r.pend, 1))
    : I.holdRange(nf(p.pg1, 1), nf(p.pg2, 1));
  for (const k of ['vac', 'wool']){
    const o = r[k];
    $('hold-' + k).textContent = fmtHold(o.hold);
    $('holds-' + k).textContent = holdSub;
    $('q-' + k).textContent = sig(o.Q) + ' W';
    $('bo-' + k).textContent = sig(o.pct) + I.perDay;
    $('bos-' + k).textContent = sig(o.bo) + I.ventedKg;
    $('barv-' + k).textContent = fmtHold(o.hold);
    $('bar-' + k).style.width = Math.max(0.5, o.hold / Math.max(r.vac.hold, r.wool.hold) * 100) + '%';
  }
  $('note-vac').textContent = I.noteVac(nf(r.Qsup / r.vac.Q * 100));
  const nw = $('note-wool');
  nw.className = 'note' + (p.medium === 'lng' ? '' : ' warn');
  nw.textContent = p.medium === 'lh2'
    ? I.warnLh2
    : p.medium === 'lin'
      ? I.warnLin
      : I.warnLng;
  $('takeaway').innerHTML = I.take(fmtX(ratio), md.name)
    + (r.full ? I.takeFull(nf(r.pend, 1)) : '');

  const row = (a, b, c2) => `<tr><td>${a}</td><td class="n">${b}</td><td class="n">${c2 === undefined ? b : c2}</td></tr>`;
  $('calc-rows').innerHTML =
    row(I.rows.dia, `${nf(r.D, 2)} × ${nf(r.H, 2)} m`) +
    row(I.rows.area, `${nf(r.Ai, 1)} m²`) +
    row(I.rows.dT, `${nf(r.dT)} K`) +
    row(I.rows.thick, `${nf(r.vac.s * 1000)} mm`, `${nf(r.wool.s * 1000)} mm`) +
    row(I.rows.k, `${nf(v.k * 1000, 1)} mW/mK`, `${nf(p.lam * 1000)} mW/mK`) +
    row(I.rows.qIns, `${sig(r.vac.Qins)} W`, `${sig(r.wool.Qins)} W`) +
    row(I.rows.sup, `${sig(r.Qsup)} W`) +
    row(I.rows.qTot, `${sig(r.vac.Q)} W`, `${sig(r.wool.Q)} W`) +
    row(I.rows.cont, `${nf(Math.round(r.m / 10) * 10)} kg`) +
    row(I.rows.en(nf(r.pend, 1)), `${nf(r.dU / 1e6)} MJ`) +
    row(I.rows.bo, `${sig(r.vac.bo)} ${I.kgDay}`, `${sig(r.wool.bo)} ${I.kgDay}`) +
    row(I.rows.hold, fmtHold(r.vac.hold), fmtHold(r.wool.hold));
}
function onMedium(){
  const md = MEDIA[document.querySelector('input[name=medium]:checked').value];
  $('vac').value = md.vac; $('p2').max = md.setMax; $('p2').value = md.set;
  render();
}
document.querySelectorAll('input[name=medium]').forEach(e => e.addEventListener('change', onMedium));
['vol','wool','fill','tamb','p1','p2','lam'].forEach(id => $(id).addEventListener('input', render));
$('vac').addEventListener('change', render);
render();