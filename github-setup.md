# GitHub Depo Bağlama Talimatları

## 1. GitHub Desktop Kurulumu

GitHub Desktop'ı indirip kurun:
https://desktop.github.com/

## 2. Depo Bağlama

1. GitHub Desktop'ı açın
2. "File" → "Add Local Repository" seçin
3. `C:\Users\Administrator\Desktop\boybox winner` klasörünü seçin
4. "Publish Repository" butonuna tıklayın
5. Repository name: `buybox-winner`
6. Description: `Trendyol Fiyat Takip Sistemi`
7. "Publish repository" butonuna tıklayın

## 3. GitHub Token Kullanımı

Eğer token kullanmak isterseniz:

1. GitHub hesabınızda Personal Access Token oluşturun:
   - GitHub.com → Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Token: `github_pat_XXXXXXXXXXXXXXX`

2. GitHub Desktop'ta "Options" → "Authentication" → token ile giriş yapın

## 4. Manuel Git Kullanımı (İsteğe Bağlı)

Git komut satırını kullanmak için:

1. Git for Windows'u indirin: https://git-scm.com/download/win

2. Komutlar:
```bash
cd "C:\Users\Administrator\Desktop\boybox winner"
git init
git add .
git commit -m "İlk commit"
git remote add origin https://github.com/KULLANICI_ADI/buybox-winner.git
git push -u origin main
```

## 5. Güncellemeler

Program güncellemeleri için:
1. Değişiklikleri yapın
2. GitHub Desktop'ta "Commit to main"
3. "Publish repository" veya "Push origin"

## Notlar

- `.gitignore` dosyası build dosyalarını hariç tutar
- `README.md` dosyası proje açıklamasını içerir
- Electron build dosyaları (`electron-dist-v*`) depoya gönderilmez
