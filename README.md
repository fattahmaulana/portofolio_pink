# Portofolio Pink

Situs portofolio 3D bertema piknik, lengkap dengan halaman admin. Tidak memakai database.

![Halaman depan dengan rumput 3D dan tulisan Portofolio](docs/pratinjau.webp)

**Lihat situsnya:** [portofolioarilla.vercel.app](https://portofolioarilla.vercel.app)

> Kode dan desain di repo ini tidak bebas dipakai. Baca bagian [Lisensi](#lisensi) dulu.

## Daftar isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Jalankan di komputer](#jalankan-di-komputer)
- [Pasang di Vercel](#pasang-di-vercel)
- [Pakai halaman admin](#pakai-halaman-admin)
- [Kalau ada masalah](#kalau-ada-masalah)
- [Isi folder](#isi-folder)
- [Keamanan](#keamanan)
- [Lisensi](#lisensi)

## Fitur

**Untuk pengunjung**

- Rumput 3D yang bergerak saat disentuh
- Kartu nama gantung yang bisa ditarik, diayun, dan dibalik
- Stiker laptop yang bisa dikelupas dan ditempel lagi
- Map berisi profil, pendidikan, pengalaman, dan keahlian
- Kamera yang mencetak foto, dengan cerita di baliknya
- Project dengan filter kategori dan halaman detail
- Tampilan yang menyesuaikan ponsel, tablet, dan laptop

**Untuk pemilik**

- Halaman admin untuk mengubah semua isi, foto, project, dan stiker
- Pratinjau langsung sebelum disimpan
- Riwayat perubahan di GitHub, jadi isi lama bisa dikembalikan

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Halaman | HTML, CSS, dan JavaScript tanpa framework |
| 3D di browser | Three.js |
| Gambar 3D | Blender |
| Admin | Vercel Functions dan GitHub API |
| Penyimpanan | Berkas JSON di repo ini |
| Hosting | Vercel |

## Jalankan di komputer

Kamu butuh [Node.js 22](https://nodejs.org). Tidak ada paket yang perlu dipasang.

```bash
npm run dev
```

| Halaman | Alamat |
|---|---|
| Situs | `http://localhost:3000` |
| Admin | `http://localhost:3000/admin/` |

Kata sandi admin di komputer adalah `piknik-lokal`. Kata sandi ini tidak berlaku di situs yang sudah tayang.

Di mode ini, perubahan dari admin langsung ditulis ke berkas di komputermu.

## Pasang di Vercel

**1. Impor repo**

Buka [vercel.com/new](https://vercel.com/new), lalu pilih repo ini. Biarkan pengaturan build apa adanya.

**2. Buat token GitHub**

Buka [halaman token](https://github.com/settings/personal-access-tokens/new), lalu isi:

- **Repository access:** pilih *Only select repositories*, lalu pilih repo ini
- **Permissions:** tambahkan *Contents*, lalu ubah ke *Read and write*

**3. Isi variabel di Vercel**

Buka **Settings > Environment Variables**.

| Nama | Wajib | Isi |
|---|---|---|
| `ADMIN_PASSWORD` | Ya | Kata sandi admin, minimal 10 karakter |
| `GITHUB_TOKEN` | Ya | Token dari langkah 2 |
| `GITHUB_REPO` | Tidak | Contoh: `fattahmaulana/portofolio_pink`. Isi kalau nama repo tidak terbaca otomatis |
| `GITHUB_BRANCH` | Tidak | Bawaannya `main` |
| `SESSION_SECRET` | Tidak | Teks acak untuk mengamankan sesi masuk |

**4. Terbitkan ulang**

Jalankan **Redeploy** sekali supaya variabelnya terpakai. Setelah itu, buka `https://alamat-situsmu/admin`.

## Pakai halaman admin

1. Buka `/admin` dan masuk dengan kata sandimu.
2. Ubah isi yang kamu mau. Hasilnya terlihat di pratinjau.
3. Tekan **Simpan dan terbitkan**.
4. Tunggu sebentar, biasanya kurang dari dua menit, lalu muat ulang situsnya.

Setiap simpanan menjadi satu commit di repo ini. Vercel lalu menerbitkan situsnya lagi.

Kalau admin terbuka lama, muat ulang halamannya sebelum mulai mengubah isi.

## Kalau ada masalah

| Masalah | Solusi |
|---|---|
| Muncul "Token tidak punya izin" | Buka [daftar token](https://github.com/settings/personal-access-tokens), klik **Edit**, lalu ubah *Contents* ke *Read and write*. Kembali ke admin dan tekan **Cek lagi** |
| Token diganti atau kedaluwarsa | Ganti `GITHUB_TOKEN` di Vercel, lalu jalankan **Redeploy** |
| Tidak bisa masuk ke admin | Pastikan `ADMIN_PASSWORD` minimal 10 karakter, lalu jalankan **Redeploy** |
| Muncul "Terlalu banyak percobaan" | Tunggu 10 menit, lalu coba lagi |
| Perubahan belum terlihat | Tunggu dua menit, lalu muat ulang. Cek juga status di menu **Deployments** Vercel |

## Isi folder

| Lokasi | Isi |
|---|---|
| `content/site.json` | Semua teks dan daftar |
| `public/uploads` | Foto yang diunggah lewat admin |
| `public/img` | Gambar 3D dari Blender |
| `public/css`, `public/js` | Tampilan dan interaksi |
| `public/admin` | Halaman admin |
| `src` | Penyusun halaman |
| `api`, `lib` | Masuk, unggah, dan simpan |
| `build.mjs`, `dev.mjs` | Perintah build dan server lokal |

## Keamanan

- Simpan token dan kata sandi hanya di Vercel. Jangan menulisnya di berkas repo.
- Kalau repo ini publik, semua isi dan foto bisa dilihat orang lain, termasuk versi lamanya.
- Jangan mengunggah data rahasia klien. Pakai angka contoh.

## Lisensi

Hak Cipta © 2026 **Fattah Maulana**. Semua hak dilindungi.

| Boleh | Tidak boleh tanpa izin tertulis |
|---|---|
| Melihat situsnya | Menyalin atau memakai kode dan desainnya |
| Membaca kodenya di GitHub | Mengubah lalu menerbitkannya |
| Membagikan tautan situsnya | Menjualnya sebagai template atau jasa |

- **Data diri dan foto** adalah milik Geva Arilla Putriana dan pemilik foto terkait.
- **Font, ikon, dan pustaka** memakai lisensi aslinya. Lihat [LISENSI-PIHAK-KETIGA.md](LISENSI-PIHAK-KETIGA.md).

Isi lengkapnya ada di berkas [LICENSE](LICENSE). Mau memakainya atau memesan versi sendiri? Hubungi [@fattahmaulana](https://github.com/fattahmaulana).
