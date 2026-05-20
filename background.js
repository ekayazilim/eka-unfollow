let _durum = { tapiyor: false, asamasi: '', ilerleme: 0, unfollowAktif: false, unfYapilan: 0, unfKalan: 0 };

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  switch (msg.tip) {
    case 'TARAMA_BASLAT':
      taramaBaslat(msg.limit || 0, sendResponse);
      return true;
    case 'TARAMA_ILERLEME':
      _durum.ilerleme = msg.adet;
      _durum.asamasi = 'Taraniyor... ' + msg.adet + ' kullanici';
      break;
    case 'KISMI_KAYIT':
      kismiKaydet(msg.liste);
      break;
    case 'TARAMAYI_DURDUR':
      durdur(sendResponse);
      return true;
    case 'DURUM_GETIR':
      chrome.storage.local.get(['takipEdilenler','takipEtmeyenler'], r => {
        const te = r.takipEdilenler || [];
        const etm = r.takipEtmeyenler || [];
        sendResponse({
          basarili: true, tapiyor: _durum.tapiyor, asamasi: _durum.asamasi,
          ilerleme: _durum.ilerleme, takipEdilen: te.length,
          takipci: te.filter(k => k.takipEdiyor).length, etmeyen: etm.length,
          unfollowAktif: _durum.unfollowAktif, unfYapilan: _durum.unfYapilan, unfKalan: _durum.unfKalan
        });
      });
      return true;
    case 'ETMEYENLER_GETIR':
      chrome.storage.local.get(['takipEtmeyenler'], r => {
        sendResponse({ basarili: true, liste: r.takipEtmeyenler || [] });
      });
      return true;
    case 'UNFOLLOW_BASLAT':
      unfollowBaslat(msg.kullanicilar, msg.gecikme || 5000, sendResponse);
      return true;
    case 'UNFOLLOW_DURDUR':
      unfollowDurdur(sendResponse);
      return true;
    case 'UNFOLLOW_ILERLEME':
      _durum.unfYapilan = msg.yapilan;
      _durum.unfKalan = msg.kalan;
      _durum.asamasi = 'Unfollow: @' + msg.kullaniciAdi + ' (' + msg.yapilan + ' yapildi, ' + msg.kalan + ' kaldi)';
      chrome.storage.local.get(['takipEtmeyenler'], r => {
        const yeni = (r.takipEtmeyenler || []).filter(x => x.kullaniciAdi !== msg.kullaniciAdi);
        chrome.storage.local.set({ takipEtmeyenler: yeni });
      });
      break;
    case 'BEYAZ_LISTE_EKLE':
      chrome.storage.local.get(['beyazListe','takipEtmeyenler'], r => {
        const bl = r.beyazListe || [];
        if (!bl.includes(msg.kullaniciAdi)) bl.push(msg.kullaniciAdi);
        const te = (r.takipEtmeyenler || []).filter(k => k.kullaniciAdi !== msg.kullaniciAdi);
        chrome.storage.local.set({ beyazListe: bl, takipEtmeyenler: te });
        sendResponse({ basarili: true });
      });
      return true;
    case 'VERILERI_TEMIZLE':
      chrome.storage.local.clear();
      _durum = { tapiyor: false, asamasi: 'Veriler temizlendi', ilerleme: 0, unfollowAktif: false, unfYapilan: 0, unfKalan: 0 };
      sendResponse({ basarili: true });
      return;
  }
});

function kismiKaydet(liste) {
  chrome.storage.local.get(['beyazListe'], r => {
    const bl = r.beyazListe || [];
    const etmeyenler = liste.filter(k => !k.takipEdiyor && !bl.includes(k.kullaniciAdi));
    chrome.storage.local.set({ takipEdilenler: liste, takipEtmeyenler: etmeyenler });
  });
}

async function durdur(respond) {
  _durum.tapiyor = false;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    try {
      const s = await chrome.tabs.sendMessage(tab.id, { tip: 'TARAMAYI_DURDUR' });
      if (s && s.liste && s.liste.length > 0) kismiKaydet(s.liste);
    } catch(e) {}
  }
  chrome.storage.local.get(['takipEdilenler','takipEtmeyenler'], r => {
    _durum.asamasi = 'Durduruldu. ' + (r.takipEdilenler||[]).length + ' tarandi, ' + (r.takipEtmeyenler||[]).length + ' etmeyen.';
    respond({ basarili: true });
  });
}

async function taramaBaslat(limit, respond) {
  if (_durum.tapiyor) { respond({ basarili: false, hata: 'Zaten taraniyor' }); return; }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || (!tab.url.includes('x.com') && !tab.url.includes('twitter.com'))) {
    respond({ basarili: false, hata: 'x.com sayfasini acin' }); return;
  }
  _durum.tapiyor = true;
  _durum.ilerleme = 0;
  respond({ basarili: true });

  let kAdi = null;
  try { const r = await chrome.tabs.sendMessage(tab.id, { tip: 'KULLANICI_ADI_AL' }); kAdi = r ? r.kullaniciAdi : null; } catch(e) {}
  if (!kAdi) { const m = tab.url.match(/x\.com\/([^/?#]+)/); kAdi = m ? m[1] : null; }
  if (!kAdi) { _durum.tapiyor = false; _durum.asamasi = 'Kullanici adi bulunamadi'; return; }

  try {
    _durum.asamasi = 'Following sayfasina gidiliyor...';
    await chrome.tabs.update(tab.id, { url: 'https://x.com/' + kAdi + '/following' });
    await sayfaBekle(tab.id);
    await bekle(3000);
    if (!_durum.tapiyor) return;

    const sonuc = await chrome.tabs.sendMessage(tab.id, { tip: 'SAYFA_TARA', limit });
    if (sonuc && sonuc.basarili && sonuc.liste.length > 0) {
      kismiKaydet(sonuc.liste);
      chrome.storage.local.get(['takipEtmeyenler'], r => {
        _durum.asamasi = 'Bitti! ' + sonuc.liste.length + ' tarandi, ' + (r.takipEtmeyenler||[]).length + ' takip etmeyen.';
      });
    }
  } catch(e) { _durum.asamasi = 'Hata: ' + e.message; }
  _durum.tapiyor = false;
}

async function unfollowBaslat(kullanicilar, gecikme, respond) {
  if (_durum.unfollowAktif) { respond({ basarili: false, hata: 'Zaten calisiyor' }); return; }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) { respond({ basarili: false }); return; }

  _durum.unfollowAktif = true;
  _durum.unfYapilan = 0;
  _durum.unfKalan = kullanicilar.length;

  let kAdi = null;
  try { const r = await chrome.tabs.sendMessage(tab.id, { tip: 'KULLANICI_ADI_AL' }); kAdi = r ? r.kullaniciAdi : null; } catch(e) {}
  if (!kAdi) { const m = tab.url.match(/x\.com\/([^/?#]+)/); kAdi = m ? m[1] : null; }

  _durum.asamasi = 'Following sayfasina gidiliyor...';
  await chrome.tabs.update(tab.id, { url: 'https://x.com/' + (kAdi || '') + '/following' });
  await sayfaBekle(tab.id);
  await bekle(3000);

  const adlar = kullanicilar.map(k => k.kullaniciAdi);
  _durum.asamasi = 'Unfollow basliyor... (' + adlar.length + ' kisi)';

  respond({ basarili: true });

  try {
    const sonuc = await chrome.tabs.sendMessage(tab.id, { tip: 'LISTEDEN_UNFOLLOW', kullanicilar: adlar, gecikme });
    if (sonuc) {
      _durum.asamasi = 'Unfollow tamamlandi! ' + sonuc.yapilan + ' kisi cikarildi.' + (sonuc.kalan > 0 ? ' ' + sonuc.kalan + ' bulunamadi.' : '');
    }
  } catch(e) {
    _durum.asamasi = 'Hata: ' + e.message;
  }
  _durum.unfollowAktif = false;
}

async function unfollowDurdur(respond) {
  _durum.unfollowAktif = false;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    try { await chrome.tabs.sendMessage(tab.id, { tip: 'UNFOLLOW_DURDUR' }); } catch(e) {}
  }
  _durum.asamasi = 'Unfollow durduruldu. ' + _durum.unfYapilan + ' kisi cikarildi.';
  respond({ basarili: true });
}

function sayfaBekle(tabId) {
  return new Promise(resolve => {
    const fn = (tid, info) => { if (tid === tabId && info.status === 'complete') { chrome.tabs.onUpdated.removeListener(fn); resolve(); } };
    chrome.tabs.onUpdated.addListener(fn);
    setTimeout(() => { chrome.tabs.onUpdated.removeListener(fn); resolve(); }, 15000);
  });
}
function bekle(ms) { return new Promise(r => setTimeout(r, ms)); }
