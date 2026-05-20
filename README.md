<p align="center">
  <img src="eka_logo.png" alt="EkaUnfollow" width="320">
</p>

<h1 align="center">EkaUnfollow</h1>

<p align="center">
  <strong>Twitter/X Takip Y&ouml;netim Arac&imath; &mdash; Chrome Eklentisi</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Chrome-blue?logo=googlechrome&logoColor=white" alt="Chrome">
  <img src="https://img.shields.io/badge/manifest-v3-green" alt="Manifest V3">
  <img src="https://img.shields.io/badge/license-MIT-yellow" alt="License">
  <img src="https://img.shields.io/badge/version-1.0.0-red" alt="Version">
</p>

---

## Nedir?

**EkaUnfollow**, sizi Twitter/X'te takip etmeyen kullan&#305;c&#305;lar&#305; tespit eden ve toplu takipten &ccedil;&#305;karma i&#351;lemi yapan bir Chrome taray&#305;c&#305; eklentisidir.

Herhangi bir API anahtar&#305; veya &uuml;&ccedil;&uuml;nc&uuml; parti servis gerektirmez. Do&#287;rudan Twitter/X sayfas&#305; &uuml;zerinde &ccedil;al&#305;&#351;&#305;r.

---

## &Ouml;zellikler

- **Canl&#305; Tarama** &mdash; Twitter/X following sayfan&#305;z&#305; otomatik tarayarak takip edilenleri toplar
- **Takip Etmeyen Tespiti** &mdash; "Seni takip ediyor" rozetini kontrol ederek geri takip etmeyenleri belirler
- **Toplu Unfollow** &mdash; Se&ccedil;ti&#287;iniz kullan&#305;c&#305;lar&#305; s&#305;rayla takipten &ccedil;&#305;kar&#305;r (profil a&ccedil;madan, do&#287;rudan listeden)
- **Ayarlanabilir Limitler** &mdash; Tarama limiti ve unfollow bekleme s&uuml;resi &ouml;zelle&#351;tirilebilir
- **Kal&#305;c&#305; Veri** &mdash; T&uuml;m veriler `chrome.storage.local` ile saklan&#305;r, sayfa yenilense bile kaybolmaz
- **Durdur/Devam** &mdash; Tarama ve unfollow i&#351;lemleri istenildi&#287;inde durdurulabilir
- **Profil Ba&#287;lant&#305;lar&#305;** &mdash; Kullan&#305;c&#305; ad&#305;na t&#305;klay&#305;nca yeni sekmede profili a&ccedil;&#305;l&#305;r
- **SweetAlert2 Bildirimleri** &mdash; T&uuml;m onay ve bildirimler modern popup ile g&ouml;sterilir
- **Twitter Temas&#305;** &mdash; Saf siyah-beyaz Twitter/X dark mode tasar&#305;m&#305;

---

## Ekran G&ouml;r&uuml;nt&uuml;leri

### Anasayfa
<p align="center">
  <img src="screen/Screenshot_1.png" alt="Anasayfa" width="800">
</p>

### Takip Etmeyenler Listesi
<p align="center">
  <img src="screen/Screenshot_2.png" alt="Takip Etmeyenler" width="800">
</p>

### Ayarlar
<p align="center">
  <img src="screen/Screenshot_3.png" alt="Ayarlar" width="800">
</p>

### Popup
<p align="center">
  <img src="screen/Screenshot_4.png" alt="Popup" width="300">
</p>

---

## Kurulum

### 1. Depoyu klonlay&#305;n

```bash
git clone https://github.com/ekayazilim/eka-unfollow.git
```

### 2. Chrome'da y&uuml;kleyin

1. Chrome taray&#305;c&#305;n&#305;zda `chrome://extensions` adresine gidin
2. Sa&#287; &uuml;st k&ouml;&#351;edeki **Geli&#351;tirici modu** a&ccedil;&#305;n
3. **Paketlenmemi&#351; &ouml;&#287;e y&uuml;kle** butonuna t&#305;klay&#305;n
4. &#304;ndirdi&#287;iniz `eka-unfollow` klas&ouml;r&uuml;n&uuml; se&ccedil;in
5. Eklenti y&uuml;klendi!

---

## Kullan&#305;m

### Ad&#305;m 1: Ayarlar&#305; Yap&#305;n
- Dashboard &rarr; **Ayarlar** sekmesine gidin
- **Tarama Limiti**: Ka&ccedil; kullan&#305;c&#305; taranas&#305;n (varsay&#305;lan: 500)
- **Unfollow Bekleme**: Her unfollow aras&#305; bekleme s&uuml;resi (varsay&#305;lan: 5000ms)

### Ad&#305;m 2: Tarama Ba&#351;lat&#305;n
1. Twitter/X'te kendi profilinize gidin (`x.com/kullaniciadi`)
2. Eklenti popup'&#305;ndan **Taramay&#305; Ba&#351;lat** butonuna t&#305;klay&#305;n
3. Eklenti otomatik olarak `/following` sayfan&#305;za gidecek ve taramaya ba&#351;layacak
4. Her kullan&#305;c&#305;n&#305;n "Seni takip ediyor" rozeti kontrol edilecek

### Ad&#305;m 3: Sonu&ccedil;lar&#305; &#304;nceleyin
- **Dashboard A&ccedil;** butonuyla y&ouml;netim paneline gidin
- **Takip Etmeyenler** sekmesinde listeyi g&ouml;r&uuml;n
- Kullan&#305;c&#305; ad&#305;na t&#305;klayarak profillerini kontrol edin

### Ad&#305;m 4: Unfollow Yap&#305;n
1. Takipten &ccedil;&#305;karmak istedi&#287;iniz kullan&#305;c&#305;lar&#305; se&ccedil;in (veya "T&uuml;m&uuml;n&uuml; Se&ccedil;")
2. **Se&ccedil;ilileri Unfollow** butonuna t&#305;klay&#305;n
3. SweetAlert onay&#305;ndan sonra i&#351;lem ba&#351;lar
4. Eklenti `/following` sayfan&#305;zda scroll ederek se&ccedil;ilen ki&#351;ileri s&#305;rayla takipten &ccedil;&#305;kar&#305;r

---

## Dosya Yap&#305;s&#305;

```
eka-unfollow/
├── manifest.json          # Chrome eklenti manifest dosyas&#305; (V3)
├── background.js          # Service Worker - veri y&ouml;netimi ve koordinasyon
├── content.js             # Content Script - Twitter DOM etkile&#351;imi
├── dashboard.html         # Y&ouml;netim paneli aray&uuml;z&uuml;
├── dashboard.css          # Dashboard stilleri (Twitter dark theme)
├── dashboard.js           # Dashboard mant&#305;&#287;&#305;
├── popup.html             # Eklenti popup aray&uuml;z&uuml;
├── popup.css              # Popup stilleri
├── popup.js               # Popup mant&#305;&#287;&#305;
├── sweetalert2.min.js     # SweetAlert2 (yerel)
├── eka_logo.png           # Logo
├── icons/                 # Eklenti ikonlar&#305;
└── screen/                # Ekran g&ouml;r&uuml;nt&uuml;leri
```

---

## G&uuml;venlik Notlar&#305;

> **&#x26A0;&#xFE0F; &Ouml;nemli:** Bu eklenti Twitter/X API'si kullanmaz. Do&#287;rudan sayfa DOM'u &uuml;zerinde &ccedil;al&#305;&#351;&#305;r.

- Unfollow i&#351;lemleri aras&#305;nda **rastgele gecikmeler** uygulan&#305;r (hesap g&uuml;venli&#287;i i&ccedil;in)
- &Ccedil;ok h&#305;zl&#305; unfollow i&#351;lemi yapmak hesab&#305;n&#305;z&#305;n ge&ccedil;ici olarak k&#305;s&#305;tlanmas&#305;na neden olabilir
- **&Ouml;nerilen bekleme s&uuml;resi:** Minimum 5 saniye
- B&uuml;y&uuml;k hesaplar i&ccedil;in (10k+) par&ccedil;al&#305; tarama yap&#305;n (500-1000 kullan&#305;c&#305;)

---

## Teknolojiler

| Teknoloji | Kullan&#305;m |
|-----------|---------|
| Chrome Extension Manifest V3 | Eklenti altyap&#305;s&#305; |
| JavaScript (Vanilla) | T&uuml;m mant&#305;k |
| Chrome Storage API | Kal&#305;c&#305; veri y&ouml;netimi |
| SweetAlert2 | Bildirim ve onay diyaloglar&#305; |
| CSS3 | Twitter dark theme aray&uuml;z |

---

## Lisans

Bu proje [MIT Lisans&#305;](LICENSE) alt&#305;nda lisanslanm&#305;&#351;t&#305;r.

---

## Geli&#351;tirici

**Eka Yaz&#305;l&#305;m ve Bili&#351;im Sistemleri**

- Web: [ekayazilim.com](https://ekayazilim.com)
- GitHub: [@ekayazilim](https://github.com/ekayazilim)

---

<p align="center">
  <sub>EkaUnfollow &copy; 2026 &mdash; T&uuml;m haklar&#305; sakl&#305;d&#305;r.</sub>
</p>
