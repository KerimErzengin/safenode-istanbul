# SafeNode Istanbul

**İstanbul için Çok Kriterli Deprem Risk Analiz Sistemi**

İstanbul'un 959 mahallesini ve 39 ilçesini, Analitik Hiyerarşi Süreci (AHP) kullanarak 8 bilimsel olarak ağırlıklandırılmış risk kriteri üzerinden puanlayan interaktif web dashboard'u.

🔗 **Canlı Demo:** _(GitHub Pages linki buraya gelecek)_

---

## Genel Bakış

SafeNode Istanbul, İstanbul için geliştirilen ilk AHP tabanlı, mahalle düzeyinde deprem risk endeksidir. Resmi açık veri kaynaklarını, doğrulanmış çok kriterli bir karar modeliyle (AHP, CR = 0.026) birleştirerek, şehirdeki her mahalle için tek bir birleşik risk skoru — **SafeNode Analiz Skoru (SNAS)** — (10–100 arası) üretir.

Sistem, bir lisans bitirme projesi olarak geliştirilmiş ve resmi AFAD ilçe raporlarıyla bağımsız olarak doğrulanmıştır; Avcılar ilçesi için 5/5 kriterde tam uyuşma elde edilmiştir.

## Temel Özellikler

- 📍 959 mahalle ve 39 ilçeyi kapsayan interaktif harita
- 📊 8 kriterli AHP ağırlıklı risk endeksi (Yapısal, Sismik, Nüfus, Lojistik, Sağlık, Altyapı, Acil Müdahale, Tahliye)
- 🌍 Canlı deprem verisi (EMSC SeismicPortal)
- 🌤 Canlı hava durumu entegrasyonu (OpenWeatherMap) (API KEY GEREKTİRİR)
- 🏥 Kritik altyapı katmanları (hastaneler, itfaiye istasyonları, tahliye alanları)
- 🇬🇧🇹🇷 İki dilli arayüz (İngilizce / Türkçe)
- ⚡ Tamamen istemci taraflı — backend sunucu gerektirmez

## Metodoloji

- **AHP (Analitik Hiyerarşi Süreci)** — Saaty (1980) — kriter ağırlıklarını ikili karşılaştırma yoluyla bilimsel olarak türetmek için kullanılmıştır
- **Tutarlılık Oranı (CR) = 0.026** — 0.10 geçerlilik eşiğinin oldukça altında
- Ulusal güvenlik sınıflandırmaları nedeniyle altyapı verisinin kısıtlı olduğu yerlerde **proxy veri modelleme** uygulanmıştır

| Kriter | Ağırlık |
|---|---|
| Yapısal Kırılganlık | %30 |
| Sismik Zemin Dinamikleri | %20 |
| Nüfus Maruziyeti | %20 |
| Lojistik Erişilebilirlik | %10 |
| Sağlık Erişimi | %9 |
| Altyapı Bütünlüğü | %4 |
| Acil Müdahale | %4 |
| Tahliye Kapasitesi | %3 |

Her bir kriterin puanlama modeli, uluslararası standartlara ve literatüre dayalı olarak geliştirilmiştir (örn. Eurocode 8, NEHRP, Sphere Handbook, NFPA, Sendai Framework).

## Veri Kaynakları

- İBB (İstanbul Büyükşehir Belediyesi) Açık Veri Portalı
- TÜİK (Türkiye İstatistik Kurumu) ADNKS 2025
- DEZİM & Kandilli Rasathanesi (Vs30 sismik mikrobölgeleme)
- AFAD (Afet ve Acil Durum Yönetimi Başkanlığı)
- OpenStreetMap (OSMnx aracılığıyla)

## Teknoloji

- **Frontend:** HTML5, CSS3, JavaScript, Leaflet.js, OpenStreetMap
- **Veri işleme:** Python (Pandas, GeoPandas, OSMnx, PIL)
- **GIS:** QGIS
- **Canlı API'ler:** EMSC SeismicPortal, OpenWeatherMap

## Doğrulama

Sonuçlar, resmi AFAD ilçe afet raporlarıyla çapraz karşılaştırılmıştır. Avcılar ilçesi için doğrudan karşılaştırılabilir 5 kriterin tamamı AFAD bulgularıyla örtüşmüştür. Şile ilçesi için SafeNode, resmi raporun yalnızca bina çökmesine dayanan metodolojisinde yer almayan coğrafi izolasyon risk faktörlerini (lojistik ve sağlık erişimi) ayrıca tespit etmiştir.

## Geliştirici

**Kerim Erzengin** — 20MISY1037
Yönetim Bilişim Sistemleri, Işık Üniversitesi

**Danışman:** Dr. Öğr. Üyesi Gülsüm Çiğdem Çavdaroğlu Akkoç

---

*"Açık veriyi hayat kurtaran kentsel kararlara dönüştürmek."*

## Lisans

Bu proje eğitim ve tanıtım amacıyla paylaşılmıştır. Bu çalışmaya atıfta bulunurken, yeniden kullanırken veya üzerine bir şey inşa ederken lütfen geliştiriciye atıf yapınız.
