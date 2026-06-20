/* ============================================
   SAFENODE — RIGHT PANEL JS
   panel.js
   ============================================ */

let lastPanelData = null; // dil değişince paneli yeniden çizebilmek için son veriyi sakla

// ---- Sağ panel Top 10 render ----
function getRiskColorPanel(score) {
    if (score < 38) return '#00ff88';
    if (score < 46) return '#ffd700';
    if (score < 54) return '#ff8c00';
    return '#ff2244';
}

function renderRightTop10Ilce(top10Data) {
    const title = document.getElementById('right-top10-title');
    const list  = document.getElementById('right-top10-list');
    if (!title || !list || !top10Data) return;
    window._lastTop10Mode = { type: 'ilce' };
    title.textContent = t('top10DistrictsTitle');
    list.innerHTML = top10Data.top10_ilce.map(([ilce, snas], i) => {
        const color = getRiskColorPanel(snas);
        const barW  = Math.round((snas / 100) * 60);
        return `<div style="display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:3px;border:1px solid rgba(255,255,255,0.04);cursor:pointer;margin-bottom:2px"
            onmouseover="this.style.background='rgba(255,255,255,0.04)'" 
            onmouseout="this.style.background='transparent'"
            onclick="if(typeof onIlceSelect==='function'){onIlceSelect('${ilce}');const s=document.getElementById('ilce-select');if(s)s.value='${ilce}';}">
            <span style="font-size:9px;color:rgba(255,255,255,0.25);font-family:Orbitron,sans-serif;width:16px">${String(i+1).padStart(2,'0')}</span>
            <span style="font-size:0.68rem;color:rgba(255,255,255,0.75);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${ilce}</span>
            <div style="height:3px;border-radius:2px;width:${barW}px;background:${color};flex-shrink:0"></div>
            <span style="font-size:0.65rem;font-family:Orbitron,sans-serif;color:${color};min-width:30px;text-align:right">${snas}</span>
        </div>`;
    }).join('');
}

function renderRightTop10Mahalle(ilce, top10Data) {
    const title = document.getElementById('right-top10-title');
    const list  = document.getElementById('right-top10-list');
    if (!title || !list || !top10Data) return;
    window._lastTop10Mode = { type: 'mahalle', ilce: ilce };
    const mahalleler = top10Data.top10_mahalle[ilce] || [];
    title.textContent = t('top10Prefix') + ilce;
    list.innerHTML = mahalleler.map((m, i) => {
        const color = getRiskColorPanel(m.snas);
        const barW  = Math.round((m.snas / 100) * 60);
        return `<div style="display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:3px;border:1px solid rgba(255,255,255,0.04);cursor:pointer;margin-bottom:2px"
            onmouseover="this.style.background='rgba(255,255,255,0.04)'" 
            onmouseout="this.style.background='transparent'"
            onclick="if(typeof onMahalleClick==='function')onMahalleClick('${m.mahalle}','${ilce}')">
            <span style="font-size:9px;color:rgba(255,255,255,0.25);font-family:Orbitron,sans-serif;width:16px">${String(i+1).padStart(2,'0')}</span>
            <span style="font-size:0.68rem;color:rgba(255,255,255,0.75);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m.mahalle}</span>
            <div style="height:3px;border-radius:2px;width:${barW}px;background:${color};flex-shrink:0"></div>
            <span style="font-size:0.65rem;font-family:Orbitron,sans-serif;color:${color};min-width:30px;text-align:right">${m.snas}</span>
        </div>`;
    }).join('');
}

// ---- Risk seviyesi belirle ----
function getRiskLevel(score) {
    if (score < 38) return { label: t('lowRiskLabel'),      class: 'risk-low',      color: '#00ff88' };
    if (score < 46) return { label: t('moderateRiskLabel'), class: 'risk-moderate', color: '#ffd700' };
    if (score < 54) return { label: t('highRiskLabel'),     class: 'risk-high',     color: '#ff8c00' };
    return             { label: t('criticalRiskLabel'),  class: 'risk-critical', color: '#ff2244' };
}

// ---- Panel HTML yapısını oluştur ----
function buildPanel() {
    const panel = document.getElementById('right-panel');
    if (!panel) return;

    panel.innerHTML = `
        <div class="panel-header">${t('insightTitle')}</div>

        <!-- 1. RİSK PROFİLİ -->
        <div id="risk-profile-card" class="risk-default">
            <div id="default-message">
                <span class="icon">🗺️</span>
                ${t('defaultMessage')}
            </div>
            <div id="profile-content" style="display:none;">
                <div class="profile-location" id="profile-location">—</div>
                <div class="profile-name" id="profile-name">—</div>
                <div class="profile-score-row">
                    <div class="profile-score" id="profile-score">—</div>
                    <div class="profile-level" id="profile-level">—</div>
                </div>
            </div>
        </div>

        <!-- 2. RİSK ENDEKSİ -->
        <div id="risk-index" style="display:none;">
            <div class="risk-index-title">${t('riskIndexTitle')}</div>
            ${buildBarRow(t('structural'),     'bar-structural',    'bar-bina')}
            ${buildBarRow(t('seismic'),        'bar-seismic',       'bar-zemin')}
            ${buildBarRow(t('population'),     'bar-population',    'bar-nufus')}
            ${buildBarRow(t('logistics'),      'bar-logistics',     'bar-lojistik')}
            ${buildBarRow(t('healthcare'),     'bar-healthcare',    'bar-saglik')}
            ${buildBarRow(t('infrastructure'), 'bar-infrastructure','bar-altyapi')}
            ${buildBarRow(t('emergency'),      'bar-emergency',     'bar-itfaiye')}
            ${buildBarRow(t('evacuation'),     'bar-evacuation',    'bar-yesil')}
        </div>

        <!-- 3. TOP 10 -->
        <div id="right-top10">
            <div class="risk-index-title" id="right-top10-title">${t('top10DistrictsTitle')}</div>
            <div id="right-top10-list" style="display:flex;flex-direction:column;gap:3px;margin-top:8px">
                <div style="font-size:0.65rem;color:rgba(255,255,255,0.2);text-align:center;padding:10px">
                    ${t('loading')}
                </div>
            </div>
        </div>
    `;

    if (lastPanelData) {
        updatePanel(lastPanelData);
    }

    if (window._lastTop10Mode && window._top10Data) {
        if (window._lastTop10Mode.type === 'ilce') {
            renderRightTop10Ilce(window._top10Data);
        } else {
            renderRightTop10Mahalle(window._lastTop10Mode.ilce, window._top10Data);
        }
    }
}

// ---- Tek bir bar satırı oluştur ----
function buildBarRow(label, colorClass, id) {
    return `
        <div class="risk-bar-row">
            <div class="risk-bar-header">
                <span class="risk-bar-label">${label}</span>
                <span class="risk-bar-value" id="${id}-val">—</span>
            </div>
            <div class="risk-bar-track">
                <div class="risk-bar-fill ${colorClass}" id="${id}-fill"></div>
            </div>
        </div>
    `;
}

// ---- Paneli güncelle (haritadan çağrılır) ----
function updatePanel(data) {
    lastPanelData = data;

    const risk = getRiskLevel(data.snas);

    const defaultMsg = document.getElementById('default-message');
    const profileContent = document.getElementById('profile-content');
    const riskIndex = document.getElementById('risk-index');
    if (!defaultMsg || !profileContent || !riskIndex) return;

    defaultMsg.style.display = 'none';
    profileContent.style.display = 'block';
    riskIndex.style.display = 'flex';

    const card = document.getElementById('risk-profile-card');
    card.className = risk.class;
    card.style.setProperty('--risk-color', risk.color);

    document.getElementById('profile-location').textContent =
        data.ilce ? `${data.ilce} / ${t('istanbul')}` : t('istanbul');
    document.getElementById('profile-name').textContent =
        data.mahalle || data.ilce || '—';
    document.getElementById('profile-score').textContent = data.snas.toFixed(2);
    document.getElementById('profile-level').textContent = risk.label;

    const bars = [
        { id: 'bar-bina',       val: data.bina      || 0 },
        { id: 'bar-zemin',      val: data.zemin     || 0 },
        { id: 'bar-nufus',      val: data.nufus     || 0 },
        { id: 'bar-lojistik',   val: data.lojistik  || 0 },
        { id: 'bar-saglik',     val: data.saglik    || 0 },
        { id: 'bar-altyapi',    val: data.altyapi   || 0 },
        { id: 'bar-itfaiye',    val: data.itfaiye   || 0 },
        { id: 'bar-yesil',      val: data.yesil     || 0 },
    ];

    bars.forEach(bar => {
        const valEl  = document.getElementById(`${bar.id}-val`);
        const fillEl = document.getElementById(`${bar.id}-fill`);
        if (valEl)  valEl.textContent  = bar.val.toFixed(2);
        if (fillEl) {
            setTimeout(() => {
                fillEl.style.width = bar.val + '%';
            }, 100);
        }
    });
}

// ---- Paneli sıfırla (boş alana tıklanınca) ----
function resetPanel() {
    lastPanelData = null;

    const defaultMsg = document.getElementById('default-message');
    const profileContent = document.getElementById('profile-content');
    const riskIndex = document.getElementById('risk-index');
    if (!defaultMsg || !profileContent || !riskIndex) return;

    defaultMsg.style.display = 'block';
    profileContent.style.display = 'none';
    riskIndex.style.display = 'none';

    const card = document.getElementById('risk-profile-card');
    card.className = 'risk-default';

    ['bar-bina','bar-zemin','bar-nufus','bar-lojistik',
     'bar-saglik','bar-altyapi','bar-itfaiye','bar-yesil'].forEach(id => {
        const fill = document.getElementById(`${id}-fill`);
        const val  = document.getElementById(`${id}-val`);
        if (fill) fill.style.width = '0%';
        if (val)  val.textContent  = '—';
    });
}

// ---- Dil değişince aktif seçimi yeniden çağırmak için (lang.js çağırıyor) ----
function refreshActiveSelectionPanel() {
    // buildPanel zaten lastPanelData varsa onu yeniden uyguluyor, ekstra işlem gerekmiyor
}

// ---- Sayfa yüklenince paneli oluştur ----
document.addEventListener('DOMContentLoaded', buildPanel);
