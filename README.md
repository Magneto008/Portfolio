# SAAD.DEV — Next.js + TypeScript Portfolio

Portfolio for **Mohammed Saad Hodekar** built with **Next.js (App Router)**, **TypeScript**, and a **Sanzo Wada (*A Dictionary of Color Combinations*)** neo-brutalist design system.

## Key Features

- **SEO & Metadata (`src/app/layout.tsx`, `sitemap.ts`, `robots.ts`):**
  - Google Fonts (`Inter` & `JetBrains Mono`) with preconnect and `display=swap`
  - Complete Open Graph & Twitter metadata + dynamically generated social cards (`opengraph-image.tsx`, `twitter-image.tsx`) and microcontroller favicon (`icon.tsx`)
  - JSON-LD structured data (`Person`, `WebSite`, `ItemList`)
  - Dynamic `/sitemap.xml` and `/robots.txt`
- **Dedicated Project Case Study Routes (`/projects/[slug]`):** Static-generated SEO pages for every project alongside interactive modal previews on `/`.
- **Full-Stack Contact Endpoint (`/api/contact`):** Validated `POST /api/contact` API route powering the contact form.
- **Interactive App-Shell:** Collapsible sidebar with collapsed-icon section scrolling, `Ctrl+K` command palette, stack filters, Light/Dark mode persistence, `localStorage` recent/bookmarks, and `Ctrl+O` Resume modal downloading [Mohammed_Saad_Hodekar_Embedded_Systems_Engineer_Resume.pdf](./public/assets/Mohammed_Saad_Hodekar_Embedded_Systems_Engineer_Resume.pdf).

## Credits & Style Reference

- **UI & Workspace Layout Inspiration:** [jellykit.org](https://jellykit.org/) — neo-brutalist tactile utility workspace, `2px` ink borders, hard offset shadows, collapsible sidebar, and `Ctrl+K` command palette.
- **Color Palette:** *A Dictionary of Color Combinations* (*Haishoku Sōkan*) by **Sanzo Wada** (Light: Washi Paper & Slate Ink; Dark: Deep Slate Green & Warm Ivory).

## Commands

```bash
npm run dev       # Start development server
npm run typecheck # Run TypeScript check
npm run build     # Build production bundle
npm run start     # Start production server
```

Set `NEXT_PUBLIC_SITE_URL=https://your-domain.com` in your deployment environment so canonical URLs, `sitemap.xml`, and `robots.txt` use your live domain.

https://portfolio-lime-three-wzxb3hrvh7.vercel.app/
