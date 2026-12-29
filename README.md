# Wika Portfolio

Portofolio pribadi **Wika Dwi Aprilia** — mahasiswa Teknik Informatika, Politeknik Negeri Semarang. Berisi profil, studi kasus proyek, pengalaman organisasi, keahlian, dan kontak.

Dibangun dengan React 19, TypeScript, Vite, dan React Router.

## Menjalankan secara lokal

Prasyarat: Node.js 22+ dan pnpm 10.

```bash
corepack enable
pnpm install
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000). Port dapat diubah lewat variabel `PORT`.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `pnpm dev` | Menjalankan dev server |
| `pnpm build` | Build produksi ke `dist/` |
| `pnpm preview` | Pratinjau hasil build |
| `pnpm typecheck` | Cek tipe TypeScript |
| `pnpm lint` | Menjalankan ESLint |
| `pnpm test` | Menjalankan Vitest sekali jalan |
| `pnpm format` | Format dengan oxfmt |

## Rute

| Path | Halaman |
| --- | --- |
| `/` | Beranda |
| `/about` | Tentang |
| `/projects` | Daftar proyek |
| `/projects/:id` | Detail proyek |
| `/experience` | Pengalaman |
| `/skills` | Keahlian |
| `/contact` | Kontak |
| `/wikaprivat` | Area admin CMS |
| `*` | 404 |

## Struktur

```
src/
├── api/         # klien HTTP ke Neon Function wikaadmin
├── assets/      # gambar (foto profil)
├── components/  # komponen bersama
├── context/     # store konten publik + ContentProvider
├── data/        # konten default: proyek, pengalaman, keahlian, navigasi, metadata
├── pages/       # halaman per rute (termasuk Admin)
├── styles/      # design token, core, home, pages, responsive, admin
├── utils/       # generator PDF portofolio
├── types.ts     # tipe domain
├── App.tsx      # definisi rute
├── main.tsx     # entrypoint React
└── index.css    # impor stylesheet
```

Konten default (proyek, pengalaman, keahlian) ada di `src/data/`; konten publik diambil dari Neon Function `wikaadmin` dan dapat diubah lewat `/wikaprivat`.

## Deployment

Hasil build statis ada di `dist/`. Karena memakai `BrowserRouter`, hosting perlu **SPA fallback**: arahkan semua request yang tidak menemukan file ke `index.html`. Konfigurasinya sudah tersedia:

- Netlify: `public/_redirects` berisi `/* /index.html 200`.
- Vercel: `vercel.json` berisi rewrite ke `/index.html`.
- Nginx: `try_files $uri $uri/ /index.html;`.
- GitHub Pages: tidak mendukung SPA fallback; perlu `404.html` berisi salinan `index.html`.

## Domain & SEO

Domain publik untuk canonical, `og:url`, `og:image`, Twitter Card, `public/robots.txt`, dan `public/sitemap.xml` adalah `https://www.wikadprly.my.id`.

Kartu pratinjau sosial ada di `public/og-image.png` (1200×630).

## Kontak

- Email: [wikkadwia@gmail.com](mailto:wikkadwia@gmail.com)
- GitHub: [@wikadprly](https://github.com/wikadprly)
- LinkedIn: [wikadwiaprilia](https://www.linkedin.com/in/wikadwiaprilia)
- Instagram: [@wdprlyy](https://www.instagram.com/wdprlyy/)
