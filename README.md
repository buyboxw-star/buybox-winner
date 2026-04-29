# Boybox Winner - Trendyol Fiyat Takip Sistemi

Trendyol ürünlerinizi otomatik olarak takip eden, buybox analiz eden ve fiyat optimizasyonu yapan masaüstü uygulaması.

## Özellikler

- 🔄 **Otomatik Fiyat Takibi**: Trendyol API ile gerçek zamanlı fiyat takibi
- 📊 **Buybox Analizi**: Satıcı sıralaması ve rekabet analizi
- 💰 **Akıllı Fiyatlandırma**: Komisyon oranlarına göre optimum fiyat hesaplama
- 🔐 **Kullanıcı Yönetimi**: Şifreli giriş ve oturum yönetimi
- 📱 **Sistem Tepsisi**: Arka planda çalışma
- 📁 **Excel Entegrasyonu**: Toplu ürün yükleme ve yönetimi

## Kurulum

**Gereksinimler:** Node.js 18+

1. Depoyu klonlayın:
   ```bash
   git clone https://github.com/KULLANICI_ADI/buybox-winner.git
   cd buybox-winner
   ```

2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

3. Uygulamayı çalıştırın:
   ```bash
   npm run electron-dev
   ```

## Yapılandırma

1. **Trendyol API Ayarları**:
   - Satıcı ID
   - API Key
   - API Secret

2. **Fiyatlandırma Ayarları**:
   - Minimum/Maximum fiyat limitleri
   - Komisyon oranları
   - Kar marjı ayarları

## Kullanım

1. Excel dosyası ile ürün bilgilerinizi yükleyin
2. API ayarlarını yapılandırın
3. "Başlat" butonu ile otomatik takibi başlatın
4. Sistem tepsisinde arka planda çalışmaya devam eder

## Build

```bash
npm run electron-build
```

## Teknolojiler

- **Frontend**: React + TypeScript + TailwindCSS
- **Backend**: Express.js
- **Desktop**: Electron
- **Database**: IndexedDB (idb-keyval)

## Lisans

© 2024 Boybox Winner
