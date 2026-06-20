/* ============================================
   SAFENODE — EDITOR MODE JS
   editor.js
   ============================================ */

const DEFAULT_WEIGHTS = {
    bina: 30, zemin: 20, nufus: 20, lojistik: 10,
    saglik: 9, altyapi: 4, itfaiye: 4, yesil: 3,
};

let currentWeights = { ...DEFAULT_WEIGHTS };
let editorActive = false;
let thresholds = { t1: 38, t2: 46, t3: 54 };
let simData = null;
let simIlceScores = {};
let _originalUpdatePanel = null;

// ---- Renk paleti (normal modla aynı) ----
function getEditorRiskColor(score) {
    if (score < thresholds.t1) return '#00ff88';
    if (score < thresholds.t2) return '#ffd700';
    if (score < thresholds.t3) return '#ff8c00';
    return '#ff2244';
}

// ---- Editor modu aç/kapat ----
function toggleEditorMode() {
    editorActive = !editorActive;
    document.body.classList.toggle('editor-mode', editorActive);
 
    const btn = document.getElementById('editor-toggle-btn');
    if (btn) btn.textContent = editorActive ? '✕ EXIT EDITOR MODE' : '⚠ EDITOR MODE';
 
    if (editorActive) {
        // updatePanel'i override et
        _originalUpdatePanel = updatePanel;
        window.updatePanel = function(data) {
            if (!editorActive || !simData) {
                _originalUpdatePanel(data);
                return;
            }
            const key = `${data.ilce}|${data.mahalle}`;
            let simSnas = data.mahalle && simData[key] ? simData[key] : simIlceScores[data.ilce] || data.snas;
 
            const w = currentWeights;
            const ilceMahalleler = mahalleSNASData.filter(f =>
                f.properties.ilce === data.ilce &&
                (!data.mahalle || f.properties.mahalle === data.mahalle)
            );
            const avg = (k) => {
                if (!ilceMahalleler.length) return 0;
                return ilceMahalleler.map(f => f.properties[k]||0).reduce((a,b)=>a+b,0)/ilceMahalleler.length;
            };
 
            _originalUpdatePanel({
                ilce:     data.ilce,
                mahalle:  data.mahalle || null,
                snas:     Math.round(simSnas * 100) / 100,
                bina:     w.bina     > 0 ? avg('bina')     : 0,
                zemin:    w.zemin    > 0 ? avg('zemin')    : 0,
                nufus:    w.nufus    > 0 ? avg('nufus')    : 0,
                lojistik: w.lojistik > 0 ? avg('lojistik') : 0,
                saglik:   w.saglik   > 0 ? avg('saglik')   : 0,
                altyapi:  w.altyapi  > 0 ? avg('altyapi')  : 0,
                itfaiye:  w.itfaiye  > 0 ? avg('itfaiye')  : 0,
                yesil:    w.yesil    > 0 ? avg('yesil')    : 0,
            });
 
            const barKeys = ['bina','zemin','nufus','lojistik','saglik','altyapi','itfaiye','yesil'];
            barKeys.forEach(k => {
                const fill = document.getElementById(`bar-${k}-fill`);
                const row  = fill?.closest('.risk-bar-row');
                if (row) row.style.display = w[k] > 0 ? 'flex' : 'none';
            });
        };
 
        // Her şeyi sıfırla
        if (typeof resetMap === 'function') resetMap();
        // Haritayı karart
        const mapEl = document.getElementById('map');
        if (mapEl) mapEl.style.filter = 'brightness(0.6) saturate(0.2)';
        // Ağırlık kontrolü
        checkWeightTotal();
        // Kısa gecikmeyle simülasyonu başlat
        setTimeout(() => {
            if (editorActive) runSimulation();
        }, 300);
 
    } else {
        if (_originalUpdatePanel) window.updatePanel = _originalUpdatePanel;
        _originalUpdatePanel = null;
        simData = null;
        simIlceScores = {};
 
        const mapEl = document.getElementById('map');
        if (mapEl) mapEl.style.filter = '';
 
        ['bina','zemin','nufus','lojistik','saglik','altyapi','itfaiye','yesil'].forEach(k => {
            const fill = document.getElementById(`bar-${k}-fill`);
            const row  = fill?.closest('.risk-bar-row');
            if (row) row.style.display = 'flex';
        });
 
        restoreOriginalColors();
        if (typeof resetMap === 'function') resetMap();
 
        const w = document.getElementById('weight-total-warning');
        if (w) { w.className = ''; w.textContent = ''; }
    }
}
// ---- Ağırlık değişince ----
function onWeightChange(key, value) {
    currentWeights[key] = parseInt(value);
    const slider = document.getElementById(`slider-${key}`);
    if (slider) slider.style.setProperty('--val', value + '%');
    const valEl = document.getElementById(`val-${key}`);
    if (valEl) valEl.textContent = value + '%';
    checkWeightTotal();
}

// ---- Toplam kontrol ----
function checkWeightTotal() {
    const total = Object.values(currentWeights).reduce((a,b)=>a+b,0);
    const warning = document.getElementById('weight-total-warning');
    if (!warning) return;

    if (total === 100) {
        warning.className = 'ok';
        warning.textContent = '✓ Total: 100% — Calculating...';
        runSimulation();
        setTimeout(() => {
            if (warning) warning.textContent = '✓ Total: 100% — Simulation Active';
        }, 800);
    } else {
        warning.className = 'error';
        warning.textContent = `ERROR: Total must be 100% (Current: ${total}%)`;
    }
}

// ---- Simülasyonu çalıştır ----
function runSimulation() {
    if (!mahalleSNASData || !mahalleSNASData.length) return;
    const w = currentWeights;

    simData = {};
    const ilceGroups = {};

    mahalleSNASData.forEach(f => {
        const p = f.properties;
        const newSnas = Math.round((
            (p.bina     || 0) * w.bina/100 +
            (p.zemin    || 0) * w.zemin/100 +
            (p.nufus    || 0) * w.nufus/100 +
            (p.lojistik || 0) * w.lojistik/100 +
            (p.saglik   || 0) * w.saglik/100 +
            (p.altyapi  || 0) * w.altyapi/100 +
            (p.itfaiye  || 0) * w.itfaiye/100 +
            (p.yesil    || 0) * w.yesil/100
        ) * 100) / 100;

        simData[`${p.ilce}|${p.mahalle}`] = newSnas;
        if (!ilceGroups[p.ilce]) ilceGroups[p.ilce] = [];
        ilceGroups[p.ilce].push(newSnas);
    });

  // Nüfus ağırlıklı ilçe skoru
simIlceScores = {};
const ilceNufusToplam = {};
const ilceAgirlikliToplam = {};

mahalleSNASData.forEach(f => {
    const p = f.properties;
    const ilce = p.ilce;
    const key = `${ilce}|${p.mahalle}`;
    const simSnas = simData[key] || p.snas;
    const nufus = p.nufus_gercek || 1000;

    if (!ilceNufusToplam[ilce]) { ilceNufusToplam[ilce] = 0; ilceAgirlikliToplam[ilce] = 0; }
    ilceNufusToplam[ilce] += nufus;
    ilceAgirlikliToplam[ilce] += simSnas * nufus;
});

Object.keys(ilceNufusToplam).forEach(ilce => {
    simIlceScores[ilce] = Math.round((ilceAgirlikliToplam[ilce] / ilceNufusToplam[ilce]) * 100) / 100;
});

    updateMapColors();
    updateMarkerColors();
    updateEditorTop10();
    showEditorIstanbulPanel();
}

// ---- Harita poligon renklerini güncelle ----
function updateMapColors() {
    if (!window.ilcePolygons) return;
    window.ilcePolygons.forEach(polygon => {
        const ilce = polygon.snasData?.ilce;
        if (!ilce) return;
        const score = simIlceScores[ilce] || 0;
        polygon.setOptions({
            fillColor: getEditorRiskColor(score),
            fillOpacity: 0.5,
            strokeColor: 'rgba(255,59,48,0.4)',
        });
    });
}

// ---- Marker renklerini güncelle ----
function updateMarkerColors() {
    if (!window.mahalleMarkers) return;
    window.mahalleMarkers.forEach(marker => {
        const p = marker.snasData;
        if (!p) return;
        const score = simData[`${p.ilce}|${p.mahalle}`] || p.snas;
        marker.snasData.simSnas = score;
        if (!marker.getVisible()) return;
        marker.setIcon({
            path: google.maps.SymbolPath.CIRCLE,
            scale: 7,
            fillColor: getEditorRiskColor(score),
            fillOpacity: 0.9,
            strokeColor: '#ffffff',
            strokeWeight: 1,
        });
    });
}

// ---- Orijinal renklere dön ----
function restoreOriginalColors() {
    if (!window.ilcePolygons) return;
    window.ilcePolygons.forEach(polygon => {
        const snas = polygon.snasData?.snas || 0;
        const color = typeof getRiskColor === 'function' ? getRiskColor(snas) : '#ffd700';
        polygon.setOptions({
            fillColor: color,
            fillOpacity: 0.4,
            strokeColor: 'rgba(0,212,255,0.3)',
            strokeWeight: 1,
        });
    });
    if (!window.mahalleMarkers) return;
    window.mahalleMarkers.forEach(marker => {
        const snas = marker.snasData?.snas || 0;
        const color = typeof getRiskColor === 'function' ? getRiskColor(snas) : '#ffd700';
        marker.setIcon({
            path: google.maps.SymbolPath.CIRCLE,
            scale: 7,
            fillColor: color,
            fillOpacity: 0.85,
            strokeColor: 'rgba(255,255,255,0.6)',
            strokeWeight: 1,
        });
    });
}

// ---- Editör İstanbul genel paneli ----
function showEditorIstanbulPanel() {
    if (!simData) return;

    // Nüfus ağırlıklı İstanbul SNAS
    const istanbulSnas = (() => {
        let toplamNufus = 0, agirlikliToplam = 0;
        Object.entries(simIlceScores).forEach(([ilce, snas]) => {
            const ilceData = typeof ilceSNASData !== 'undefined' 
                ? ilceSNASData.find(i => i.ilce === ilce) : null;
            const nufus = ilceData?.nufus || 100000;
            toplamNufus += nufus;
            agirlikliToplam += snas * nufus;
        });
        return toplamNufus > 0 
            ? Math.round((agirlikliToplam / toplamNufus) * 100) / 100 
            : 49.44;
    })();
    const simSnas = istanbulSnas;

    const w = currentWeights;
    const avg = (k) => {
        if (!mahalleSNASData) return 0;
        const vals = mahalleSNASData.map(f => f.properties[k]||0);
        return Math.round((vals.reduce((a,b)=>a+b,0)/vals.length)*100)/100;
    };
    if (_originalUpdatePanel) {
        _originalUpdatePanel({
            ilce: 'ISTANBUL', mahalle: null, snas: simSnas,
            bina:     w.bina     > 0 ? avg('bina')     : 0,
            zemin:    w.zemin    > 0 ? avg('zemin')    : 0,
            nufus:    w.nufus    > 0 ? avg('nufus')    : 0,
            lojistik: w.lojistik > 0 ? avg('lojistik') : 0,
            saglik:   w.saglik   > 0 ? avg('saglik')   : 0,
            altyapi:  w.altyapi  > 0 ? avg('altyapi')  : 0,
            itfaiye:  w.itfaiye  > 0 ? avg('itfaiye')  : 0,
            yesil:    w.yesil    > 0 ? avg('yesil')    : 0,
        });
        // Sıfır ağırlıklı barları gizle
        ['bina','zemin','nufus','lojistik','saglik','altyapi','itfaiye','yesil'].forEach(k => {
            const fill = document.getElementById(`bar-${k}-fill`);
            const row  = fill?.closest('.risk-bar-row');
            if (row) row.style.display = w[k] > 0 ? 'flex' : 'none';
        });
    }
}

// ---- Editör Top 10 ----
function updateEditorTop10() {
    const title = document.getElementById('right-top10-title');
    const list  = document.getElementById('right-top10-list');
    if (!title || !list) return;

    const sorted = Object.entries(simIlceScores)
        .sort((a,b) => b[1]-a[1]).slice(0,10);

    title.textContent = '⚠ Simulated Risk Ranking';
    list.innerHTML = sorted.map(([ilce, snas], i) => {
        const color = getEditorRiskColor(snas);
        const barW  = Math.round((snas/100)*60);
        return `<div style="display:flex;align-items:center;gap:6px;padding:5px 8px;
            border-radius:3px;border:1px solid rgba(255,59,48,0.15);cursor:pointer;margin-bottom:2px"
            onmouseover="this.style.background='rgba(255,59,48,0.08)'"
            onmouseout="this.style.background='transparent'"
            onclick="if(typeof onIlceSelect==='function'){onIlceSelect('${ilce}');const s=document.getElementById('ilce-select');if(s)s.value='${ilce}';}">
            <span style="font-size:9px;color:rgba(255,255,255,0.25);font-family:Orbitron,sans-serif;width:16px">${String(i+1).padStart(2,'0')}</span>
            <span style="font-size:0.68rem;color:rgba(255,255,255,0.8);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${ilce}</span>
            <div style="height:3px;border-radius:2px;width:${barW}px;background:${color};flex-shrink:0"></div>
            <span style="font-size:0.65rem;font-family:Orbitron,sans-serif;color:${color};min-width:30px;text-align:right">${snas}</span>
        </div>`;
    }).join('');
}

// ---- Varsayılana sıfırla ----
function resetWeights() {
    currentWeights = { ...DEFAULT_WEIGHTS };
    Object.keys(DEFAULT_WEIGHTS).forEach(key => {
        const slider = document.getElementById(`slider-${key}`);
        const valEl  = document.getElementById(`val-${key}`);
        if (slider) { slider.value = DEFAULT_WEIGHTS[key]; slider.style.setProperty('--val', DEFAULT_WEIGHTS[key]+'%'); }
        if (valEl)  valEl.textContent = DEFAULT_WEIGHTS[key]+'%';
    });
    checkWeightTotal();
}

// ---- Multi-thumb slider ----
function initThumbSliders() {
    const wrapper = document.getElementById('threshold-wrapper');
    if (!wrapper) return;

    const keys = ['t1','t2','t3'];
    keys.forEach((key, i) => {
        const thumb = document.getElementById(`thumb-${i+1}`);
        if (!thumb) return;
        thumb.style.left = thresholds[key] + '%';

        let dragging = false;
        thumb.addEventListener('mousedown', (e) => { dragging = true; e.preventDefault(); });

        document.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            const rect = wrapper.getBoundingClientRect();
            const pct  = Math.round(((e.clientX - rect.left) / rect.width) * 100);
            const clamped = Math.max(0, Math.min(100, pct));

            if (i === 0 && clamped >= thresholds.t2 - 2) return;
            if (i === 1 && (clamped <= thresholds.t1 + 2 || clamped >= thresholds.t3 - 2)) return;
            if (i === 2 && clamped <= thresholds.t2 + 2) return;

            thresholds[key] = clamped;
            thumb.style.left = clamped + '%';
            document.getElementById(`${key}-label`).textContent = clamped;
            updateThresholdTrack();
            updateLegendLabels();

            if (simData) {
                updateMapColors();
                updateMarkerColors();
                updateEditorTop10();
            }
        });

        document.addEventListener('mouseup', () => { dragging = false; });
    });

    updateThresholdTrack();
}

function updateThresholdTrack() {
    const track = document.getElementById('threshold-track');
    if (!track) return;
    track.style.setProperty('--t1', thresholds.t1 + '%');
    track.style.setProperty('--t2', thresholds.t2 + '%');
    track.style.setProperty('--t3', thresholds.t3 + '%');
}

function updateLegendLabels() {
    const ranges = document.querySelectorAll('.legend-range');
    if (ranges.length >= 4) {
        ranges[0].textContent = thresholds.t3 + '+';
        ranges[1].textContent = `${thresholds.t2} – ${thresholds.t3}`;
        ranges[2].textContent = `${thresholds.t1} – ${thresholds.t2}`;
        ranges[3].textContent = `0 – ${thresholds.t1}`;
    }
}

// ---- Editor panelini oluştur ----
function initEditorPanel() {
    const leftPanel  = document.getElementById('left-panel');
    const rightPanel = document.getElementById('right-panel');
    if (!leftPanel || !rightPanel) return;

    // Sağ panele toggle butonu
    const toggleContainer = document.createElement('div');
    toggleContainer.className = 'editor-toggle-container';
    toggleContainer.innerHTML = `
        <button class="editor-toggle-btn" onclick="toggleEditorMode()" id="editor-toggle-btn">
            ⚠ EDITOR MODE
        </button>`;
    rightPanel.appendChild(toggleContainer);

    // Sim badge
    const simBadge = document.createElement('div');
    simBadge.id = 'sim-mode-badge';
    simBadge.textContent = '⚠ SIMULATION MODE ACTIVE';
    rightPanel.insertBefore(simBadge, rightPanel.firstChild);

    // Sol panele editor panel ekle
    const infraDiv = document.querySelector('.infra-list')?.parentElement;
    if (!infraDiv) return;

    const editorPanel = document.createElement('div');
    editorPanel.id = 'editor-panel';
    editorPanel.innerHTML = `
        <div class="editor-divider"></div>
        <div id="weight-total-warning"></div>
        <div class="criteria-list">
            ${buildCriteriaSliders()}
        </div>
        <button class="editor-reset-btn" onclick="resetWeights()">↺ RESET TO DEFAULT</button>
        <div class="threshold-section">
            <div class="section-title" style="color:rgba(255,59,48,0.5)">Risk Thresholds</div>
            <div class="threshold-track-wrapper" id="threshold-wrapper">
                <div class="threshold-track" id="threshold-track"></div>
                <div class="threshold-thumb" id="thumb-1"></div>
                <div class="threshold-thumb" id="thumb-2"></div>
                <div class="threshold-thumb" id="thumb-3"></div>
            </div>
            <div class="threshold-labels">
                <span>0</span>
                <span id="t1-label">38</span>
                <span id="t2-label">46</span>
                <span id="t3-label">54</span>
                <span>100</span>
            </div>
        </div>`;
    leftPanel.insertBefore(editorPanel, infraDiv);

    initThumbSliders();
}

function buildCriteriaSliders() {
    const criteria = [
        { key: 'bina',     label: 'Building Quality' },
        { key: 'zemin',    label: 'Geological Ground' },
        { key: 'nufus',    label: 'Population Density' },
        { key: 'lojistik', label: 'Logistics' },
        { key: 'saglik',   label: 'Health Infrastructure' },
        { key: 'altyapi',  label: 'Utility Infrastructure' },
        { key: 'itfaiye',  label: 'Fire Station Proximity' },
        { key: 'yesil',    label: 'Assembly Areas' },
    ];
    return criteria.map(c => `
        <div class="criteria-row">
            <div class="criteria-header">
                <span class="criteria-label">${c.label}</span>
                <span class="criteria-value" id="val-${c.key}">${DEFAULT_WEIGHTS[c.key]}%</span>
            </div>
            <input type="range" class="criteria-slider"
                id="slider-${c.key}" min="0" max="100" value="${DEFAULT_WEIGHTS[c.key]}"
                oninput="onWeightChange('${c.key}', this.value)"
                style="--val:${DEFAULT_WEIGHTS[c.key]}%">
        </div>`).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initEditorPanel, 500);
});
