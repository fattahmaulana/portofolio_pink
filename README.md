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

- Three.js 0.160 dan Lenis 1.1: MIT
- Ikon Lucide: ISC
- Font Funnel Display, Host Grotesk, Instrument Serif, Gaegu, Chango, Shrikhand, Modak, Pixelify Sans, Climate Crisis, Boldonse, Bagel Fat One: SIL Open Font License
