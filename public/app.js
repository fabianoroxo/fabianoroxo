const form = document.getElementById('trace-form');
const onlineBadge = document.getElementById('online-badge');

async function checkInternet() {
  const res = await fetch('/api/health');
  const data = await res.json();
  onlineBadge.textContent = data.online ? 'Internet ativa' : 'Sem internet (funcionamento bloqueado)';
  onlineBadge.className = `badge ${data.online ? 'ok' : 'warn'}`;
  return data.online;
}

function pct(v) {
  return `${(v * 100).toFixed(1)}%`;
}

function renderSources(sources) {
  const box = document.getElementById('sources-box');
  box.innerHTML = '<h2>Fontes rastreadas</h2>' + sources.map((s) => `
    <div class="tip">
      <strong>${s.source}</strong> — ${s.ok ? '✅ válido' : '⚠️ sem validação'}
      <div class="small">Status: ${s.status} | Latência: ${s.latencyMs} ms</div>
      <div class="small">${s.url}</div>
    </div>`).join('');
}

function renderTable(table, brasiliaTime) {
  const box = document.getElementById('table-box');
  if (!table.home || !table.away) {
    box.innerHTML = `<h2>Posição na tabela</h2><p>🔴 ${table.status}</p>`;
    return;
  }

  box.innerHTML = `
    <h2>Posição na tabela</h2>
    <p>${table.status}</p>
    <p class="small">Última atualização: ${new Date(table.updatedAt).toLocaleString('pt-BR')} | Horário GMT-3: ${brasiliaTime || '-'}</p>
    <table>
      <tr><th>Time</th><th>Pos</th><th>Pts</th><th>J</th><th>V/E/D</th><th>GP/GC</th><th>SG</th></tr>
      <tr><td>Mandante</td><td>${table.home.position}</td><td>${table.home.points}</td><td>${table.home.played}</td><td>${table.home.w}/${table.home.d}/${table.home.l}</td><td>${table.home.gf}/${table.home.ga}</td><td>${table.home.gd}</td></tr>
      <tr><td>Visitante</td><td>${table.away.position}</td><td>${table.away.points}</td><td>${table.away.played}</td><td>${table.away.w}/${table.away.d}/${table.away.l}</td><td>${table.away.gf}/${table.away.ga}</td><td>${table.away.gd}</td></tr>
    </table>
  `;
}

function renderTips(data) {
  const box = document.getElementById('tips-box');
  box.innerHTML = '<h2>🏆 3 principais palpites</h2>' + data.topTips.map((tip) => `
    <div class="tip ${tip.badge80 ? 'highlight80' : ''}">
      <h3>#${tip.rank} ${tip.market}</h3>
      <p>Probabilidade: <strong>${pct(tip.probability)}</strong> ${tip.badge80 ? '🟢 Selo 80%+' : ''}</p>
      <p>Confiança: ${tip.confidence}</p>
      <p class="small">${tip.explanation}</p>
    </div>
  `).join('');
}

function renderMarkets(markets, scorelines) {
  const box = document.getElementById('markets-box');
  box.innerHTML = `
    <h2>Mercados derivados da matriz</h2>
    <div class="grid">
      <div class="tip"><strong>Over 0.5</strong> ${pct(markets.goals.over05)}</div>
      <div class="tip"><strong>Over 1.5</strong> ${pct(markets.goals.over15)}</div>
      <div class="tip"><strong>Over 2.5</strong> ${pct(markets.goals.over25)}</div>
      <div class="tip"><strong>Over 3.5</strong> ${pct(markets.goals.over35)}</div>
      <div class="tip"><strong>Under 2.5</strong> ${pct(markets.goals.under25)}</div>
      <div class="tip"><strong>Ambas marcam</strong> ${pct(markets.goals.btts)}</div>
      <div class="tip"><strong>Cartões Over 3.5</strong> ${pct(markets.cards.over35)}</div>
      <div class="tip"><strong>Escanteios Over 8.5</strong> ${pct(markets.corners.over85)}</div>
    </div>
    <h3>Placares exatos mais prováveis</h3>
    ${scorelines.map((s) => `<div class="small">${s.score}: ${pct(s.probability)}</div>`).join('')}
  `;
}

function renderSeal(validations) {
  const box = document.getElementById('seal-box');
  const seal = validations.webValidatedSeal || 'Validação web parcial';
  box.innerHTML = `<h2>Status da validação</h2><p><strong>${seal}</strong></p><p class="small">Coerência matemática: ${validations.mathCoherence ? 'OK' : 'Recalcular'} | Fontes válidas: ${validations.sourcesValidated}</p>`;
}

async function refreshDashboard() {
  const res = await fetch('/api/dashboard');
  const d = await res.json();
  document.getElementById('dashboard-box').innerHTML = `
    <h2>📊 Dashboard de performance</h2>
    <p>Total de análises: ${d.totalAnalyses}</p>
    <p>Taxa geral de acerto: ${pct(d.hitRateGeneral)}</p>
    <p>Taxa 80%+: ${pct(d.hitRate80Plus)}</p>
    <p class="small">Por campeonato: ${Object.entries(d.byCompetition).map(([k,v]) => `${k} (${v})`).join(', ') || 'sem dados'}</p>
  `;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const online = await checkInternet();
  if (!online) return alert('Internet inativa. O Tipster Virtual Pro exige conexão ativa.');

  const fd = new FormData(form);
  const context = Array.from(document.getElementById('context-select').selectedOptions).map((o) => o.value);
  const payload = Object.fromEntries(fd.entries());
  payload.context = context;

  const res = await fetch('/api/trace', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const err = await res.json();
    return alert(err.error || 'Falha ao rastrear');
  }

  const data = await res.json();
  renderSeal(data.validations);
  renderSources(data.sources);
  renderTable(data.table, data.brasiliaTime);
  renderTips(data);
  renderMarkets(data.markets, data.scorelines);
  refreshDashboard();
});

checkInternet();
refreshDashboard();
