let _ayarlar = { taramaLimiti: 500, gecikme: 5000 };

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['ayarlar'], r => {
    if (r.ayarlar) _ayarlar = r.ayarlar;
    document.getElementById('ayarTaramaLimiti').value = _ayarlar.taramaLimiti || 500;
    document.getElementById('ayarGecikme').value = _ayarlar.gecikme || 5000;
  });
  menuBaslat();
  butonlarBaslat();
  durumGuncelle();
  setInterval(durumGuncelle, 3000);
});

function menuBaslat() {
  document.querySelectorAll('.eka-menu-oge').forEach(oge => {
    oge.addEventListener('click', () => {
      document.querySelectorAll('.eka-menu-oge').forEach(o => o.classList.remove('aktif'));
      document.querySelectorAll('.eka-sekme-icerik').forEach(s => s.classList.remove('aktif'));
      oge.classList.add('aktif');
      document.getElementById('sekme-' + oge.dataset.sekme).classList.add('aktif');
      document.getElementById('sayfaBaslik').textContent = oge.textContent.trim();
      if (oge.dataset.sekme === 'etmeyenler') etmeyenleriYukle();
    });
  });
}

function butonlarBaslat() {
  document.getElementById('btnTumunuSec').addEventListener('click', () => {
    const kutular = document.querySelectorAll('.eka-sec');
    const hepsi = [...kutular].every(k => k.checked);
    kutular.forEach(k => k.checked = !hepsi);
    secimKontrol();
  });

  document.getElementById('btnUnfollow').addEventListener('click', async () => {
    const secili = [...document.querySelectorAll('.eka-sec:checked')].map(c => c.dataset.kullanici);
    if (!secili.length) return;

    const sonuc = await Swal.fire({
      title: 'Unfollow Onay',
      html: '<b>' + secili.length + '</b> kisi takipten cikarilacak.<br><br>Her kullanicinin profil sayfasina gidilip gercek unfollow yapilacak.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6868a0',
      confirmButtonText: 'Baslat',
      cancelButtonText: 'Iptal',
      background: '#16161f',
      color: '#eaeaf4'
    });

    if (!sonuc.isConfirmed) return;

    const kullanicilar = secili.map(k => ({ kullaniciAdi: k }));
    const yanit = await chrome.runtime.sendMessage({ tip: 'UNFOLLOW_BASLAT', kullanicilar, gecikme: _ayarlar.gecikme });

    if (yanit && yanit.basarili) {
      document.getElementById('btnUnfollowDurdur').style.display = 'inline-flex';
      Swal.fire({
        title: 'Unfollow Basladi',
        text: secili.length + ' kisi sirayla takipten cikarilacak. Twitter sekmesini kapatmayin.',
        icon: 'success',
        timer: 3000,
        showConfirmButton: false,
        background: '#16161f',
        color: '#eaeaf4'
      });
    }
  });

  document.getElementById('btnUnfollowDurdur').addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ tip: 'UNFOLLOW_DURDUR' });
    document.getElementById('btnUnfollowDurdur').style.display = 'none';
    Swal.fire({ title: 'Durduruldu', icon: 'info', timer: 2000, showConfirmButton: false, background: '#16161f', color: '#eaeaf4' });
  });

  document.getElementById('btnVerileriTemizle').addEventListener('click', async () => {
    const s = await Swal.fire({
      title: 'Verileri Temizle?',
      text: 'Tum tarama verileri silinecek.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Temizle',
      cancelButtonText: 'Iptal',
      background: '#16161f',
      color: '#eaeaf4'
    });
    if (s.isConfirmed) {
      await chrome.runtime.sendMessage({ tip: 'VERILERI_TEMIZLE' });
      durumGuncelle();
      Swal.fire({ title: 'Temizlendi', icon: 'success', timer: 1500, showConfirmButton: false, background: '#16161f', color: '#eaeaf4' });
    }
  });

  document.getElementById('btnAyarlariKaydet').addEventListener('click', () => {
    _ayarlar.taramaLimiti = parseInt(document.getElementById('ayarTaramaLimiti').value) || 500;
    _ayarlar.gecikme = parseInt(document.getElementById('ayarGecikme').value) || 5000;
    chrome.storage.local.set({ ayarlar: _ayarlar });
    Swal.fire({ title: 'Kaydedildi', icon: 'success', timer: 1500, showConfirmButton: false, background: '#16161f', color: '#eaeaf4' });
  });

  document.getElementById('aramaGirdisi').addEventListener('input', function() {
    const q = this.value.toLowerCase();
    document.querySelectorAll('#etmeyenlerTablo tr').forEach(r => {
      r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

async function durumGuncelle() {
  try {
    const d = await chrome.runtime.sendMessage({ tip: 'DURUM_GETIR' });
    if (!d || !d.basarili) return;
    document.getElementById('kTakipEdilen').textContent = d.takipEdilen || 0;
    document.getElementById('kTakipci').textContent = d.takipci || 0;
    document.getElementById('kEtmeyen').textContent = d.etmeyen || 0;

    const durum = document.getElementById('durumMetin');
    if (d.tapiyor || d.unfollowAktif) {
      durum.style.color = '#1d9bf0';
      durum.textContent = d.asamasi;
    } else if (d.etmeyen > 0) {
      durum.style.color = '#22c55e';
      durum.textContent = d.asamasi || d.takipEdilen + ' tarandi, ' + d.etmeyen + ' takip etmeyen.';
    } else if (d.takipEdilen > 0) {
      durum.style.color = '#9898b8';
      durum.textContent = d.asamasi || 'Tarama tamamlandi.';
    }

    if (d.etmeyen > 0) {
      document.getElementById('menuRozet').textContent = d.etmeyen;
      document.getElementById('menuRozet').style.display = 'inline';
    }
  } catch(e) {}
}

async function etmeyenleriYukle() {
  const yanit = await chrome.runtime.sendMessage({ tip: 'ETMEYENLER_GETIR' });
  const ic = document.getElementById('etmeyenlerIcerik');
  if (!yanit || !yanit.basarili || !yanit.liste || !yanit.liste.length) {
    ic.innerHTML = '<div class="eka-bos-durum"><h4>Henuz veri yok</h4><p>Popup\'tan taramayi baslatin</p></div>';
    document.getElementById('etmeyenSayi').textContent = '';
    return;
  }

  document.getElementById('etmeyenSayi').textContent = '(' + yanit.liste.length + ')';

  let h = '<div class="eka-tablo-konteyner"><table class="eka-tablo"><thead><tr>';
  h += '<th><input type="checkbox" class="eka-onay-kutu" id="hepsiSec"></th>';
  h += '<th>KULLANICI</th><th>ONAYLI</th><th>DURUM</th></tr></thead>';
  h += '<tbody id="etmeyenlerTablo">';

  yanit.liste.forEach(k => {
    const bas = (k.goruntuAdi || k.kullaniciAdi).charAt(0).toUpperCase();
    h += '<tr>';
    h += '<td><input type="checkbox" class="eka-onay-kutu eka-sec" data-kullanici="' + k.kullaniciAdi + '"></td>';
    h += '<td><div class="eka-kullanici-hucre">';
    h += '<div class="eka-kullanici-avatar">' + bas + '</div>';
    h += '<div class="eka-kullanici-bilgi">';
    h += '<a href="https://x.com/' + k.kullaniciAdi + '" target="_blank" class="eka-kullanici-adi eka-link">' + (k.goruntuAdi || k.kullaniciAdi);
    if (k.onaylanmis) h += ' <span class="eka-onay-rozet">&#10003;</span>';
    h += '</a>';
    h += '<span class="eka-kullanici-handle">@' + k.kullaniciAdi + '</span>';
    h += '</div></div></td>';
    h += '<td>' + (k.onaylanmis ? '<span class="eka-etiket eka-etiket-bilgi">Onayli</span>' : '-') + '</td>';
    h += '<td><span class="eka-etiket eka-etiket-uyari">Takip etmiyor</span></td>';
    h += '</tr>';
  });

  h += '</tbody></table></div>';
  ic.innerHTML = h;

  document.getElementById('hepsiSec').addEventListener('change', function() {
    document.querySelectorAll('.eka-sec').forEach(c => c.checked = this.checked);
    secimKontrol();
  });
  document.querySelectorAll('.eka-sec').forEach(c => c.addEventListener('change', secimKontrol));
}

function secimKontrol() {
  const secili = document.querySelectorAll('.eka-sec:checked').length;
  document.getElementById('btnUnfollow').disabled = !secili;
  document.getElementById('btnUnfollow').textContent = secili ? secili + ' Kisiyi Unfollow' : 'Secilileri Unfollow';
}
