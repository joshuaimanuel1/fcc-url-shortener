// index.js
var express = require("express");
var app = express();
var cors = require("cors");

// Modul 'dns' dan 'url' adalah modul bawaan Node.js, tidak perlu di-install
const dns = require("dns");
const url = require("url");

// "Database" sederhana di dalam memori
// Kita akan menyimpan URL asli di sini.
// ID pendeknya (short_url) adalah index array + 1
let urlDatabase = [];

// 1. PENGATURAN DASAR
app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.static("public"));

// 2. BODY PARSER (SANGAT PENTING!)
// Ini dibutuhkan untuk membaca data dari formulir HTML (POST request)
// Ini akan mengambil data form dan menaruhnya di 'req.body'
app.use(express.urlencoded({ extended: false }));

// Rute dasar untuk halaman utama
app.get("/", function (req, res) {
  res.sendFile(__dirname + "/views/index.html");
});

// =======================================================
// === LOGIKA UTAMA UNTUK PROYEK ===
// =======================================================

/**
 * Endpoint #1: POST /api/shorturl
 * Menerima URL panjang, memvalidasi, menyimpan, dan mengembalikan JSON
 */
app.post("/api/shorturl", (req, res) => {
  // Ambil URL yang di-POST dari form. Nama 'url' berasal dari <input name="url">
  const originalUrl = req.body.url;

  // --- Validasi URL (Memenuhi Permintaan 4) ---
  let parsedUrl;
  try {
    // 1. Coba parse URL-nya.
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    // Jika gagal (misal: "htps://invalid"), ini bukan URL
    return res.json({ error: "invalid url" });
  }

  // 2. Cek protokolnya. Harus 'http:' atau 'https:'
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return res.json({ error: "invalid url" });
  }

  // 3. Cek apakah domain-nya ada (sesuai hint freeCodeCamp)
  // 'parsedUrl.hostname' akan mengambil "www.google.com" dari "https://www.google.com/search"
  dns.lookup(parsedUrl.hostname, (err, address) => {
    // Jika 'dns.lookup' error, berarti domain tidak ada/valid
    if (err || !address) {
      return res.json({ error: "invalid url" });
    }

    // --- Validasi Selesai! URL ini valid ---

    // 4. Simpan URL ke "database" kita
    // Cek dulu apakah URL ini sudah pernah disimpan
    let shortUrl;
    const existingIndex = urlDatabase.indexOf(originalUrl);

    if (existingIndex !== -1) {
      // Jika sudah ada, gunakan ID yang lama (index + 1)
      shortUrl = existingIndex + 1;
    } else {
      // Jika ini URL baru, tambahkan ke array
      urlDatabase.push(originalUrl);
      // ID barunya adalah panjang array (karena 1-based index)
      shortUrl = urlDatabase.length;
    }

    // 5. Kembalikan JSON sesuai permintaan (Memenuhi Permintaan 2)
    res.json({
      original_url: originalUrl,
      short_url: shortUrl,
    });
  });
});

/**
 * Endpoint #2: GET /api/shorturl/<short_url>
 * Menerima ID pendek dan me-redirect ke URL asli
 * (Memenuhi Permintaan 3)
 */
app.get("/api/shorturl/:short_url", (req, res) => {
  // Ambil ID dari parameter URL, misal: '1', '2', dst.
  const shortUrlId = req.params.short_url;

  // Ubah ID (yang 1-based) menjadi index array (yang 0-based)
  const urlIndex = parseInt(shortUrlId) - 1;

  // Cari URL di "database" kita
  const originalUrl = urlDatabase[urlIndex];

  if (originalUrl) {
    // Jika ditemukan, redirect pengguna ke sana
    res.redirect(originalUrl);
  } else {
    // Jika ID tidak ada di database
    res.status(404).json({ error: "No short URL found for the given input" });
  }
});

// =======================================================
// === AKHIR DARI LOGIKA PROYEK ===
// =======================================================

// Jalankan server
var listener = app.listen(process.env.PORT || 3000, function () {
  console.log("Your app is listening on port " + listener.address().port);
});
