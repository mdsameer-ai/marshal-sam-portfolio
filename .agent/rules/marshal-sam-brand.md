---
trigger: always_on
---

# MARSHAL SAM — Strict Brand, Content & Security Rules (v2.0)

Apply these invariants on every edit, refactor, content update, or feature addition inside this repository.

## 1. Exact Brand Spelling & Verified Identity
- **Brand Name:** Always **`MARSHAL SAM`** — STRICTLY single `'L'` (`M-A-R-S-H-A-L S-A-M`).
- **Creator:** `Mohammad Sameer` — 1st-Year B.Tech CSE (AI & ML) Student at Bansal Institute of Engineering & Technology (AKTU), Lucknow.
- **YouTube Channel:** `MARSHALs SAM`.
- **Live Domain:** `https://marshal-sam.cloud.run`

## 2. Visual System (v2.0 AI-Native Bento Palette)
- Deep Obsidian Void Background: `#050810`
- Translucent Glass Surface: `#0A0F1C` with `1px solid rgba(255, 255, 255, 0.08)` specular borders
- Primary Accent (Electric Cyan): `#00F0FF`
- Secondary Highlight (Warm Gold): `#F5B942`
- Typography: `'Geist'` / `'Inter'` (UI & display) and `'JetBrains Mono'` (CLI, metrics, badges).
- Preserve the crisp film-grain overlay (`.film-grain`), `Full Visuals` / `Lite Mode` toggle (`html.lite-mode`), and `prefers-reduced-motion` support.
- Keep the `MS` hexagonal crest SVG synced between `src/components/LogoMark.tsx` and `public/favicon.svg`.

## 3. Verified Channels
- **X (Twitter):** `https://x.com/mdsameer_ai` (`@mdsameer_ai`)
- **LinkedIn:** `https://www.linkedin.com/in/mdsameer-ai` (`mdsameer-ai`)
- **GitHub:** `https://github.com/mdsameer-ai` (`mdsameer-ai`)
- **YouTube:** `MARSHALs SAM` (update to exact channel URL via Owner Panel anytime)
- **Kaggle:** `https://www.kaggle.com/sameer92786` (`sameer92786`)
- **Email:** `mdsameeransari669@gmail.com`

## 4. Owner Control Panel & Security Rules
- **Cloud Owner Auth:** Firebase Auth Google Sign-In (`signInWithPopup`) restricted exclusively to verified owner `mdsameeransari669@gmail.com` (`email_verified == true`) in both client code and `firestore.rules`.
- **Database:** Named Firestore Enterprise database `marshal-sam-db` (`asia-south1`, `--free-tier-limited`).
- **Sanitization & Uploads:** Never use `dangerouslySetInnerHTML`, `innerHTML`, or `eval`. Validate all external URLs strictly with `sanitizeExternalUrl` (`https://`, or `mailto:` only on `email` entries). Compress uploaded cover images (`image/png`, `image/jpeg`, `image/webp`) to `<= 800px` wide. Keep `server.js` strict CSP and `Cache-Control: no-cache, no-store, must-revalidate` for `index.html`.
