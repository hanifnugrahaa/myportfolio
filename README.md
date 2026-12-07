# 🚀 Hanif Nugraha - Interactive Portfolio

A state-of-the-art, highly interactive personal portfolio built with React 19, Vite, and TypeScript. This project blends a sleek **Neo-Japan** aesthetic with **Glassmorphism**, featuring complex scroll animations, and an administrative dashboard for portfolio content and CV versions.

[![MIT License](https://img.shields.io/github/license/hanifnugrahaa/hanifnugrahaa.github.io?style=flat-square)](https://choosealicense.com/licenses/mit/)
[![GitHub last commit](https://img.shields.io/github/last-commit/hanifnugrahaa/hanifnugrahaa.github.io?style=flat-square)](https://github.com/hanifnugrahaa/hanifnugrahaa.github.io/commits/main)

**Live Deployment:** [**nugrahax.vercel.app**](https://nugrahax.vercel.app/)

---

## 🌟 Key Features

### 🎨 Premium Neo-Japan UI & UX
- **Immersive Aesthetic:** Minimalist dark mode with glowing accents, glassmorphism, and CRT scanlines.
- **Fluid Animations:** Powered by **GSAP** (ScrollTrigger) and **Framer Motion** for complex staggering, page transitions, and element pinning.
- **Smooth Scrolling:** Integrated **Lenis** for a silky-smooth, native-feeling scroll experience across all devices.
- **Magic UI Components:** Utilizing `RetroGrid`, `Particles`, `BorderBeam`, and a macOS-style floating `Dock` for micro-interactions.

### 🔒 Secret Admin Panel (CMS)
- **Authentication:** Supabase Auth protects the admin dashboard.
- **Content:** Supabase Postgres stores projects, activities and CV versions. Admins can upload files to Supabase Storage.

### CV viewing
- Visitors can open the English CV and Shokumukeirekisho directly from the About section.

### ⚡ Dynamic Data & Integrations
- **Auto-detected Tech Icons:** Automatically renders the correct brand icon (via `react-icons`) based on the technology name specified in the project data.
- **Internationalization:** Seamlessly switch between Indonesian and English using `i18next`.

---

## Managing portfolio posts

Open `/admin` and select **Projects** or **Activities**. Paste a direct public HTTPS URL, select **Foto** or **Video**, and click **Tambah media**. The editor supports up to 10 slides. The first slide is the public cover. Use the arrow buttons to reorder and **Simpan** to publish. Supabase stores the ordered URLs and media types. Use **Unggah file publik** to upload photos and videos up to 50 MB each. Use links that open the file itself without login. For video, use a browser-playable file such as MP4 or WebM.

Existing projects still read their original `imageUrl`. The built-in activities have stable `legacy-*` IDs. Editing one stores an override in `activities`, and deleting one stores a marker so it stays hidden across reloads. The public gallery shows activities with media.

### Supabase setup

1. Apply the SQL in `supabase/migrations/` to the intended project. It creates the content table and the public media bucket. RLS permits admin writes and keeps the CV catalog private.
2. Create the admin account in Supabase Auth and set its trusted `app_metadata.portfolio_admin` value to boolean `true` through the dashboard SQL editor or server-side Auth Admin API. Log in again after updating metadata. Disable public signups if the project is dedicated to this portfolio.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` locally and in the deployment. Keep secret keys server-side.
4. To migrate existing Firestore data, use an authorized `FIREBASE_ACCESS_TOKEN` and run `node scripts/export-firestore.mjs FIREBASE_PROJECT OUTPUT_SQL`. Keep the export outside the repo because it may contain CV drafts. Import its SQL into the Supabase project and compare the imported rows against the source. Run the final export after stopping edits to the Firebase-backed admin.
5. Verify public content, admin sign-in and uploads before switching the deployment. Existing media URLs stay valid. Files uploaded to the public bucket are accessible by URL immediately. Removing a slide or version removes its database reference only.

### CV versions

In **Admin → CV**, add an English CV or Shokumukeirekisho using a direct public HTTPS link or uploading a PDF. Use **Tampilkan** to select the version visitors see. Select a replacement before deleting an active version. The bundled PDFs are the initial versions.

Use **Buat CV** to open an editable template based on the bundled CV for that language. **Simpan lokal** keeps a draft in this browser. **Simpan versi draft** adds it to the online version catalog. Use **Preview A4 → Cetak / simpan PDF** and choose **Save as PDF** in the browser print dialog. A draft created in the editor becomes public only after **Tampilkan** is selected.

## 🛠 Technology Stack

| Category | Technologies |
| :--- | :--- |
| **Core** | React 19, Vite, TypeScript |
| **Styling** | Tailwind CSS v4, Vanilla CSS Modules |
| **Animations** | GSAP, Framer Motion, Lenis, Three.js |
| **Backend as a Service** | Supabase (Auth, Postgres, Storage) |
| **UI Library** | Magic UI, Lucide React, react-icons (FA/SI) |
| **Deployment** | Vercel |



## 📜 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE.md) file for details.
