/* ============================================
   SAFENODE — LEFT PANEL JS
   left-panel.js
   ============================================ */

let ilceSNASData = [];
let top10Data = null;
let activeFilters = { minRisk: 0, ilce: 'all' };
let currentIlce = null;

function getRiskColor(score) {
    if (score < 38) return '#00ff88';
    if (score < 46) return '#ffd700';
    if (score < 54) return '#ff8c00';
    return '#ff2244';
}

function buildLeftPanel() {
    const panel = document.getElementById('left-panel');
    if (!panel) return;

    panel.innerHTML = `
        <div class="left-panel-logo">
            SAFENODE
            <span>ISTANBUL RISK ANALYSIS SYSTEM</span>
        </div>

        <!-- 1. FINDER -->
        <div>
            <div class="section-title">${t('searchTitle')}</div>
            <select class="sf-select" id="ilce-select" onchange="onIlceSelect(this.value)">
                <option value="all">${t('allDistricts')}</option>
            </select>
            <br><br>
            <input class="sf-search" id="mahalle-search" type="text"
                placeholder="${t('searchPlaceholder')}"
                oninput="onMahalleSearch(this.value)">
            <div id="search-results"></div>
            <div id="ilce-mahalle-list" style="display:none;flex-direction:column;gap:2px;max-height:200px;overflow-y:auto;margin-top:4px"></div>
        </div>

        <!-- 2. RISK SCALE -->
        <div>
            <div class="section-title">${t('riskScaleTitle')}</div>
            <div class="risk-legend">
                <div class="legend-item">
                    <div class="legend-dot" style="background:#ff2244"></div>
                    <span class="legend-label">${t('criticalRisk')}</span>
                    <span class="legend-range">54+</span>
                </div>
                <div class="legend-item">
                    <div class="legend-dot" style="background:#ff8c00"></div>
                    <span class="legend-label">${t('highRisk')}</span>
                    <span class="legend-range">46 – 54</span>
                </div>
                <div class="legend-item">
                    <div class="legend-dot" style="background:#ffd700"></div>
                    <span class="legend-label">${t('moderateRisk')}</span>
                    <span class="legend-range">38 – 46</span>
                </div>
                <div class="legend-item">
                    <div class="legend-dot" style="background:#00ff88"></div>
                    <span class="legend-label">${t('lowRisk')}</span>
                    <span class="legend-range">0 – 38</span>
                </div>
            </div>
        </div>

        <!-- 3. DATA SOURCES -->
        <div>
            <div class="section-title">${t('dataSourcesTitle')}</div>
            <div class="datasource-list">
                <div class="datasource-item">
                    <i class="ti ti-database" aria-hidden="true"></i>
                    <span>IBB Open Data Portal</span>
                </div>
                <div class="datasource-item">
                    <i class="ti ti-users" aria-hidden="true"></i>
                    <span>TUIK 2025</span>
                </div>
                <div class="datasource-item">
                    <i class="ti ti-wave-sine" aria-hidden="true"></i>
                    <span>DEZİM & Kandilli</span>
                </div>
                <div class="datasource-item">
                    <i class="ti ti-shield" aria-hidden="true"></i>
                    <span>AFAD</span>
                </div>
            </div>
        </div>

        <!-- 4. LIVE DATA -->
        <div>
            <div class="section-title">${t('liveDataTitle')}</div>
            <div class="api-card" style="margin-bottom:8px">
                <div class="api-card-header">
                    <span class="api-card-title">${t('weatherLabel')}</span>
                    <span class="api-card-status" id="weather-status">OFFLINE</span>
                </div>
                <div class="api-main-value" id="weather-temp">—</div>
                <div class="api-sub-value" id="weather-desc">—</div>
                <div class="api-warning yellow" id="weather-warning">${t('rainWarning')}</div>
            </div>
            <div class="api-card">
                <div class="api-card-header">
                    <span class="api-card-title">${t('earthquakeLabel')}</span>
                    <span class="api-card-status" id="quake-status">LOADING...</span>
                </div>
                <div class="api-main-value" id="quake-mag">—</div>
                <div class="api-sub-value" id="quake-loc">—</div>
                <div class="api-warning red" id="quake-warning">${t('quakeWarning')}</div>
            </div>
        </div>

        <!-- 5. KRİTİK ALTYAPI -->
        <div>
            <div class='section-title'>${t('infraTitle')}</div>
            <div class='infra-list'>
                <button class='infra-btn' id='btn-hastane' style='--infra-color:#00d4ff'
                    onclick='toggleInfra("hastane", this)'>
                    <span class='infra-icon'>🏥</span>
                    <span>${t('healthcareLabel')}</span>
                    <div class='infra-toggle'></div>
                </button>
                <button class='infra-btn' id='btn-itfaiye' style='--infra-color:#ef4444'
                    onclick='toggleInfra("itfaiye", this)'>
                    <span class='infra-icon'>🚒</span>
                    <span>${t('fireStationLabel')}</span>
                    <div class='infra-toggle'></div>
                </button>
                <button class='infra-btn' id='btn-yesilan' style='--infra-color:#22c55e'
                    onclick='toggleInfra("yesilan", this)'>
                    <span class='infra-icon'>🌳</span>
                    <span>${t('evacuationLabel')}</span>
                    <div class='infra-toggle'></div>
                </button>
            </div>
        </div>

        <!-- ALT BİLGİ -->
        <div style="margin-top:auto; padding-top:12px; border-top:1px solid rgba(0,212,255,0.08);">
            <div style="font-size:0.55rem; color:rgba(255,255,255,0.2); font-family:'Inter',sans-serif; line-height:1.6;">
                ${t('footerInfo')}
            </div>
        </div>
    `;

    loadPanelData();
}

async function loadPanelData() {
    try {
        const [mahRes, ilceRes, top10Res] = await Promise.all([
            fetch('data/mahalle_snas.json'),
            fetch('data/ilce_snas.json'),
            fetch('data/top10_data.json')
        ]);
        mahalleSNASData = (await mahRes.json()).features;
        ilceSNASData    = await ilceRes.json();
        top10Data       = await top10Res.json();

        const select = document.getElementById('ilce-select');
        ilceSNASData
            .sort((a, b) => a.ilce.localeCompare(b.ilce))
            .forEach(ilce => {
                const opt = document.createElement('option');
                opt.value = ilce.ilce;
                opt.textContent = ilce.ilce;
                select.appendChild(opt);
            });

        // Eğer bir ilçe seçiliyse dropdown'u eski haline getir
        if (currentIlce && currentIlce !== 'all') {
            select.value = currentIlce;
        }

        if (currentIlce && currentIlce !== 'all') {
            renderTop10Mahalle(currentIlce);
        } else {
            renderTop10Ilce();
        }
    } catch(e) {
        console.error('Veri yüklenemedi:', e);
    }
}

function renderTop10Ilce() {
    const title = document.getElementById('top10-title');
    const list  = document.getElementById('top10-list');
    if (!title || !list || !top10Data) return;

    title.textContent = t('top10DistrictsTitle');
    list.innerHTML = top10Data.top10_ilce.map(([ilce, snas], i) => {
        const color = getRiskColor(snas);
        const barW  = Math.round((snas / 100) * 50);
        return `
            <div class="top10-item" onclick="onIlceSelect('${ilce}'); document.getElementById('ilce-select').value='${ilce}'">
                <span class="rank">${String(i+1).padStart(2,'0')}</span>
                <span class="top10-name">${ilce}</span>
                <div class="top10-bar" style="width:${barW}px;background:${color}"></div>
                <span class="top10-score" style="color:${color}">${snas}</span>
            </div>`;
    }).join('');
}

function renderTop10Mahalle(ilce) {
    const title = document.getElementById('top10-title');
    const list  = document.getElementById('top10-list');
    if (!title || !list || !top10Data) return;

    const mahalleler = top10Data.top10_mahalle[ilce] || [];
    title.textContent = t('top10Prefix') + ilce;

    list.innerHTML = mahalleler.map((m, i) => {
        const color = getRiskColor(m.snas);
        const barW  = Math.round((m.snas / 100) * 50);
        return `
            <div class="top10-item" onclick="onMahalleClick('${m.mahalle}', '${ilce}')">
                <span class="rank">${String(i+1).padStart(2,'0')}</span>
                <span class="top10-name">${m.mahalle}</span>
                <div class="top10-bar" style="width:${barW}px;background:${color}"></div>
                <span class="top10-score" style="color:${color}">${m.snas}</span>
            </div>`;
    }).join('');
}

function onMahalleClick(mahalle, ilce) {
    const f = mahalleSNASData.find(f => f.properties.mahalle === mahalle && f.properties.ilce === ilce);
    if (!f) return;
    const p = f.properties;
    if (typeof updatePanel === 'function') updatePanel(p);
    const [lng, lat] = f.geometry.coordinates;
    if (typeof zoomToCoord === 'function') zoomToCoord(lat, lng);
    if (typeof highlightMarker === 'function') highlightMarker(mahalle, ilce);
}

function onIlceSelect(ilce) {
    activeFilters.ilce = ilce;
    currentIlce = ilce;

    if (ilce === 'all') {
        if (typeof resetMap === 'function') resetMap();
        renderTop10Ilce();
        const searchEl = document.getElementById('mahalle-search');
        if (searchEl) searchEl.value = '';
        document.getElementById('search-results').innerHTML = '';
        showIlceMahalleler(null);
        return;
    }

    if (typeof zoomToIlce === 'function') zoomToIlce(ilce);

    const searchEl = document.getElementById('mahalle-search');
    if (searchEl) searchEl.value = '';
    document.getElementById('search-results').innerHTML = '';
    showIlceMahalleler(ilce);

    const ilceData = ilceSNASData.find(i => i.ilce === ilce);
    const ilceMahalleler = mahalleSNASData.filter(f => f.properties.ilce === ilce);

    const avg = (key) => {
        const vals = ilceMahalleler.map(f => f.properties[key] || 0);
        return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    };

    if (ilceData && typeof updatePanel === 'function') {
        updatePanel({
            ilce: ilceData.ilce, mahalle: null, snas: ilceData.snas,
            bina: avg('bina'), zemin: avg('zemin'), nufus: avg('nufus'),
            lojistik: avg('lojistik'), saglik: avg('saglik'),
            altyapi: avg('altyapi'), itfaiye: avg('itfaiye'), yesil: avg('yesil'),
        });
    }

    renderTop10Mahalle(ilce);
}

// ---- İlçe mahallelerini listele ----
function showIlceMahalleler(ilce) {
    const container = document.getElementById('ilce-mahalle-list');
    if (!container) return;
    if (!ilce) { container.innerHTML = ''; container.style.display = 'none'; return; }
    const mahalleler = mahalleSNASData
        .filter(f => f.properties.ilce === ilce)
        .sort((a, b) => b.properties.snas - a.properties.snas);
    container.style.display = 'flex';
    container.innerHTML = mahalleler.map(f => {
        const p = f.properties;
        const color = p.snas < 38 ? '#00ff88' : p.snas < 46 ? '#ffd700' : p.snas < 54 ? '#ff8c00' : '#ff2244';
        return `<div class="search-result-item" onclick="onMahalleItemClick('${p.mahalle}','${p.ilce}')">
            <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${color};margin-right:6px;vertical-align:middle"></span>
            ${p.mahalle}
            <div class="result-ilce">SNAS: <span style="color:${color}">${p.snas}</span></div>
        </div>`;
    }).join('');
}

function onMahalleItemClick(mahalle, ilce) {
    const f = mahalleSNASData.find(f => f.properties.mahalle === mahalle && f.properties.ilce === ilce);
    if (!f) return;
    const p = f.properties;
    const searchEl = document.getElementById('mahalle-search');
    if (searchEl) searchEl.value = mahalle;
    document.getElementById('search-results').innerHTML = '';
    if (typeof updatePanel === 'function') updatePanel(p);
    const [lng, lat] = f.geometry.coordinates;
    if (typeof zoomToCoord === 'function') zoomToCoord(lat, lng);
    if (typeof highlightMarker === 'function') highlightMarker(mahalle, ilce);
}

function updateLeftPanelFromMap(ilce, mahalle) {
    currentIlce = ilce;
    const select = document.getElementById('ilce-select');
    if (select && ilce) select.value = ilce;
    const searchEl = document.getElementById('mahalle-search');
    if (searchEl) searchEl.value = mahalle || '';
    const results = document.getElementById('search-results');
    if (results) results.innerHTML = '';
    if (ilce && !mahalle) showIlceMahalleler(ilce);
}

function onMahalleSearch(query) {
    const container = document.getElementById('search-results');
    container.innerHTML = '';
    if (!query || query.length < 2) return;

    const results = mahalleSNASData
        .filter(f => f.properties.mahalle.toUpperCase().includes(query.toUpperCase()))
        .slice(0, 6);

    results.forEach(f => {
        const p = f.properties;
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.innerHTML = `
            ${p.mahalle}
            <div class="result-ilce">${p.ilce} · SNAS: ${p.snas}</div>`;
        item.onclick = () => {
            document.getElementById('mahalle-search').value = p.mahalle;
            container.innerHTML = '';
            if (typeof updatePanel === 'function') updatePanel(p);
            const [lng, lat] = f.geometry.coordinates;
            if (typeof zoomToCoord === 'function') zoomToCoord(lat, lng);
            if (typeof highlightMarker === 'function') highlightMarker(p.mahalle, p.ilce);
        };
        container.appendChild(item);
    });
}

function toggleInfra(type, btn) {
    btn.classList.toggle('active');
    const isActive = btn.classList.contains('active');
    if (type === 'hastane' && typeof toggleHastaneler === 'function') toggleHastaneler(isActive);
    else if (type === 'itfaiye' && typeof toggleItfaiye === 'function') toggleItfaiye(isActive);
    else if (type === 'yesilan' && typeof toggleYesilAlan === 'function') toggleYesilAlan(isActive);
}

document.addEventListener('DOMContentLoaded', buildLeftPanel);
