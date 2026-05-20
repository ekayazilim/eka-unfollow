let _tapiyor = false;
let _toplananlar = new Map();
let _unfollowListesi = new Set();
let _unfollowAktif = false;

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.tip === 'KULLANICI_ADI_AL') {
    sendResponse({ kullaniciAdi: kullaniciAdiTespit() });
  }
  if (msg.tip === 'SAYFA_TARA') {
    sayfaTara(msg.limit || 0).then(r => sendResponse(r));
    return true;
  }
  if (msg.tip === 'TARAMAYI_DURDUR') {
    _tapiyor = false;
    const liste = Array.from(_toplananlar.values());
    sendResponse({ basarili: true, liste, adet: liste.length });
    return true;
  }
  if (msg.tip === 'LISTEDEN_UNFOLLOW') {
    _unfollowListesi = new Set(msg.kullanicilar);
    listedenUnfollow(msg.gecikme || 5000).then(r => sendResponse(r));
    return true;
  }
  if (msg.tip === 'UNFOLLOW_DURDUR') {
    _unfollowAktif = false;
    sendResponse({ basarili: true });
  }
});

function kullaniciAdiTespit() {
  const link = document.querySelector('a[data-testid="AppTabBar_Profile_Link"]');
  if (link) return link.getAttribute('href').replace('/', '');
  const m = window.location.pathname.match(/^\/([^/]+)\/(following|followers)/);
  return m ? m[1] : null;
}

function bekle(ms) { return new Promise(r => setTimeout(r, ms)); }

async function sayfaTara(limit) {
  _toplananlar.clear();
  _tapiyor = true;
  let bos = 0, onceki = 0;

  window.scrollTo(0, 0);
  await bekle(2000);

  while (_tapiyor && bos < 10) {
    document.querySelectorAll('[data-testid="UserCell"]').forEach(hucre => {
      const bilgi = hucredenBilgiCek(hucre);
      if (bilgi && bilgi.kullaniciAdi && !_toplananlar.has(bilgi.kullaniciAdi)) {
        _toplananlar.set(bilgi.kullaniciAdi, bilgi);
      }
    });

    if (limit > 0 && _toplananlar.size >= limit) break;

    if (_toplananlar.size % 50 === 0 && _toplananlar.size > 0 && _toplananlar.size !== onceki) {
      try { chrome.runtime.sendMessage({ tip: 'KISMI_KAYIT', liste: Array.from(_toplananlar.values()), adet: _toplananlar.size }); } catch(e) {}
    }

    window.scrollBy(0, 900);
    await bekle(600 + Math.random() * 600);

    if (_toplananlar.size === onceki) bos++;
    else { bos = 0; onceki = _toplananlar.size; }

    try { chrome.runtime.sendMessage({ tip: 'TARAMA_ILERLEME', adet: _toplananlar.size }); } catch(e) {}
  }

  _tapiyor = false;
  const liste = Array.from(_toplananlar.values());
  return { basarili: true, liste, adet: liste.length };
}

function hucredenBilgiCek(hucre) {
  try {
    const linkler = hucre.querySelectorAll('a[role="link"]');
    let kullaniciAdi = '', goruntuAdi = '';

    for (const link of linkler) {
      const href = link.getAttribute('href');
      if (href && href.startsWith('/') && !href.includes('/status/') && href.split('/').length === 2) {
        const aday = href.replace('/', '');
        if (aday && !['home','explore','search','notifications','messages','i','settings'].includes(aday)) {
          kullaniciAdi = aday;
          const spans = link.querySelectorAll('span');
          for (const s of spans) { const t = s.textContent.trim(); if (t && !t.startsWith('@') && t.length > 0) { goruntuAdi = t; break; } }
          break;
        }
      }
    }
    if (!kullaniciAdi) return null;

    const onaylanmis = hucre.querySelector('svg[aria-label*="Verified"], svg[aria-label*="erified"], [data-testid="icon-verified"]') !== null;
    let takipEdiyor = false;
    hucre.querySelectorAll('span').forEach(span => {
      const m = span.textContent.trim().toLowerCase();
      if (m === 'follows you' || m === 'seni takip ediyor' || m === 'takip ediyor') takipEdiyor = true;
    });

    return { kullaniciAdi, goruntuAdi, onaylanmis, takipEdiyor };
  } catch(e) { return null; }
}

async function listedenUnfollow(gecikme) {
  _unfollowAktif = true;
  let yapilan = 0;
  let bos = 0;

  window.scrollTo(0, 0);
  await bekle(2000);

  while (_unfollowAktif && _unfollowListesi.size > 0 && bos < 15) {
    const hucreleri = document.querySelectorAll('[data-testid="UserCell"]');
    let buTurYapildi = false;

    for (const hucre of hucreleri) {
      if (!_unfollowAktif) break;

      const bilgi = hucredenBilgiCek(hucre);
      if (!bilgi || !_unfollowListesi.has(bilgi.kullaniciAdi)) continue;

      const btn = hucre.querySelector('[data-testid$="-unfollow"]') ||
                  hucre.querySelector('button[aria-label*="Following"]') ||
                  hucre.querySelector('button[aria-label*="Takip ediliyor"]');

      if (!btn) continue;

      hucre.scrollIntoView({ block: 'center', behavior: 'smooth' });
      await bekle(500 + Math.random() * 500);

      btn.click();
      await bekle(1000 + Math.random() * 500);

      const onay = document.querySelector('[data-testid="confirmationSheetConfirm"]');
      if (onay) {
        onay.click();
        await bekle(500);
        yapilan++;
        _unfollowListesi.delete(bilgi.kullaniciAdi);
        buTurYapildi = true;

        try {
          chrome.runtime.sendMessage({
            tip: 'UNFOLLOW_ILERLEME',
            kullaniciAdi: bilgi.kullaniciAdi,
            yapilan: yapilan,
            kalan: _unfollowListesi.size
          });
        } catch(e) {}

        await bekle(gecikme + Math.random() * (gecikme * 0.5));
      }
    }

    if (!buTurYapildi) bos++;
    else bos = 0;

    window.scrollBy(0, 800);
    await bekle(800 + Math.random() * 400);
  }

  _unfollowAktif = false;
  return { basarili: true, yapilan, kalan: _unfollowListesi.size };
}
