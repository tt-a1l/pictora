
/* =========================================================
   PICTORA — SCRIPT UTAMA
   Tahap 1: Navigasi
   Tahap 2: Studio Kamera & Capture
   ========================================================= */

const DAFTAR_HALAMAN = ['beranda', 'studio', 'editor'];

function tampilkanHalaman(nama) {
  if (!DAFTAR_HALAMAN.includes(nama)) {
    nama = 'beranda';
  }

  document.querySelectorAll('.halaman').forEach(function (halaman) {
    halaman.classList.toggle('aktif', halaman.id === nama);
  });

  document.querySelectorAll('.nav-pil').forEach(function (tombol) {
    const tujuan = tombol.getAttribute('href').replace('#', '');
    const adaDiMenuUtama = tombol.closest('.nav') !== null;

    tombol.classList.toggle(
      'aktif',
      tujuan === nama && adaDiMenuUtama
    );
  });

  window.scrollTo(0, 0);
}

function halamanDariAlamat() {
  return window.location.hash.replace('#', '') || 'beranda';
}

window.addEventListener('hashchange', function () {
  tampilkanHalaman(halamanDariAlamat());
});

tampilkanHalaman(halamanDariAlamat());


/* =========================================================
   STUDIO KAMERA
   ========================================================= */

const video = document.getElementById('videoKamera');
const canvas = document.getElementById('canvasFoto');
const konteks = canvas.getContext('2d');

const placeholder = document.getElementById('kameraPlaceholder');
const statusKamera = document.getElementById('statusKamera');
const statusDot = document.getElementById('statusDot');
const countdown = document.getElementById('countdown');
const counterFoto = document.getElementById('counterFoto');
const pesanStudio = document.getElementById('pesanStudio');

const tombolMulai = document.getElementById('tombolMulai');
const tombolUlang = document.getElementById('tombolUlang');

const pilihanJumlah = document.querySelectorAll('.pilihan-jumlah');
const hasilGrid = document.getElementById('hasilGrid');
const labelHasil = document.getElementById('labelHasil');

let streamKamera = null;
let jumlahFoto = 4;
let fotoTersimpan = [];
let sesiBerjalan = false;


/* ---------- AKTIFKAN KAMERA ---------- */

async function aktifkanKamera() {
  try {
    if (!streamKamera) {
      streamKamera = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 }
        },
        audio: false
      });

      video.srcObject = streamKamera;
    }

    await video.play();

    placeholder.classList.add('sembunyi');
    statusKamera.textContent = 'KAMERA AKTIF';
    statusDot.classList.add('menyala');

    return true;

  } catch (error) {
    console.error(error);

    statusKamera.textContent = 'KAMERA GAGAL';
    statusDot.classList.remove('menyala');

    pesanStudio.textContent =
      'Izinkan akses kamera pada browser untuk melanjutkan.';

    alert(
      'Kamera tidak dapat diakses. ' +
      'Pastikan izin kamera telah diberikan kepada browser.'
    );

    return false;
  }
}


/* ---------- PILIH JUMLAH FOTO ---------- */

pilihanJumlah.forEach(function (tombol) {
  tombol.addEventListener('click', function () {

    if (sesiBerjalan) return;

    pilihanJumlah.forEach(function (item) {
      item.classList.remove('aktif');
    });

    tombol.classList.add('aktif');

    jumlahFoto = Number(tombol.dataset.jumlah);

    counterFoto.textContent = '0 / ' + jumlahFoto + ' FOTO';

    pesanStudio.textContent =
      'Kamu akan mengambil ' + jumlahFoto + ' foto.';
  });
});


/* ---------- DELAY ---------- */

function tunggu(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}


/* ---------- COUNTDOWN ---------- */

async function hitungMundur() {
  for (let angka = 5; angka >= 1; angka--) {
    countdown.textContent = angka;
    await tunggu(1000);
  }

  countdown.textContent = 'GAYA BUJANG';
  await tunggu(500);

  countdown.textContent = 'pret';
}

async function efekFlash() {
  cameraFlash.classList.remove('flash-active');

  // Memicu ulang animasi flash
  void cameraFlash.offsetWidth;

  cameraFlash.classList.add('flash-active');

  // Sedikit jeda sebelum foto diambil
  await tunggu(2000);
}


/* ---------- AMBIL FOTO ---------- */

function ambilFoto() {
  if (!video.videoWidth || !video.videoHeight) {
    return null;
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  // Membalik gambar agar sesuai tampilan selfie
  konteks.save();
  konteks.translate(canvas.width, 0);
  konteks.scale(-1, 1);

  konteks.drawImage(
    video,
    0,
    0,
    canvas.width,
    canvas.height
  );

  konteks.restore();

  return canvas.toDataURL('image/jpeg', 0.95);
}


/* ---------- SIMPAN HASIL KE GALERI SEMENTARA ---------- */

function tampilkanHasilFoto(dataFoto, nomor) {
  const kartu = document.createElement('div');
  kartu.className = 'hasil-foto';

  const gambar = document.createElement('img');
  gambar.src = dataFoto;
  gambar.alt = 'Foto photobooth ' + nomor;

  const label = document.createElement('span');
  label.textContent = 'PHOTO ' + String(nomor).padStart(2, '0');

  kartu.appendChild(gambar);
  kartu.appendChild(label);

  hasilGrid.appendChild(kartu);
}


/* ---------- RESET HASIL ---------- */

function resetHasil() {
  fotoTersimpan = [];

  hasilGrid.innerHTML = `
    <div class="hasil-kosong">
      <span>♡</span>
      <p>Hasil foto akan muncul di sini.</p>
    </div>
  `;

  counterFoto.textContent = '0 / ' + jumlahFoto + ' FOTO';
  labelHasil.textContent = '0 FOTO';
}


/* ---------- MULAI SESI ---------- */

async function mulaiSesi() {
  if (sesiBerjalan) return;

  const kameraSiap = await aktifkanKamera();

  if (!kameraSiap) return;

  resetHasil();

  sesiBerjalan = true;

  tombolMulai.disabled = true;
  tombolMulai.innerHTML = '◉ SESI BERJALAN...';

  tombolUlang.hidden = true;

  pilihanJumlah.forEach(function (tombol) {
    tombol.disabled = true;
  });

  statusDot.classList.add('mengambil');

  pesanStudio.textContent = 'Bersiap untuk pose pertama!';

  for (let i = 0; i < jumlahFoto; i++) {

    pesanStudio.textContent =
      'Siapkan pose kamu untuk foto ' + (i + 1) + '!';

    await hitungMundur();
    await efekFlash();
    const hasil = ambilFoto();

    if (!hasil) {
      pesanStudio.textContent = 'Gagal mengambil foto.';
      break;
    }

    fotoTersimpan.push(hasil);

    tampilkanHasilFoto(hasil, fotoTersimpan.length);

    counterFoto.textContent =
      fotoTersimpan.length + ' / ' + jumlahFoto + ' FOTO';

    labelHasil.textContent =
      fotoTersimpan.length + ' FOTO';

    if (i < jumlahFoto - 1) {
      pesanStudio.textContent = 'Foto berhasil! Pose berikutnya...';

      await tunggu(1000);
    }
  }

  sesiBerjalan = false;

  tombolMulai.disabled = false;
  tombolMulai.innerHTML = '◉ MULAI SESI';

  tombolUlang.hidden = false;

  pilihanJumlah.forEach(function (tombol) {
    tombol.disabled = false;
  });

  statusDot.classList.remove('mengambil');
  statusKamera.textContent = 'SESI SELESAI';

  if (fotoTersimpan.length > 0) {
    pesanStudio.textContent =
      'Yeay! Semua foto berhasil diambil. Saatnya melihat hasilmu!';

    document.getElementById('hasilSesi').scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}


/* ---------- TOMBOL ---------- */

tombolMulai.addEventListener('click', mulaiSesi);

tombolUlang.addEventListener('click', function () {
  resetHasil();
  mulaiSesi();
});


/* ---------- MEMBERSIHKAN KAMERA ---------- */

window.addEventListener('beforeunload', function () {
  if (streamKamera) {
    streamKamera.getTracks().forEach(function (track) {
      track.stop();
    });
  }
});
const cameraFlash = document.getElementById('cameraFlash');

/* =====================================================
   PICTORA — PHOTO EDITOR
===================================================== */

/* =========================================
   PICTORA — LAYOUT SELECTOR
========================================= */

const layoutButtons = document.querySelectorAll('.layout-option');

let layoutAktif = 'classic3';

layoutButtons.forEach(function (button) {
  button.addEventListener('click', function () {

    layoutButtons.forEach(function (item) {
      item.classList.remove('aktif');
    });

    button.classList.add('aktif');

    layoutAktif = button.dataset.layout;

    refreshEditor();
  });
});

const photoStrip = document.getElementById('photoStrip');
// ===== PICTORA STICKER SYSTEM =====

let stickerAktif = [];

const stickerLayer = document.createElement('div');
stickerLayer.className = 'sticker-layer';

photoStrip.appendChild(stickerLayer);

// Tambahkan stiker ke preview

function tambahStiker(emoji) {
  const sticker = document.createElement('div');
  sticker.className = 'sticker-item';
  sticker.textContent = emoji;

  const offset = (stickerAktif.length % 5) * 6;
  sticker.style.left = (50 + offset) + '%';
  sticker.style.top = (45 + offset) + '%';

  // Tombol hapus stiker individual
  const hapus = document.createElement('button');
  hapus.className = 'sticker-delete';
  hapus.textContent = '×';
  hapus.title = 'Hapus stiker';

  sticker.appendChild(hapus);
  stickerLayer.appendChild(sticker);

  const dataStiker = {
    emoji: emoji,
    element: sticker
  };

  stickerAktif.push(dataStiker);

  // Klik tombol × untuk menghapus stiker ini saja
  hapus.addEventListener('pointerdown', function (e) {
    e.stopPropagation();
  });

  hapus.addEventListener('click', function (e) {
    e.stopPropagation();

    sticker.remove();

    stickerAktif = stickerAktif.filter(function (item) {
      return item !== dataStiker;
    });
  });

  // Drag stiker
  geserStiker(sticker);
}


// Klik tombol stiker
document.querySelectorAll('.sticker-btn').forEach(function (button) {
  button.addEventListener('click', function () {
    const emoji = button.dataset.sticker;
    tambahStiker(emoji);
  });
});

// Hapus semua stiker
const clearStickers = document.getElementById('clearStickers');

if (clearStickers) {
  clearStickers.addEventListener('click', function () {
    stickerLayer.innerHTML = '';
    stickerAktif = [];
  });
}

// Fungsi drag stiker
function geserStiker(sticker) {
  let sedangGeser = false;

  sticker.addEventListener('pointerdown', function (e) {
    sedangGeser = true;
    sticker.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  sticker.addEventListener('pointermove', function (e) {
    if (!sedangGeser) return;

    const rect = stickerLayer.getBoundingClientRect();

    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;

    // Batasi stiker agar tetap di dalam preview
    x = Math.max(0, Math.min(100, x));
    y = Math.max(0, Math.min(100, y));

    sticker.style.left = x + '%';
    sticker.style.top = y + '%';
  });

  sticker.addEventListener('pointerup', function () {
    sedangGeser = false;
  });

  sticker.addEventListener('pointercancel', function () {
    sedangGeser = false;
  });
}

photoStrip.appendChild(stickerLayer);
const stripPhotos = document.getElementById('stripPhotos');
const editorPhotoCount = document.getElementById('editorPhotoCount');

const frameColorButtons = document.querySelectorAll('.frame-color');
const frameOptionButtons = document.querySelectorAll('.frame-option');
const filterButtons = document.querySelectorAll('.filter-option');

let jenisFrame = 'classic';

const stripMessage = document.getElementById('stripMessage');
const downloadStrip = document.getElementById('downloadStrip');
const resetEditor = document.getElementById('resetEditor');

let warnaFrame = '#FFFBED';
let warnaTeks = '#3E231A';
let filterFoto = 'normal';


/* ---------- FILTER ---------- */

function filterCSS(nama) {
  switch (nama) {
    case 'warm':
      return 'sepia(25%) saturate(115%) brightness(1.04)';

    case 'bw':
      return 'grayscale(100%)';

    case 'soft':
      return 'saturate(75%) brightness(1.08) contrast(90%)';

    default:
      return 'none';
  }
}


/* ---------- REFRESH FOTO EDITOR ---------- */


function refreshEditor() {
  const foto = typeof fotoTersimpan !== 'undefined'
    ? fotoTersimpan
    : [];

  editorPhotoCount.textContent = foto.length + ' FOTO';
  stripPhotos.innerHTML = '';

  // Tentukan jumlah foto dan layout
  let jumlahFoto = 4;

  if (layoutAktif === 'classic3') {
    jumlahFoto = 3;
  } else if (layoutAktif === 'classic4') {
    jumlahFoto = 4;
  } else if (layoutAktif === 'grid2') {
    jumlahFoto = 4;
  } else if (layoutAktif === 'grid6') {
    jumlahFoto = 6;
  }

  const fotoLayout = foto.slice(0, jumlahFoto);

  // Class layout preview
  stripPhotos.className = 'strip-photos layout-' + layoutAktif;

  // Kalau belum ada foto
  if (fotoLayout.length === 0) {
    for (let i = 0; i < jumlahFoto; i++) {
      const placeholder = document.createElement('div');
      placeholder.className = 'strip-placeholder';
      placeholder.innerHTML = '<span>♡</span>';

      stripPhotos.appendChild(placeholder);
    }
    return;
  }

  // Tampilkan foto sesuai layout
  fotoLayout.forEach(function (src, index) {
    const img = document.createElement('img');

    img.src = src;
    img.alt = 'Foto ' + (index + 1);
    img.className = 'filter-' + filterFoto;

    stripPhotos.appendChild(img);
  });

  // Jika foto kurang, sisakan placeholder
  for (let i = fotoLayout.length; i < jumlahFoto; i++) {
    const placeholder = document.createElement('div');
    placeholder.className = 'strip-placeholder';
    placeholder.innerHTML = '<span>♡</span>';

    stripPhotos.appendChild(placeholder);
  }
}



/* ---------- WARNA FRAME ---------- */

frameColorButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    frameColorButtons.forEach(function (item) {
      item.classList.remove('aktif');
    });

    button.classList.add('aktif');

    warnaFrame = button.dataset.color;
    warnaTeks = button.dataset.text;

    photoStrip.style.background = warnaFrame;
    photoStrip.style.color = warnaTeks;
  });
});


/* ---------- PILIH FILTER ---------- */

filterButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    filterButtons.forEach(function (item) {
      item.classList.remove('aktif');
    });

    button.classList.add('aktif');

    filterFoto = button.dataset.filter;

    refreshEditor();
  });
});


/* ---------- PESAN PHOTO STRIP ---------- */

stripMessage.addEventListener('input', function () {
  // Pesan dipakai saat export
});


/* ---------- PILIH FRAME ---------- */


const semuaFrame = [
  'frame-classic-active',
  'frame-rounded-active',
  'frame-film-active',
  'frame-love-active',
  'frame-minimal-active',
  'frame-polaroid-active',
  'frame-y2k-active',
  'frame-newspaper-active',
  'frame-sakura-active',
  'frame-cloud-active',
  'frame-neon-active'
];


function terapkanFrame(namaFrame) {
  semuaFrame.forEach(function (kelas) {
    photoStrip.classList.remove(kelas);
  });

  photoStrip.classList.add('frame-' + namaFrame + '-active');
}

frameOptionButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    frameOptionButtons.forEach(function (item) {
      item.classList.remove('aktif');
    });

    button.classList.add('aktif');

    jenisFrame = button.dataset.frame;

    terapkanFrame(jenisFrame);
  });
});

// Frame awal
terapkanFrame(jenisFrame);

/* ---------- DOWNLOAD PHOTO STRIP ---------- */

downloadStrip.addEventListener('click', async function () {
  const foto = typeof fotoTersimpan !== 'undefined'
    ? fotoTersimpan
    : [];

  if (!foto.length) {
    alert('Ambil foto terlebih dahulu melalui Studio Kamera!');
    return;
  }


  const lebar = 600;
  const padding = 36;
  const jarak = 18;
  const header = 100;
  const footer = 90;

  const isGrid = layoutAktif === 'grid2' || layoutAktif === 'grid6';

  const jumlahMaks = {
    classic3: 3,
    classic4: 4,
    grid2: 4,
    grid6: 6
  }[layoutAktif] || 4;

  const fotoLayout = foto.slice(0, jumlahMaks);

  const kolom = isGrid ? 2 : 1;
  const baris = Math.ceil(fotoLayout.length / kolom);

  const lebarFoto = isGrid
    ? (lebar - padding * 2 - jarak) / 2
    : lebar - padding * 2;

  const tinggiFoto = isGrid
    ? lebarFoto
    : lebarFoto * 0.75;

  const tinggiFotoTotal = baris * tinggiFoto;
  const jarakTotal = Math.max(0, baris - 1) * jarak;

  const tinggi =
    padding +
    header +
    tinggiFotoTotal +
    jarakTotal +
    footer +
    padding;


  const canvasExport = document.createElement('canvas');
  canvasExport.width = lebar;
  canvasExport.height = tinggi;

  const ctx = canvasExport.getContext('2d');

  // Background frame
  ctx.fillStyle = warnaFrame;
  ctx.fillRect(0, 0, lebar, tinggi);

  // Header
  ctx.fillStyle = warnaTeks;
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px Georgia';
  ctx.fillText('PICTORA ♡', lebar / 2, padding + 50);


  // Photos - mengikuti layout pilihan
  for (let i = 0; i < fotoLayout.length; i++) {
    const img = new Image();

    await new Promise(function (resolve, reject) {
      img.onload = resolve;
      img.onerror = reject;
      img.src = fotoLayout[i];
    });

    let x;
    let y;

    if (isGrid) {
      const kolomFoto = i % 2;
      const barisFoto = Math.floor(i / 2);

      x = padding + kolomFoto * (lebarFoto + jarak);
      y = padding + header + barisFoto * (tinggiFoto + jarak);
    } else {
      x = padding;
      y = padding + header + i * (tinggiFoto + jarak);
    }

    ctx.save();

    ctx.filter = jenisFrame === 'newspaper'
  ? 'grayscale(100%)'
  : filterCSS(filterFoto);

    ctx.drawImage(
      img,
      x,
      y,
      lebarFoto,
      tinggiFoto
    );

    ctx.restore();
  }


  /* ---------- DECORATIVE FRAME EXPORT ---------- */

  ctx.save();

  ctx.strokeStyle = warnaTeks;
  ctx.fillStyle = warnaTeks;

  if (jenisFrame === 'classic') {
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, lebar - 12, tinggi - 12);
  }

  if (jenisFrame === 'rounded') {
    ctx.lineWidth = 8;

    const radius = 28;
    const x = 8;
    const y = 8;
    const w = lebar - 16;
    const h = tinggi - 16;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();
  }

  if (jenisFrame === 'film') {
    // Lubang film di sisi kiri dan kanan
    const ukuranLubang = 14;
    const jarakLubang = 34;

    for (let y = 25; y < tinggi - 25; y += jarakLubang) {
      ctx.fillRect(5, y, ukuranLubang, 20);
      ctx.fillRect(lebar - 19, y, ukuranLubang, 20);
    }
  }

  if (jenisFrame === 'love') {
    ctx.textAlign = 'center';
    ctx.font = '30px Georgia';
    ctx.fillText('♥', 28, 48);
    ctx.fillText('♥', lebar - 28, 48);
  }

  if (jenisFrame === 'minimal') {
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, lebar - 24, tinggi - 24);
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, lebar - 40, tinggi - 40);
  }

  /* POLAROID */
  if (jenisFrame === 'polaroid') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, lebar, tinggi);

    ctx.strokeStyle = '#E8DDD3';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, lebar - 10, tinggi - 10);

    ctx.fillStyle = '#B56F59';
    ctx.font = 'bold 22px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('PICTORA', lebar / 2, tinggi - 25);
  }

  /* Y2K */
  if (jenisFrame === 'y2k') {
    ctx.strokeStyle = '#DCA6FF';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, lebar - 10, tinggi - 10);

    ctx.fillStyle = '#FF9EEA';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 25, 35);
    ctx.fillText('✧', lebar - 25, tinggi - 25);
  }

  /* NEWSPAPER */
  if (jenisFrame === 'newspaper') {
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, lebar - 10, tinggi - 10);
  }

  /* SAKURA */
  if (jenisFrame === 'sakura') {
    ctx.strokeStyle = '#F5A7C6';
    ctx.lineWidth = 12;
    ctx.strokeRect(5, 5, lebar - 10, tinggi - 10);

    ctx.fillStyle = '#D65C91';
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✿', 25, 35);
    ctx.fillText('❀', lebar - 25, tinggi - 25);
  }

  /* CLOUD */
  if (jenisFrame === 'cloud') {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 14;
    ctx.strokeRect(5, 5, lebar - 10, tinggi - 10);

    ctx.fillStyle = '#7CA8D8';
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☁', lebar / 2, 35);
  }

  /* NEON */
  if (jenisFrame === 'neon') {
    ctx.strokeStyle = '#FF66E8';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, lebar - 10, tinggi - 10);

    ctx.strokeStyle = '#8C53FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, lebar - 24, tinggi - 24);
  }


  ctx.restore();

  // Footer message
  const pesan = stripMessage.value.trim();

  ctx.fillStyle = warnaTeks;
  ctx.textAlign = 'center';

  ctx.font = 'italic 30px Georgia';

  if (pesan) {
    ctx.fillText(
      pesan,
      lebar / 2,
      tinggi - padding - 42
    );
  } else {
    ctx.font = 'bold 22px Arial';
    ctx.fillText(
      'MADE WITH LOVE',
      lebar / 2,
      tinggi - padding - 42
    );
  }

  ctx.font = '16px Arial';

  ctx.fillText(
    'PICTORA • 2026',
    lebar / 2,
    tinggi - padding
  );

  // Download
  const link = document.createElement('a');

  link.download = 'pictora-photo-strip.png';
  link.href = canvasExport.toDataURL('image/png');

  link.click();
});


/* ---------- RESET EDITOR ---------- */

resetEditor.addEventListener('click', function () {
  warnaFrame = '#FFFBED';
  warnaTeks = '#3E231A';
  filterFoto = 'normal';

  photoStrip.style.background = warnaFrame;
  photoStrip.style.color = warnaTeks;

  frameColorButtons.forEach(function (button) {
    button.classList.toggle(
      'aktif',
      button.dataset.color === warnaFrame
    );
  });

  filterButtons.forEach(function (button) {
    button.classList.toggle(
      'aktif',
      button.dataset.filter === 'normal'
    );
  });

  stripMessage.value = '';

  refreshEditor();
});


/* ---------- UPDATE SAAT PINDAH KE EDITOR ---------- */

window.addEventListener('hashchange', function () {
  if (window.location.hash === '#editor') {
    refreshEditor();
  }
});

// Refresh pertama
refreshEditor();
