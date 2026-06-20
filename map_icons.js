/* ============================================
   SAFENODE — MAP ICONS
   SVG ikonlar harita temasına uygun
   ============================================ */

// ---- Hastane İkonu (Neon Cyan) ----
const HASTANE_ICON = {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
            <rect x="1" y="1" width="26" height="26" rx="4" 
                fill="rgba(0,10,20,0.85)" stroke="#00d4ff" stroke-width="1.5"/>
            <rect x="12" y="6" width="4" height="16" rx="1" fill="#00d4ff"/>
            <rect x="6" y="12" width="16" height="4" rx="1" fill="#00d4ff"/>
        </svg>
    `),
    scaledSize: { width: 28, height: 28 },
    anchor: { x: 14, y: 14 }
};

// ---- İtfaiye İkonu (Neon Kırmızı) ----
const ITFAIYE_ICON = {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
            <rect x="1" y="1" width="26" height="26" rx="4" 
                fill="rgba(20,0,0,0.85)" stroke="#ef4444" stroke-width="1.5"/>
            <path d="M14 5 C14 5 8 11 8 16 C8 19.3 10.7 22 14 22 C17.3 22 20 19.3 20 16 C20 11 14 5 14 5Z" 
                fill="#ef4444" opacity="0.9"/>
            <path d="M14 10 C14 10 11 14 11 16.5 C11 18 12.3 19 14 19 C15.7 19 17 18 17 16.5 C17 14 14 10 14 10Z" 
                fill="rgba(255,100,100,0.6)"/>
        </svg>
    `),
    scaledSize: { width: 28, height: 28 },
    anchor: { x: 14, y: 14 }
};

// ---- Yeşil Alan İkonu (Neon Yeşil) ----
const YESIL_ICON = {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
            <rect x="1" y="1" width="26" height="26" rx="4" 
                fill="rgba(0,15,5,0.85)" stroke="#22c55e" stroke-width="1.5"/>
            <ellipse cx="14" cy="11" rx="6" ry="7" fill="#22c55e" opacity="0.9"/>
            <ellipse cx="10" cy="13" rx="4" ry="5" fill="#22c55e" opacity="0.7"/>
            <ellipse cx="18" cy="13" rx="4" ry="5" fill="#22c55e" opacity="0.7"/>
            <rect x="12.5" y="17" width="3" height="5" rx="1" fill="#22c55e"/>
        </svg>
    `),
    scaledSize: { width: 28, height: 28 },
    anchor: { x: 14, y: 14 }
};
