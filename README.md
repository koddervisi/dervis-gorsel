# Derviş Görsel — Ücretsiz, Sunucusuz Toplu HEIC / Fotoğraf Dönüştürücü & Küçültücü

![Derviş Görsel Kapak](assets/cover.png)

> **Canlı Kullan (Türkçe):** https://koddervisi.github.io/dervis-gorsel/  
> **Live App (English):** https://koddervisi.github.io/dervis-gorsel/?lang=en

Telefondan atılan `.HEIC` fotoğrafları açamayan veya e-Devlet / başvuru / WhatsApp için onlarca fotoğrafı tek tıkla küçültmek isterken günlük dosya limiti ve aylık abonelik çıkaran sitelere karşı geliştirilmiş **%100 tarayıcı içi, sunucusuz, üyeliksiz, filigransız, çift dilli (`TR` / `EN`) ve açık kaynak (0 TL)** toplu görsel aracı.

---

## Türkçe — Neden Derviş Görsel?

- **0 Byte Sunucuya Gider:** Aile fotoğrafların, kimlik/başvuru görsellerin ve evrakların cihazından hiç çıkmaz; `heic2any` + Canvas 2D + `JSZip` tamamen kendi tarayıcında çalışır.
- **Açılmayan iPhone HEIC → Anında JPG / WebP / PNG:** Windows'ta açılmayan `.HEIC` / `.HEIF` dosyalarını toplu olarak tek tıkla evrensel JPG, WebP veya PNG formatına çevirir.
- **Akıllı Hedef KB Küçültme:** Tek tıkla **e-Devlet / Başvuru (`≤ 180 KB`)**, **WhatsApp / Hızlı (`≤ 450 KB`)**, **Yüksek Kalite JPG** veya **Hafif WebP** seç; 10, 30 veya 50 fotoğrafı saniyeler içinde sıkıştır.
- **Tek Tık Toplu ZIP İndirme:** Tüm dönüştürülen fotoğrafları tek `.zip` arşivi veya tek tek dosya olarak anında indir — günlük kota, üyelik ve reklam yok.

---

## English — Why Derviş Görsel?

An open-source, **100% client-side, zero-upload, unlimited, bilingual (`TR` / `EN`) Batch HEIC/WebP/PNG Converter & Compressor**.

- **0 Bytes Sent to Any Server:** Family photos and official documents never leave your device.
- **Batch HEIC → JPG / WebP / PNG:** Decode iPhone `.HEIC` / `.HEIF` files locally with `heic2any` and convert unlimited photos at once.
- **Exact Target KB Compression:** One-click presets for government portals (`≤ 180 KB`), WhatsApp (`≤ 450 KB`), High Quality JPG, or Lightweight WebP, plus custom KB cap and max width controls.
- **One-Click ZIP Export (`JSZip`):** Download all converted images in a single ZIP archive with zero watermarks and zero daily caps.

---

## Yerel Kurulum / Local Setup

```bash
git clone https://github.com/koddervisi/dervis-gorsel.git
cd dervis-gorsel
npm install
npm run dev
```

### Derleme ve Test / Build & Test

```bash
npm test
npm run build
npm run preview
```

## Lisans / License

[MIT](LICENSE) — Yazılımcı Derviş (`@koddervisi`)
