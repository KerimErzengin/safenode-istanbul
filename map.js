/* ============================================
   SAFENODE — MAP JS (LEAFLET — CLEAN REWRITE)
   map.js — Part 1: Init + İlçe Layer
   ============================================ */

let map;
let ilceLayer = null;          // tek bir L.geoJSON layer, 39 ilçe içinde
let mahalleLayerGroup = null;  // tüm mahalle marker'larını tutan grup
let infraLayerGroup = null;    // hastane/itfaiye/yeşil alan için ortak grup
let activeIlceLayer = null;    // o an seçili ilçenin layer referansı
let activeMarker = null;
let mahalleSNASData = [];
let mahalleMarkersRef = []; // tüm marker objelerinin referansı (filtreleme için)
let ilceGeoData = null;

const ISTANBUL_CENTER = [41.0082, 28.9784];

// ---- Renk hesapla ----
function getRiskColor(score) {
    if (score < 38) return '#00ff88';
    if (score < 46) return '#ffd700';
    if (score < 54) return '#ff8c00';
    return '#ff2244';
}

// ---- Haritayı başlat ----
function initIstanbulMap() {
    map = L.map('map', {
        center: ISTANBUL_CENTER,
        zoom: 10,
        zoomControl: false,
        attributionControl: true,
        preferCanvas: false   // poligonlar SVG, marker'lar ayrıca canvas kullanacak
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);

    // Boş alana (haritanın kendisine) tıklanınca sıfırla
    map.on('click', resetMap);

    // Layer gruplarını oluştur (henüz haritaya eklenmiyor)
    mahalleLayerGroup = L.layerGroup();
    infraLayerGroup = L.layerGroup();

    loadIlceler();
    loadMahalleler();
    loadWeather();
    loadEarthquake();
    loadTop10();

    updatePanel({
        ilce: 'ISTANBUL', mahalle: null, snas: 49.44,
        bina: 48.2, zemin: 41.6, nufus: 35.8, lojistik: 52.3,
        saglik: 24.6, altyapi: 23.2, itfaiye: 19.1, yesil: 57.8,
        isGeneral: true
    });

    // Harita boyutu doğru hesaplansın diye (loader geçişinden sonra)
    setTimeout(() => map.invalidateSize(), 150);
}

// ---- İlçe poligonlarını TEK layer olarak yükle ----
async function loadIlceler() {
    const res = await fetch('data/ilce_map.geojson');
    const data = await res.json();
    ilceGeoData = data;

    ilceLayer = L.geoJSON(data, {
        style: (feature) => {
            const snas = feature.properties.snas || 0;
            return {
                color: 'rgba(0,212,255,0.3)',
                weight: 1,
                fillColor: getRiskColor(snas),
                fillOpacity: 0.4
            };
        },
        onEachFeature: (feature, layer) => {
            const props = feature.properties;
            const snas = props.snas || 0;
            const color = getRiskColor(snas);

            layer.on('mouseover', () => {
                if (activeIlceLayer !== layer) {
                    layer.setStyle({ fillOpacity: 0.65, weight: 2, color: color });
                }
                showTooltip(props.ilce, snas);
            });

            layer.on('mouseout', () => {
                if (activeIlceLayer !== layer) {
                    layer.setStyle({ fillOpacity: 0.4, weight: 1, color: 'rgba(0,212,255,0.3)' });
                }
                hideTooltip();
            });

            layer.on('click', (e) => {
                L.DomEvent.stop(e); // hem Leaflet hem DOM propagation durur, tek satır yeterli
                selectIlce(layer, props.ilce, snas);
            });
        }
    }).addTo(map);
}

// ---- İlçe seçildiğinde çağrılan TEK merkezi fonksiyon ----
function selectIlce(layer, ilceAdi, snas) {
    // Önceki seçili ilçeyi normale döndür
    if (activeIlceLayer && activeIlceLayer !== layer) {
        const prevSnas = activeIlceLayer.feature.properties.snas || 0;
        activeIlceLayer.setStyle({
            fillOpacity: 0.4, weight: 1,
            color: 'rgba(0,212,255,0.3)',
            fillColor: getRiskColor(prevSnas)
        });
    }

    activeIlceLayer = layer;
    const color = getRiskColor(snas);
    layer.setStyle({ fillOpacity: 0.75, weight: 2.5, color: color });

    map.fitBounds(layer.getBounds());
    updateNavBar(ilceAdi, null);
    onIlceClick(ilceAdi, snas);
    showMahallesOfIlce(ilceAdi);
}

/* ============================================
   Part 2: Mahalle Marker'ları
   ============================================ */

// ---- Mahalle noktalarını yükle (haritaya eklenmiyor, layerGroup'a ekleniyor) ----
async function loadMahalleler() {
    try {
        const res = await fetch('data/mahalle_snas.json');
        const data = await res.json();
        mahalleSNASData = data.features;

        data.features.forEach(feature => {
            const props = feature.properties;
            const snas = props.snas || 0;
            const color = getRiskColor(snas);
            const [lng, lat] = feature.geometry.coordinates;

            const marker = L.circleMarker([lat, lng], {
                radius: 7,
                fillColor: color,
                fillOpacity: 0.85,
                color: '#000000',
                weight: 1
            });

            marker.snasData = props;

            marker.on('click', (e) => {
                L.DomEvent.stop(e);
                selectMahalle(marker, props, snas);
            });

            marker.on('mouseover', () => {
                marker.setStyle({ radius: 10, fillOpacity: 1, color: '#ffffff', weight: 1.5 });
                showTooltip(props.mahalle, snas);
            });

            marker.on('mouseout', () => {
                if (activeMarker !== marker) {
                    marker.setStyle({ radius: 7, fillOpacity: 0.85, color: '#000000', weight: 1 });
                }
                hideTooltip();
            });

            // Not: marker burada layerGroup'a ekleniyor ama layerGroup henüz
            // haritada değil — sadece bir ilçe seçilince o ilçenin marker'ları
            // haritaya eklenecek (showMahallesOfIlce içinde)
            mahalleMarkersRef.push(marker);
        });

        console.log(`${mahalleSNASData.length} mahalle noktası yüklendi.`);
    } catch (e) {
        console.error('Mahalle verisi yüklenemedi:', e);
    }
}

// ---- Mahalle seçildiğinde çağrılan TEK merkezi fonksiyon ----
function selectMahalle(marker, props, snas) {
    if (activeMarker && activeMarker !== marker) {
        const prevColor = getRiskColor(activeMarker.snasData?.snas || 0);
        activeMarker.setStyle({ radius: 7, fillColor: prevColor, fillOpacity: 0.85, color: '#000000', weight: 1 });
    }

    activeMarker = marker;
    const color = getRiskColor(snas);
    marker.setStyle({ radius: 10, fillColor: color, fillOpacity: 1, color: '#ffffff', weight: 2 });

    updatePanel(props);
    updateNavBar(props.ilce, props.mahalle);
    showTooltip(props.mahalle, snas);
    if (typeof updateLeftPanelFromMap === 'function') updateLeftPanelFromMap(props.ilce, props.mahalle);
}

// ---- İlçe tıklanınca panel ortalamalarını hesapla ----
function onIlceClick(ilceAdi, snas) {
    if (typeof renderTop10Mahalle === 'function') renderTop10Mahalle(ilceAdi);
    if (typeof renderRightTop10Mahalle === 'function' && window._top10Data) renderRightTop10Mahalle(ilceAdi, window._top10Data);
    if (typeof updateLeftPanelFromMap === 'function') updateLeftPanelFromMap(ilceAdi, null);

    const ilceMahalleler = mahalleSNASData.filter(f => f.properties.ilce === ilceAdi);

    if (ilceMahalleler.length > 0) {
        const avg = (key) => {
            const vals = ilceMahalleler.map(f => f.properties[key] || 0);
            return vals.reduce((a, b) => a + b, 0) / vals.length;
        };

        updatePanel({
            ilce: ilceAdi, mahalle: null, snas: snas,
            bina: avg('bina'), zemin: avg('zemin'), nufus: avg('nufus'),
            lojistik: avg('lojistik'), saglik: avg('saglik'),
            altyapi: avg('altyapi'), itfaiye: avg('itfaiye'), yesil: avg('yesil'),
        });
    } else {
        updatePanel({
            ilce: ilceAdi, mahalle: null, snas: snas,
            bina: 0, zemin: 0, nufus: 0, lojistik: 0,
            saglik: 0, altyapi: 0, itfaiye: 0, yesil: 0,
        });
    }
}

// ---- Nav bar güncelle ----
function updateNavBar(ilce, mahalle) {
    const navIlce = document.getElementById('nav-ilce');
    const navMah = document.getElementById('nav-mahalle');
    if (navIlce) navIlce.textContent = ilce ? ` › ${ilce}` : '';
    if (navMah) navMah.textContent = mahalle ? ` › ${mahalle}` : '';
}

// ---- Dil değişince nav bar'daki sabit metinleri güncelle (Istanbul/RESET/NORTH) ----
function updateNavBarLang() {
    const activeBreadcrumb = document.querySelector('.nav-breadcrumb .active');
    if (activeBreadcrumb) activeBreadcrumb.textContent = t('istanbul');

    const resetBtn = document.querySelector('.nav-reset-btn');
    if (resetBtn) resetBtn.textContent = t('resetBtn');

    const northLabel = document.querySelector('.badge-label');
    if (northLabel) northLabel.textContent = t('north');
}

// ---- Sadece seçilen ilçenin mahallelerini haritada göster ----
function showMahallesOfIlce(ilceAdi) {
    mahalleLayerGroup.clearLayers();

    const normalized = ilceAdi.toUpperCase().trim();
    let count = 0;

    mahalleMarkersRef.forEach(m => {
        if ((m.snasData.ilce || '').toUpperCase().trim() === normalized) {
            mahalleLayerGroup.addLayer(m);
            count++;
        }
    });

    if (!map.hasLayer(mahalleLayerGroup)) {
        mahalleLayerGroup.addTo(map);
    }

    console.log('Gösterilen mahalle sayısı:', count);
}

// ---- Haritayı sıfırla ----
function resetMap() {
    resetPanel();

    if (activeIlceLayer) {
        const prevSnas = activeIlceLayer.feature.properties.snas || 0;
        activeIlceLayer.setStyle({
            fillOpacity: 0.4, weight: 1,
            color: 'rgba(0,212,255,0.3)',
            fillColor: getRiskColor(prevSnas)
        });
        activeIlceLayer = null;
    }

    map.setView(ISTANBUL_CENTER, 10);
    updateNavBar('Istanbul', null);

    if (typeof renderRightTop10Ilce === 'function' && window._top10Data) {
        renderRightTop10Ilce(window._top10Data);
    }

    if (activeMarker) {
        const prevColor = getRiskColor(activeMarker.snasData?.snas || 0);
        activeMarker.setStyle({ radius: 7, fillColor: prevColor, fillOpacity: 0.85, color: '#000000', weight: 1 });
        activeMarker = null;
    }

    const searchEl = document.getElementById('mahalle-search');
    if (searchEl) searchEl.value = '';
    const select = document.getElementById('ilce-select');
    if (select) select.value = 'all';
    const results = document.getElementById('search-results');
    if (results) results.innerHTML = '';
    if (typeof showIlceMahalleler === 'function') showIlceMahalleler(null);

    mahalleLayerGroup.clearLayers();
    if (map.hasLayer(mahalleLayerGroup)) map.removeLayer(mahalleLayerGroup);

    updatePanel({
        ilce: 'ISTANBUL', mahalle: null, snas: 49.44,
        bina: 48.2, zemin: 41.6, nufus: 35.8, lojistik: 52.3,
        saglik: 24.6, altyapi: 23.2, itfaiye: 19.1, yesil: 57.8,
        isGeneral: true
    });
}

/* ============================================
   Part 3: Tooltip, Katmanlar, Live API, Destek Fonksiyonları
   ============================================ */

// ---- Tooltip ----
function showTooltip(name, snas) {
    let tip = document.getElementById('map-tooltip');
    if (!tip) {
        tip = document.createElement('div');
        tip.id = 'map-tooltip';
        tip.style.cssText = `
            position:fixed; background:rgba(7,8,12,0.92);
            border:1px solid rgba(0,212,255,0.3); padding:8px 14px;
            border-radius:4px; font-family:'Orbitron',sans-serif;
            font-size:0.65rem; color:#fff; pointer-events:none;
            z-index:9999; letter-spacing:1px; backdrop-filter:blur(8px);
            line-height:1.6;
        `;
        document.body.appendChild(tip);
    }
    tip.innerHTML = `<span style="color:rgba(0,212,255,0.7)">${name}</span><br>SNAS: <b style="color:${getRiskColor(snas)}">${snas}</b>`;
    tip.style.display = 'block';
    document.addEventListener('mousemove', moveTooltip);
}

function moveTooltip(e) {
    const tip = document.getElementById('map-tooltip');
    if (tip) {
        tip.style.left = (e.clientX + 16) + 'px';
        tip.style.top = (e.clientY - 10) + 'px';
    }
}

function hideTooltip() {
    const tip = document.getElementById('map-tooltip');
    if (tip) tip.style.display = 'none';
    document.removeEventListener('mousemove', moveTooltip);
}

// ---- KATMAN: Hastaneler ----
let hastaneData = null;
async function toggleHastaneler(show) {
    if (!show) {
        infraLayerGroup.eachLayer(l => { if (l._infraType === 'hastane') infraLayerGroup.removeLayer(l); });
        return;
    }
    if (!hastaneData) {
        const res = await fetch('data/hastaneler.geojson');
        hastaneData = await res.json();
    }
    if (!map.hasLayer(infraLayerGroup)) infraLayerGroup.addTo(map);

    hastaneData.features.forEach(f => {
        const coords = f.geometry.coordinates;
        const props = f.properties;
        const marker = L.circleMarker([coords[1], coords[0]], {
            radius: 6, fillColor: '#00d4ff', fillOpacity: 0.9, color: '#ffffff', weight: 1.5
        });
        marker._infraType = 'hastane';
        marker.bindPopup(`<div style="background:#07080c;color:#fff;padding:10px;font-family:'Inter',sans-serif;font-size:0.75rem;border:1px solid rgba(0,212,255,0.3);border-radius:4px;">
            <b style="color:#00d4ff">${props.name || '—'}</b><br>${props.type || '—'}<br>
            <span style="color:rgba(255,255,255,0.5)">${props.district || '—'}</span></div>`);
        infraLayerGroup.addLayer(marker);
    });
}

// ---- KATMAN: İtfaiye ----
let itfaiyeData = null;
async function toggleItfaiye(show) {
    if (!show) {
        infraLayerGroup.eachLayer(l => { if (l._infraType === 'itfaiye') infraLayerGroup.removeLayer(l); });
        return;
    }
    if (!itfaiyeData) {
        const res = await fetch('data/itfaiye.geojson');
        itfaiyeData = await res.json();
    }
    if (!map.hasLayer(infraLayerGroup)) infraLayerGroup.addTo(map);

    itfaiyeData.features.forEach(f => {
        const coords = f.geometry.coordinates;
        const props = f.properties;
        const marker = L.circleMarker([coords[1], coords[0]], {
            radius: 6, fillColor: '#ef4444', fillOpacity: 0.9, color: '#ffffff', weight: 1.5
        });
        marker._infraType = 'itfaiye';
        marker.bindPopup(`<div style="background:#07080c;color:#fff;padding:10px;font-family:'Inter',sans-serif;font-size:0.75rem;border:1px solid rgba(239,68,68,0.3);border-radius:4px;">
            <b style="color:#ef4444">${props.name || '—'}</b><br>
            <span style="color:rgba(255,255,255,0.5)">${props.district || '—'}</span></div>`);
        infraLayerGroup.addLayer(marker);
    });
}

// ---- KATMAN: Yeşil Alanlar ----
let yesilAlanData = null;
let yesilAlanLeafletLayer = null;
async function toggleYesilAlan(show) {
    if (!show) {
        if (yesilAlanLeafletLayer && map.hasLayer(yesilAlanLeafletLayer)) {
            map.removeLayer(yesilAlanLeafletLayer);
        }
        return;
    }
    if (!yesilAlanData) {
        const res = await fetch('data/yesil_alanlar.geojson');
        yesilAlanData = await res.json();
    }
    yesilAlanLeafletLayer = L.geoJSON(yesilAlanData, {
        style: { fillColor: '#00ffaa', fillOpacity: 0.5, color: '#ffffff', weight: 1.5 }
    }).addTo(map);
}

// ---- HAVA DURUMU ----
async function loadWeather() {
    const API_KEY = '';
    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=Istanbul&appid=${API_KEY}&units=metric&lang=en`);
        const data = await res.json();
        document.getElementById('weather-status').textContent = 'LIVE';
        document.getElementById('weather-temp').textContent = `${Math.round(data.main.temp)}°C`;
        document.getElementById('weather-desc').textContent = data.weather[0].description;
        const id = data.weather[0].id;
        if (id >= 200 && id < 700) document.getElementById('weather-warning').classList.add('active');
    } catch (e) {
        document.getElementById('weather-status').textContent = 'OFFLINE';
    }
}

// ---- TOP 10 VERİSİ ----
async function loadTop10() {
    try {
        const res = await fetch('data/top10_data.json');
        const data = await res.json();
        window._top10Data = data;
        if (typeof renderRightTop10Ilce === 'function') renderRightTop10Ilce(data);
    } catch (e) {
        console.error('Top10 yüklenemedi:', e);
    }
}

// ---- DEPREM ----
async function loadEarthquake() {
    try {
        const res = await fetch('https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=1&minmag=1&lat=41.0&lon=29.0&maxradius=3');
        const data = await res.json();
        if (data.features.length > 0) {
            const q = data.features[0].properties;
            const mag = q.mag.toFixed(1);
            const time = new Date(q.time).toLocaleTimeString('tr-TR');
            const location = q.place || q.flynn_region || q.description || 'Near Istanbul';
            document.getElementById('quake-status').textContent = 'LIVE';
            document.getElementById('quake-mag').textContent = `M ${mag}`;
            document.getElementById('quake-loc').textContent = `${location} — ${time}`;
            if (parseFloat(mag) >= 4.0) document.getElementById('quake-warning').classList.add('active');
        } else {
            document.getElementById('quake-status').textContent = 'NO RECENT';
            document.getElementById('quake-mag').textContent = '—';
            document.getElementById('quake-loc').textContent = 'No seismic activity nearby';
        }
    } catch (e) {
        document.getElementById('quake-status').textContent = 'OFFLINE';
    }
}

/* ============================================
   Sol panelden çağrılan destek fonksiyonları
   ============================================ */

// ---- İlçeye zoom (sol panel dropdown'undan) ----
function zoomToIlce(ilceAdi) {
    if (!ilceLayer) return;
    let found = null;
    ilceLayer.eachLayer(layer => {
        if (layer.feature.properties.ilce === ilceAdi) found = layer;
    });
    if (found) {
        const snas = found.feature.properties.snas || 0;
        selectIlce(found, ilceAdi, snas);
    }
}

// ---- Koordinata zoom (mahalle aramasından) ----
function zoomToCoord(lat, lng) {
    map.setView([lat, lng], 14);
}

// ---- Marker'ı parlat (arama sonucundan tıklanınca) ----
function highlightMarker(mahalle, ilce) {
    showMahallesOfIlce(ilce);

    const marker = mahalleMarkersRef.find(m =>
        m.snasData?.mahalle === mahalle && m.snasData?.ilce === ilce
    );
    if (!marker) return;

    selectMahalle(marker, marker.snasData, marker.snasData.snas || 0);
}
