# Portofolio pink

Situs portofolio 3D dengan halaman admin. Tidak memakai database. Semua isi disimpan di `content/site.json`, dan foto unggahan disimpan di `public/uploads/`.

## Pasang di Vercel

1. Buka [vercel.com/new](https://vercel.com/new), lalu impor repo ini. Biarkan pengaturan build apa adanya.
2. Buat token GitHub: **Settings > Developer settings > Fine-grained tokens > Generate new token**.
   - Repository access: pilih repo ini saja.
   - Permissions: **Contents: Read and write**.
3. Di Vercel, buka **Settings > Environment Variables**, lalu isi:

   | Nama | Isi |
   |---|---|
   | `ADMIN_PASSWORD` | Kata sandi admin, minimal 10 karakter |
   | `GITHUB_TOKEN` | Token dari langkah 2 |

   Nama repo terbaca otomatis dari Vercel. Isi `GITHUB_REPO` (contoh `fattahmaulana/portofolio_pink`) hanya kalau tidak terbaca. `GITHUB_BRANCH` bawaannya `main`.
4. Jalankan **Redeploy** sekali supaya variabelnya terpakai.
5. Buka `https://alamat-situsmu/admin`.

## Kalau admin tidak bisa menyimpan

Admin memeriksa token setiap kali dibuka dan menampilkan langkah perbaikannya. Penyebab paling sering: token bisa membaca repo, tetapi belum boleh menulis.

1. Buka [daftar fine-grained token](https://github.com/settings/personal-access-tokens), klik tokenmu, lalu **Edit**.
2. **Repository access**: pilih *Only select repositories*, lalu pilih repo ini.
3. **Permissions > Repositories**: tambahkan **Contents**, ubah ke **Read and write**, lalu simpan.
4. Kembali ke admin dan tekan **Cek lagi**. Token tetap sama, jadi Vercel tidak perlu diubah.

Kalau kamu membuat token baru, ganti isi `GITHUB_TOKEN` di Vercel lalu jalankan **Redeploy**.

## Cara kerja admin

Tombol **Simpan dan terbitkan** membuat satu commit di repo ini. Vercel melihat commit itu dan menerbitkan ulang situs, biasanya kurang dari dua menit. Riwayat perubahan tersimpan di GitHub, jadi isi lama bisa dikembalikan.

Yang bisa diubah: profil dan foto, pendidikan, pengalaman, keahlian, media sosial, project beserta gambar dan tautan, kategori, pita berjalan, foto kamera, kata penutup, stiker, dan teks pencarian Google.

Repo ini publik, jadi semua isi dan foto yang disimpan bisa dilihat orang lain di GitHub. Jangan unggah data rahasia klien.

## Jalankan di komputer

Butuh Node.js 22. Tidak ada paket yang perlu dipasang.

```bash
npm run dev
```

Situs terbuka di `http://localhost:3000` dan admin di `http://localhost:3000/admin/`. Kata sandi lokalnya `piknik-lokal`. Di mode ini perubahan langsung ditulis ke berkas.

## Isi folder

| Folder | Isi |
|---|---|
| `content/site.json` | Semua teks dan daftar |
| `src/render.mjs` | Susunan HTML halaman |
| `public/css`, `public/js` | Tampilan dan interaksi |
| `public/admin` | Halaman admin |
| `api`, `lib` | Login, unggah, dan simpan |
| `public/img` | Gambar hasil render Blender |

## Lisensi pihak ketiga

- Three.js 0.160: MIT
- Ikon Lucide: ISC
- Font Funnel Display, Host Grotesk, Instrument Serif, Gaegu, Pixelify Sans, dan Bagel Fat One (bentuk huruf balon): SIL Open Font License
