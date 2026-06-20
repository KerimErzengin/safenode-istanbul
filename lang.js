/* ============================================
   SAFENODE — LANGUAGE / TRANSLATIONS
   lang.js
   ============================================ */

let currentLang = 'en';

const translations = {
    en: {
        // Sol panel
        searchTitle: 'District & Neighbourhood',
        searchPlaceholder: '🔍  Search neighbourhood...',
        allDistricts: '— All Districts —',
        riskScaleTitle: 'Risk Scale',
        criticalRisk: 'Critical Risk',
        highRisk: 'High Risk',
        moderateRisk: 'Moderate Risk',
        lowRisk: 'Low Risk',
        dataSourcesTitle: 'Data Sources',
        liveDataTitle: 'Live Data',
        weatherLabel: '🌤 Weather — Istanbul',
        earthquakeLabel: '🌍 Latest Earthquake',
        rainWarning: '⚠ Rain → Logistics +5%',
        quakeWarning: '⚠ M4.0+ → Structural +8%',
        infraTitle: 'Critical Infrastructure',
        healthcareLabel: 'Healthcare Facilities',
        fireStationLabel: 'Fire Stations',
        evacuationLabel: 'Evacuation Areas',
        footerInfo: 'SafeNode v1.0 · Istanbul Risk Analysis<br>AHP CR: 0.026 · 959 Neighbourhoods',
        loading: 'Loading...',

        // Sağ panel
        insightTitle: 'SafeNode Insight',
        defaultMessage: 'Click on a district or neighbourhood<br>to view its risk profile.',
        riskIndexTitle: 'SafeNode Risk Index',
        structural: 'Structural Vulnerability',
        seismic: 'Seismic Ground Dynamics',
        population: 'Population Exposure',
        logistics: 'Logistics Accessibility',
        healthcare: 'Healthcare Access',
        infrastructure: 'Infrastructure Integrity',
        emergency: 'Emergency Response',
        evacuation: 'Evacuation Capacity',
        top10DistrictsTitle: 'Top 10 Riskiest Districts',
        top10Prefix: 'Top 10 — ',

        // Nav bar
        resetBtn: '⟳ RESET',
        north: 'NORTH',
        istanbul: 'Istanbul',

        // Loader
        neighbourhoodAnalysis: 'NEIGHBOURHOOD ANALYSIS',
        buildingInventory: 'BUILDING INVENTORY',
        ahpRatio: 'AHP CONSISTENCY RATIO',
        populationAtRisk: 'POPULATION AT RISK',
        riskCriteria: 'RISK CRITERIA',
        riskLevel: 'RISK LEVEL',
        elevated: 'ELEVATED',
        eightFactors: '8 FACTORS',

        // Risk seviyesi etiketleri (panel.js)
        lowRiskLabel: 'LOW RISK',
        moderateRiskLabel: 'MODERATE RISK',
        highRiskLabel: 'HIGH RISK',
        criticalRiskLabel: 'CRITICAL RISK'
    },
    tr: {
        // Sol panel
        searchTitle: 'İlçe & Mahalle',
        searchPlaceholder: '🔍  Mahalle ara...',
        allDistricts: '— Tüm İlçeler —',
        riskScaleTitle: 'Risk Skalası',
        criticalRisk: 'Kritik Risk',
        highRisk: 'Yüksek Risk',
        moderateRisk: 'Orta Risk',
        lowRisk: 'Düşük Risk',
        dataSourcesTitle: 'Veri Kaynakları',
        liveDataTitle: 'Canlı Veri',
        weatherLabel: '🌤 Hava Durumu — İstanbul',
        earthquakeLabel: '🌍 Son Deprem',
        rainWarning: '⚠ Yağmur → Lojistik +%5',
        quakeWarning: '⚠ M4.0+ → Yapısal +%8',
        infraTitle: 'Kritik Altyapı',
        healthcareLabel: 'Sağlık Tesisleri',
        fireStationLabel: 'İtfaiye İstasyonları',
        evacuationLabel: 'Tahliye Alanları',
        footerInfo: 'SafeNode v1.0 · İstanbul Risk Analizi<br>AHP CR: 0.026 · 959 Mahalle',
        loading: 'Yükleniyor...',

        // Sağ panel
        insightTitle: 'SafeNode Analiz',
        defaultMessage: 'Risk profilini görmek için bir<br>ilçe veya mahalleye tıklayın.',
        riskIndexTitle: 'SafeNode Risk Endeksi',
        structural: 'Yapısal Kırılganlık',
        seismic: 'Sismik Zemin Dinamikleri',
        population: 'Nüfus Maruziyeti',
        logistics: 'Lojistik Erişilebilirlik',
        healthcare: 'Sağlık Erişimi',
        infrastructure: 'Altyapı Bütünlüğü',
        emergency: 'Acil Müdahale',
        evacuation: 'Tahliye Kapasitesi',
        top10DistrictsTitle: 'En Riskli 10 İlçe',
        top10Prefix: 'En Riskli 10 — ',

        // Nav bar
        resetBtn: '⟳ SIFIRLA',
        north: 'KUZEY',
        istanbul: 'İstanbul',

        // Loader
        neighbourhoodAnalysis: 'MAHALLE ANALİZİ',
        buildingInventory: 'BİNA ENVANTERİ',
        ahpRatio: 'AHP TUTARLILIK ORANI',
        populationAtRisk: 'RİSK ALTINDAKİ NÜFUS',
        riskCriteria: 'RİSK KRİTERLERİ',
        riskLevel: 'RİSK SEVİYESİ',
        elevated: 'YÜKSEK',
        eightFactors: '8 FAKTÖR',

        // Risk seviyesi etiketleri (panel.js)
        lowRiskLabel: 'DÜŞÜK RİSK',
        moderateRiskLabel: 'ORTA RİSK',
        highRiskLabel: 'YÜKSEK RİSK',
        criticalRiskLabel: 'KRİTİK RİSK'
    }
};

// ---- Kısa erişim fonksiyonu ----
function t(key) {
    return translations[currentLang][key] || translations['en'][key] || key;
}

// ---- Dil değiştir ----
function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'tr') return;
    currentLang = lang;
    localStorage.removeItem('safenode_lang'); // claude.ai artifact kısıtlaması — burada kullanılmıyor zaten (statik site)

    // Tüm UI'ı yeniden çiz
    if (typeof buildLeftPanel === 'function') buildLeftPanel();
    if (typeof buildPanel === 'function') buildPanel();
    if (typeof updateNavBarLang === 'function') updateNavBarLang();

    // Eğer bir seçim aktifse panel içeriğini de güncelle
    if (typeof refreshActiveSelectionPanel === 'function') refreshActiveSelectionPanel();

    // Toggle buton görünümünü güncelle
    const btnEn = document.getElementById('lang-btn-en');
    const btnTr = document.getElementById('lang-btn-tr');
    if (btnEn && btnTr) {
        btnEn.classList.toggle('active', lang === 'en');
        btnTr.classList.toggle('active', lang === 'tr');
    }
}
