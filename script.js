/* ============ CONFIGURAÇÃO ============ */
const CONFIG = {
  whatsapp: '5587991938088',
  webhook: '',
  endereco: 'R. João F. da Costa, 25 - Francisco Simão Dos Santos Figueira, Garanhuns - PE, 55291-110', // preencher
  mapa: 'https://maps.app.goo.gl/fE99aynwLseNLngTA'                                            // link do Google Maps
};

const SAVE_KEY = 'ea_cliente';
const loadClient = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || null; } catch { return null; } };
const saveClient = c => { try { c ? localStorage.setItem(SAVE_KEY, JSON.stringify(c)) : localStorage.removeItem(SAVE_KEY); } catch { } };

/* ============ UTILITÁRIOS ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dur = m => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`;

/* ============ API ============ */
async function api(path, opts = {}) {
  const r = await fetch('/api' + path, {
    method: opts.method || 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.erro || 'Erro de conexão'); e.status = r.status; throw e; }
  return data;
}

/* ============ DADOS (lista de reserva; a oficial vem de /api/servicos) ============ */
let SERVICES = [
  { id: 'limpeza', name: 'Limpeza de pele', desc: 'Remove impurezas e cravos e deixa a pele renovada e luminosa.', price: 120, mins: 90 },
  { id: 'design', name: 'Design de sobrancelha', desc: 'Formato desenhado para valorizar o seu rosto.', price: 40, mins: 60 },
  { id: 'design_henna', name: 'Design de sobrancelha com henna', desc: 'Preenche falhas e dá definição com efeito natural.', price: 45, mins: 60 },
  { id: 'design_tintura', name: 'Design de sobrancelha com tintura', desc: 'Cor uniforme e fios realçados por mais tempo.', price: 55, mins: 60 },
  { id: 'micropigmentacao', name: 'Micropigmentação', desc: 'Sobrancelhas definidas e preenchidas por muito mais tempo.', price: 350, mins: 90 },
  { id: 'brow_lamination', name: 'Brow Lamination', desc: 'Fios alinhados e volume para sobrancelhas mais cheias.', price: 80, mins: 90 },
];

const STORIES = [
  { name: 'Design', cover: 'static/stories/design-capa.jpeg', slides: [
    { t: 'Design de sobrancelha', img: 'static/stories/design-1.jpeg',  c: ['#ECE9E3', '#7B7D74'] },
    /*{ t: 'Formato ideal',         img: 'static/stories/design-2.jpeg',   c: ['#D9B5A0', '#4E5049'] }*/] },
  { name: 'Henna', cover: 'static/stories/henna-capa.jpeg', slides: [
    { t: 'Design com henna', img: 'static/stories/henna-1.jpeg', c: ['#D9B5A0', '#B87350'] }, 
    /*{ t: 'Antes e depois', img: 'static/stories/design-1.jpeg', c: ['#ECE9E3', '#B87350'] }*/] },
  { name: 'Tintura', cover: 'static/stories/tintura-capa.jpeg', slides: [
    { t: 'Design com tintura', img: 'static/stories/tintura-1.jpeg', c: ['#A9AAA2', '#4E5049'] }, 
    /*{ t: 'Fios realçados', img: 'static/stories/design-1.jpeg', c: ['#ECE9E3', '#7B7D74'] }*/] },
  { name: 'Brow', cover: 'static/stories/brow-capa.jpeg', slides: [
    { t: 'Brow Lamination', img: 'static/stories/brow-1.jpeg', c: ['#F3E4DA', '#B87350'] }, 
    /*{ t: 'Pele renovada', img: 'static/stories/design-1.jpeg', c: ['#ECE9E3', '#9A5D3F'] }*/] },
];

const REVIEWS = [
  ['Minhas sobrancelhas nunca ficaram tão bonitas e naturais!', 'Thays A.'],
  ['Atendimento delicado e ambiente muito aconchegante.', 'Natália R.'],
  ['A limpeza de pele deixou meu rosto renovado. Recomendo!', 'Jamile M.'],
  ['Agendei pelo site em segundos. Super prático!', 'Jacielle T.'],
];

/* ============ PÁGINA INICIAL (index.html) ============ */
function initHome() {
  const brk = n => n.replace(/^Micropigmentação$/i, 'Micro&shy;pigmentação');
  $('#svcGrid').innerHTML = SERVICES.map(s => `
    <a class="card rv" href="agendamento.html?s=${s.id}"><h3>${brk(s.name)}</h3><p>${s.desc}</p>
    <div class="meta"><span>⏱ ${dur(s.mins)}</span><b>${fmt(s.price)}</b></div><span class="go">Agendar →</span></a>`).join('');

  $('#rev').innerHTML = REVIEWS.map((r, i) => `
    <article><div class="stars" aria-label="5 estrelas">${'<img src="static/ico-estrela.svg" alt="" width="18" height="18">'.repeat(5)}</div>
    <p>“${r[0]}”</p>
    <div class="who" style="display:flex;flex-direction:row;align-items:center;gap:.9rem;margin-top:1.4rem"><img src="static/avatar-${i + 1}.png" alt="${r[1]}" width="48" height="48" loading="lazy" style="width:48px;height:48px;min-width:48px;border-radius:50%;object-fit:cover;aspect-ratio:1/1;flex:none;border:2px solid #B87350" onerror="this.style.display='none'"><b>${r[1]}</b></div></article>`).join('');

  const bgOf = s => s.img ? `url(${s.img})` : `linear-gradient(160deg,${s.c[0]},${s.c[1]})`;
  $('#hl').innerHTML = STORIES.map((s, i) => `
    <button data-st="${i}"><div class="ring"><i style="background-image:${bgOf(s.slides[0])}"></i></div><span>${s.name}</span></button>`).join('');

  /* ----- Stories ----- */
  const SLIDE_MS = 5000;
  let si = 0, sj = 0, sp = 0, timer, held = false;

  const openStory = i => { si = i; sj = 0; $('#sv').hidden = false; document.body.style.overflow = 'hidden'; showSlide(); };
  const closeStory = () => { clearInterval(timer); $('#sv').hidden = true; document.body.style.overflow = ''; };

  function showSlide() {
    const st = STORIES[si], sl = st.slides[sj];
    $('#svBg').style.backgroundImage = bgOf(sl);
    $('#svName').textContent = st.name;
    $('#svTitle').textContent = sl.t;
    $('#svBars').innerHTML = st.slides.map(() => '<div><i></i></div>').join('');
    $$('#svBars i').forEach((el, k) => el.style.width = k < sj ? '100%' : '0');
    sp = 0; clearInterval(timer);
    timer = setInterval(() => {
      if (held) return;
      sp += 50;
      $$('#svBars i')[sj].style.width = (sp / SLIDE_MS * 100) + '%';
      if (sp >= SLIDE_MS) next();
    }, 50);
  }
  function next() {
    if (sj < STORIES[si].slides.length - 1) { sj++; showSlide(); }
    else if (si < STORIES.length - 1) { si++; sj = 0; showSlide(); }
    else closeStory();
  }
  function prev() {
    if (sj > 0) { sj--; showSlide(); }
    else if (si > 0) { si--; sj = 0; showSlide(); }
    else showSlide();
  }

  $('#hl').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) openStory(+b.dataset.st); });
  $('#svNext').onclick = next;
  $('#svPrev').onclick = prev;
  $('#svClose').onclick = closeStory;
  ['mousedown', 'touchstart'].forEach(ev => $('.sv-card').addEventListener(ev, () => held = true, { passive: true }));
  ['mouseup', 'touchend', 'mouseleave'].forEach(ev => $('.sv-card').addEventListener(ev, () => held = false));
  addEventListener('keydown', e => {
    if ($('#sv').hidden) return;
    if (e.key === 'Escape') closeStory();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });
}

function addToCalendar({ titulo, data, hora, mins, descricao, local }) {
  const start = new Date(`${data}T${hora}:00-03:00`); // Garanhuns (America/Recife)
  const end = new Date(start.getTime() + mins * 60000);
  const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Eduarda Araujo Beauty Clinic//Agendamento//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}-${data}${hora.replace(':', '')}@studioeduardaarauj`,
    `DTSTAMP:${z(new Date())}`,
    `DTSTART:${z(start)}`,
    `DTEND:${z(end)}`,
    `SUMMARY:${esc(titulo)}`,
    `DESCRIPTION:${esc(descricao)}`,
    `LOCATION:${esc(local)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Seu horário é daqui a 1 hora',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Seu horário é amanhã',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agendamento-eduarda-araujo.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ============ AGENDAMENTO (agendamento.html) ============ */
function initBooking() {
  const st = { sel: new Set(), date: null, time: null };
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dateObj = k => { const [y, m, d] = k.split('-'); return new Date(+y, m - 1, +d); };
  const longDate = k => dateObj(k).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const sumOf = prop => [...st.sel].reduce((a, id) => a + SERVICES.find(s => s.id === id)[prop], 0);

  /* Serviços */
  $('#bkServices').innerHTML = SERVICES.map(s => `
    <label class="opt"><input type="checkbox" value="${s.id}">
    <span class="opt-body"><b>${s.name}</b><small>${dur(s.mins)}</small></span><em>${fmt(s.price)}</em></label>`).join('');
  $('#bkServices').addEventListener('change', e => {
    e.target.checked ? st.sel.add(e.target.value) : st.sel.delete(e.target.value);
    st.time = null; renderSlots(); renderSum();
  });

  /* Serviço pré-selecionado via ?s=id (vindo dos cards da home) */
  const pre = new URLSearchParams(location.search).get('s');
  const preEl = pre && $(`#bkServices input[value="${pre}"]`);
  if (preEl) {
    const row = preEl.closest('.opt');
    preEl.checked = true; st.sel.add(pre);
    setTimeout(() => { row.classList.add('pop'); row.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 450);
    setTimeout(() => row.classList.remove('pop'), 3200);
  }

  /* Dias: de hoje até o último dia do mês seguinte */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 2, 0);
  const totalDays = Math.round((lastDay - today) / 864e5) + 1;
  const WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  $('#bkDays').innerHTML = Array.from({ length: totalDays }, (_, i) => {
    const d = new Date(today); d.setDate(today.getDate() + i);
    const mes = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase();
    return `<button class="day" data-d="${key(d)}"><small>${WD[d.getDay()]}</small><b>${d.getDate()}</b><small>${mes}</small></button>`;
  }).join('');
  $('#bkDays').addEventListener('click', e => {
    const b = e.target.closest('.day'); if (!b) return;
    $$('.day').forEach(x => x.classList.remove('on')); b.classList.add('on');
    st.date = b.dataset.d; st.time = null; renderSlots(); renderSum();
  });

  /* Horários livres vindos da API (já descontam dias de trabalho, folgas e agendamentos) */
  let slotsReq = 0;
  async function renderSlots() {
    const box = $('#bkSlots');
    if (!st.sel.size) return box.innerHTML = '<p class="hint">Selecione os serviços para ver os horários.</p>';
    if (!st.date) return box.innerHTML = '<p class="hint">Escolha uma data.</p>';
    const req = ++slotsReq;
    box.innerHTML = '<p class="hint">Buscando horários…</p>';
    try {
      const { slots, taken = [], short = [] } = await api(`/horarios-livres?data=${st.date}&servicos=${[...st.sel].join(',')}`);
      if (req !== slotsReq) return;
      if (st.time && !slots.includes(st.time)) { st.time = null; renderSum(); }
      const all = [...slots.map(t => ({ t, free: true })), ...taken.map(t => ({ t, free: false })), ...short.map(t => ({ t, free: false, short: true }))]
        .sort((a, b) => a.t.localeCompare(b.t));
      box.innerHTML = all.length
        ? all.map(({ t, free, short: sh }) => free
          ? `<button class="slot ${st.time === t ? 'on' : ''}" data-t="${t}">${t}</button>`
          : sh
            ? `<button class="slot slot--short" data-t="${t}" disabled title="Indisponível: o serviço excede o tempo antes do próximo agendamento">${t}</button>`
            : `<button class="slot" data-t="${t}" disabled title="Horário já reservado">${t}</button>`).join('')
        + (short.length ? `<p class="slot-legend"><i class="lg-short"></i>Indisponível: o serviço escolhido (${dur(sumOf('mins'))}) excede o tempo livre antes do próximo agendamento.</p>` : '')
        + (taken.length ? '<p class="slot-legend"><i class="lg-taken"></i>Horário já reservado.</p>' : '')
        + (slots.length ? '' : '<p class="hint" style="width:100%">Sem horários disponíveis nesta data. Tente outro dia.</p>')
        : '<p class="hint">Sem horários disponíveis nesta data. Tente outro dia.</p>';
    } catch (e) {
      if (req === slotsReq) box.innerHTML = `<p class="hint">${e.message}</p>`;
    }
  }
  $('#bkSlots').addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b) return;
    st.time = b.dataset.t;
    $$('.slot').forEach(x => x.classList.toggle('on', x === b));
    renderSum();
  });

  /* Dados da cliente */
  $('#tel').addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    v = v.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2');
    e.target.value = v; renderSum();
  });
  $('#nome').addEventListener('input', renderSum);

  /* Resumo */
  function renderSum() {
    $('#sumList').innerHTML = st.sel.size
      ? [...st.sel].map(id => { const s = SERVICES.find(x => x.id === id); return `<li><span>${s.name}</span><span>${fmt(s.price)}</span></li>`; }).join('')
      : '<li style="opacity:.6">Nenhum serviço selecionado</li>';
    $('#sumDur').textContent = st.sel.size ? dur(sumOf('mins')) : '—';
    $('#sumDate').textContent = st.date ? dateObj(st.date).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }) : '—';
    $('#sumTime').textContent = st.time || '—';
    $('#sumTotal').textContent = fmt(sumOf('price'));
    $('#confirm').disabled = !(st.sel.size && st.date && st.time &&
      $('#nome').value.trim().length > 2 && $('#tel').value.replace(/\D/g, '').length >= 10);
  }

  /* Confirmação */
  $('#confirm').addEventListener('click', async () => {
    const btn = $('#confirm'); btn.disabled = true; btn.textContent = 'Enviando…';
    const nome = $('#nome').value.trim(), tel = $('#tel').value.replace(/\D/g, '');
    const servicos = [...st.sel].map(id => SERVICES.find(s => s.id === id).name);
    const mensagem = `Olá, ${nome}! ✨\nSeu agendamento na *Eduarda Araujo Beauty Clinic* foi recebido:\n\n✨ ${servicos.join(', ')}\n📅 ${longDate(st.date)}\n🕐 ${st.time}\n💰 ${fmt(sumOf('price'))}\n\nQualquer dúvida, é só responder esta mensagem. Te espero! 🤎`;
    const payload = { nome, whatsapp: '55' + tel, servicos, duracao_min: sumOf('mins'), total: sumOf('price'), data: st.date, hora: st.time, mensagem };

    try {
      await api('/agendamentos', { method: 'POST', body: { nome, whatsapp: '55' + tel, servico_ids: [...st.sel], data: st.date, hora: st.time } });
    } catch (e) {
      alert(e.message);
      btn.textContent = 'Confirmar agendamento';
      if (e.status === 409) { st.time = null; renderSlots(); }
      renderSum();
      return;
    }

    saveClient($('#lembrar').checked ? { nome, tel: $('#tel').value } : null);

    if (CONFIG.webhook) {
      try { await fetch(CONFIG.webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); }
      catch (_) { /* segue para a tela de sucesso; a cliente ainda pode usar o botão do WhatsApp */ }
    }

    $('#okTxt').textContent = `${nome.split(' ')[0]}, seu horário para ${longDate(st.date)} às ${st.time} está reservado! Toque no botão abaixo para avisar a Eduarda no WhatsApp e confirmar com ela.`;
    const msgProf = `Olá, Eduarda! Sou ${nome} e acabei de agendar pelo site:\n\n✨ ${servicos.join(', ')}\n📅 ${longDate(st.date)}\n🕐 ${st.time}\n💰 ${fmt(sumOf('price'))}\n📱 ${$('#tel').value}`;
    const waUrl = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msgProf)}`;
    $('#okWa').href = waUrl;
        const calInfo = {
      titulo: 'Eduarda Araujo Beauty Clinic ✨',
      data: st.date,
      hora: st.time,
      mins: sumOf('mins'),
      descricao: `Serviços: ${servicos.join(', ')}\nValor: ${fmt(sumOf('price'))}\nProfissional: Eduarda Araujo` +
        (CONFIG.mapa ? `\n\nComo chegar: ${CONFIG.mapa}` : ''),
      local: CONFIG.endereco
    };
    $('#okCal').onclick = () => addToCalendar(calInfo);
    $('#bkForm').hidden = true; $('#bkOk').hidden = false;
    scrollTo({ top: 0, behavior: 'smooth' });
    btn.textContent = 'Confirmar agendamento';
  });

    const saved = loadClient();
  if (saved) { $('#nome').value = saved.nome || ''; $('#tel').value = saved.tel || ''; }
  $('#lembrar').addEventListener('change', e => { if (!e.target.checked) saveClient(null); });

  renderSlots(); renderSum();
}

/* ============ INICIALIZAÇÃO ============ */
(async () => {
  try { SERVICES = await api('/servicos'); } catch (_) { /* usa a lista de reserva */ }
  if ($('#svcGrid')) initHome();
  if ($('#bkForm')) initBooking();
  $$('.rv').forEach(el => io.observe(el));
})();

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.rv').forEach(el => io.observe(el));
