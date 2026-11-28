/* =========================================================
   PICTORA — script utama
   Tahap 1: navigasi antar halaman (Beranda, Studio, Editor)
   ========================================================= */

// Daftar nama halaman yang tersedia (sama dengan id <section>)
const DAFTAR_HALAMAN = ['beranda', 'studio', 'editor'];

/**
 * Menampilkan satu halaman dan menyembunyikan halaman lainnya.
 * @param {string} nama - id halaman, misalnya "studio"
 */
function tampilkanHalaman(nama) {
  // Jika nama tidak dikenal, kembali ke beranda
  if (!DAFTAR_HALAMAN.includes(nama)) {
    nama = 'beranda';
  }

  // Sembunyikan semua halaman, lalu tampilkan yang dipilih
  document.querySelectorAll('.halaman').forEach(function (halaman) {
    halaman.classList.toggle('aktif', halaman.id === nama);
  });

  // Tandai tombol navigasi yang sedang aktif
  document.querySelectorAll('.nav-pil').forEach(function (tombol) {
    const tujuan = tombol.getAttribute('href').replace('#', '');
    const adaDiMenuUtama = tombol.closest('.nav') !== null;
    tombol.classList.toggle('aktif', tujuan === nama && adaDiMenuUtama);
  });

  // Gulir ke atas setiap kali pindah halaman
  window.scrollTo(0, 0);
}

/**
 * Membaca nama halaman dari alamat URL (bagian setelah tanda #).
 * Contoh: "index.html#studio" → "studio"
 */
function halamanDariAlamat() {
  return window.location.hash.replace('#', '') || 'beranda';
}

// Semua tautan memakai href="#nama-halaman".
// Saat bagian # pada alamat berubah, tampilkan halaman yang sesuai.
// Cara ini membuat tombol "Back" di browser tetap berfungsi.
window.addEventListener('hashchange', function () {
  tampilkanHalaman(halamanDariAlamat());
});

// Saat halaman pertama kali dibuka
tampilkanHalaman(halamanDariAlamat());
