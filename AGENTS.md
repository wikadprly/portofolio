# wika-portfolio

Portofolio pribadi Wika Dwi Aprilia. React 19 + TypeScript + Vite + React Router.

## Development Server

Jalankan `pnpm dev`. Server memakai `$PORT` jika diisi, default `3000`.

- `pnpm dev` — Vite dev server
- `pnpm build` — build produksi ke `dist/`
- `pnpm preview` — pratinjau hasil build
- `pnpm typecheck` — cek tipe tanpa emit
- `pnpm lint` — ESLint
- `pnpm test` — Vitest (sekali jalan)
- `pnpm format` — format dengan oxfmt

## Struktur

- `src/main.tsx` — entrypoint React; membungkus `App` dengan `BrowserRouter` dan `ContentProvider`
- `src/App.tsx` — definisi rute, fokus halaman, dan judul dokumen
- `src/index.css` — mengimpor `src/styles/core.css`, `home.css`, `pages.css`, `responsive.css`, `admin.css`
- `src/styles/` — design token (CSS variables), reset, gaya per area, dan media query
- `src/types.ts` — tipe domain (`Project`, `ExperienceItem`, `SkillGroup`, `IconName`, `SiteContent`)
- `src/data/` — konten default: `content.ts` (`defaultContent`, `normalizeContent`), `projects.ts`, `experience.ts`, `skills.ts`, `navigation.ts`, `metadata.ts`, `profile.ts`, `certifications.ts`
- `src/api/admin.ts` — klien HTTP ke Neon Function `wikaadmin` (login, sesi, baca/simpan konten, ubah password)
- `src/context/` — `contentStore.ts` (store eksternal + fetch `GET /content`), `ContentContext.tsx`, `siteContentContext.ts`, `useSiteContent.ts`
- `src/utils/portfolioPdf.ts` — generator PDF portofolio memakai `jspdf` (lazy import)
- `src/components/` — komponen bersama: `Navbar`, `Footer`, `Icon`, `Button`, `ProjectCard`, dll.
- `src/pages/` — halaman: `Home`, `About`, `Projects`, `ProjectDetail`, `Experience`, `Skills`, `Contact`, `Admin` (`/wikaprivat`), `NotFound`
- `index.html` — shell Vite dengan metadata, font, dan `#root`
- `vite.config.ts` — React dan alias `@` ke `src`
- `vitest.config.ts` — konfigurasi test (jsdom, setup, alias)
- `eslint.config.js` — flat config ESLint (hooks + jsx-a11y)

## Konvensi

- Gunakan alias `@/` untuk impor lintas folder dan impor tipe dengan `import type`.
- Konten (teks proyek, pengalaman, keahlian) berada di `src/data/`, bukan di dalam komponen.
- Navigasi memakai `react-router-dom` (`/`, `/about`, `/projects`, `/projects/:id`, `/experience`, `/skills`, `/contact`, `/wikaprivat`, `*` untuk 404).
- Konten publik dimuat dari Neon Function `wikaadmin` lewat `src/context/contentStore.ts`; `normalizeContent` di `src/data/content.ts` menyelaraskan field API (mis. `program` → `degree`) sebelum dirender. `defaultContent` dipakai sebagai fallback saat API gagal.
- Halaman admin `/wikaprivat` mengelola konten yang sama via token JWT di `localStorage` (`wikaprivat-token`); perubahan disimpan lewat `PUT admin/content`.
- Styling memakai kelas kustom di `src/styles/`; Tailwind sudah dihapus.
- Form kontak di `src/pages/Contact.tsx` memvalidasi input lalu mengirim lewat `mailto:` (membuka aplikasi email pengguna); belum memakai layanan pengiriman.
- Tautan proyek opsional: isi `repositoryUrl` / `demoUrl` di `src/data/projects.ts`; tombolnya hanya tampil jika diisi.
- Judul dan deskripsi dokumen per halaman diatur di `src/App.tsx` memakai `src/data/metadata.ts`.
- Identitas dan tautan sosial ada di `src/data/profile.ts`. Isi `cvUrl` (misalnya `/cv/cv.pdf`) untuk menampilkan tombol CV; selama kosong, tombol disembunyikan.
- Tangkapan layar proyek opsional: isi `screenshots` di `src/data/projects.ts`; jika kosong, kartu memakai panel warna.
- Berkas tangkapan layar disimpan di `public/projects/<id-proyek>/` dan dirujuk dengan path absolut (mis. `/projects/tomato-ai/beranda.png`), bukan diimpor dari `src/assets/`.
- Pengalaman dipisah di `src/data/experience.ts`: `workExperience` untuk magang/pekerjaan, `organizationalExperience` untuk organisasi dan kepanitiaan. Kelompok yang kosong tidak ditampilkan di halaman Pengalaman.
- Sertifikasi tampil di halaman Keahlian (di atas daftar alat), bukan di Tentang. Isi `src/data/certifications.ts`; field `skills` menentukan chip alat yang muncul di bawah tiap sertifikat.
