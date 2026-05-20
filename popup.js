document.addEventListener('DOMContentLoaded', () => {
  durumGuncelle();
  setInterval(durumGuncelle, 2000);

  document.getElementById('btnTaramaBaslat').addEventListener('click', async () => {
    const btn = document.getElementById('btnTaramaBaslat');
    btn.disabled = true;
    btn.textContent = 'Baslatiliyor...';
    document.getElementById('ilerlemeKutu').style.display = 'flex';
    document.getElementById('btnDurdur').style.display = 'flex';

    try {
      const ayarlar = await chrome.storage.local.get(['ayarlar']);
      const limit = (ayarlar.ayarlar && ayarlar.ayarlar.taramaLimiti) || 500;
      const yanit = await chrome.runtime.sendMessage({ tip: 'TARAMA_BASLAT', limit });
      if (!yanit || !yanit.basarili) {
        document.getElementById('ilerlemeMetin').textContent = yanit ? yanit.hata : 'Hata';
        btn.disabled = false;
        btn.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Taramayi Baslat';
      }
    } catch(e) {
      document.getElementById('ilerlemeMetin').textContent = 'Hata: ' + e.message;
      btn.disabled = false;
    }
  });

  document.getElementById('btnDurdur').addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ tip: 'TARAMAYI_DURDUR' });
    document.getElementById('btnDurdur').style.display = 'none';
    document.getElementById('ilerlemeMetin').textContent = 'Durduruldu';
    document.getElementById('btnTaramaBaslat').disabled = false;
    document.getElementById('btnTaramaBaslat').innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Taramayi Baslat';
  });

  document.getElementById('btnDashboard').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
    window.close();
  });
});

async function durumGuncelle() {
  try {
    const d = await chrome.runtime.sendMessage({ tip: 'DURUM_GETIR' });
    if (!d || !d.basarili) return;

    document.getElementById('vTakipEdilen').textContent = d.takipEdilen || '--';
    document.getElementById('vTakipci').textContent = d.takipci || '--';
    document.getElementById('vEtmeyen').textContent = d.etmeyen || '--';

    const rozet = document.getElementById('durumRozet');
    const btn = document.getElementById('btnTaramaBaslat');
    const ilerleme = document.getElementById('ilerlemeKutu');
    const metin = document.getElementById('ilerlemeMetin');
    const sayi = document.getElementById('ilerlemeSayi');

    if (d.tapiyor) {
      rozet.textContent = 'Taraniyor';
      rozet.className = 'eka-durum aktif';
      btn.disabled = true;
      btn.textContent = 'Taraniyor...';
      ilerleme.style.display = 'flex';
      metin.textContent = d.asamasi || 'Taraniyor...';
      sayi.textContent = d.ilerleme || 0;
      document.getElementById('btnDurdur').style.display = 'flex';
    } else {
      rozet.textContent = 'Hazir';
      rozet.className = 'eka-durum';
      btn.disabled = false;
      btn.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Taramayi Baslat';
      document.getElementById('btnDurdur').style.display = 'none';

      if (d.asamasi && (d.asamasi.includes('Tamamlandi') || d.asamasi.includes('Durduruldu') || d.takipEdilen > 0)) {
        ilerleme.style.display = 'flex';
        metin.textContent = d.asamasi || (d.takipEdilen + ' takip edilen, ' + d.takipci + ' takipci');
        sayi.textContent = d.etmeyen || 0;
      }
    }
  } catch(e) {}
}
