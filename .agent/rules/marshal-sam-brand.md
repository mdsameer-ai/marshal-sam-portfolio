---
trigger: always_on
---

# MARSHAL SAM — Strict Brand, Content & Security Rules

Apply these invariants on every edit, refactor, content update, or feature addition inside this repository.

## 1. Exact Brand Spelling & Name Placement
- **Brand Name:** Always **`MARSHAL SAM`** — STRICTLY single `'L'` (`M-A-R-S-H-A-L S-A-M`). Never spell it with double `'L'` anywhere in UI copy, titles, metadata, comments, SVG labels, or code identifiers.
- **Name Placement Rule:**
  - HTML `<title>`, Navbar, Preloader, SVG crest (`LogoMark`), and Main Hero `<h1>` headline must display **ONLY `MARSHAL SAM`**.
  - The creator's real name (**Mohammad Sameer**) appears strictly *inside* the page body content — specifically inside the **Hero introduction line** and the **About bio**.

## 2. Visual System & Palette Tokens
- Deep Void Obsidian Background: `#05070D`
- Elevated Glass Surface: `#0B101D` (`rgba(255, 255, 255, 0.035)`, `1px solid rgba(255, 255, 255, 0.09)`, backdrop blur)
- Primary Text (Titanium White): `#F8FAFC`
- Secondary Text (Slate Silver): `#94A3B8`
- Signature Accent 1 (Champagne Gold): `#D4AF37`
- Signature Accent 2 (Electric AI Cyan): `#38BDF8`
- Typography: `'Space Grotesk'` (headings/display), `'Inter'` (body), `'JetBrains Mono'` (status pills, version badges, tech tags).
- Keep the `MS` hexagonal crest SVG logo synced across `src/components/LogoMark.tsx` and `public/favicon.svg`.

## 3. Verified Default Social Links (Strictly 4 by Default)
Do NOT add Instagram, Facebook, YouTube, or any other social channel to the default `src/data/portfolioData.json` seed unless the owner explicitly adds or requests them:
1. **GitHub:** `https://github.com/mdsameer-ai` (Handle: `mdsameer-ai`)
2. **LinkedIn:** `https://www.linkedin.com/in/mdsameer-ai` (Handle: `mdsameer-ai`)
3. **Kaggle:** `https://www.kaggle.com/sameer92786` (Handle: `sameer92786`)
4. **X (Twitter):** `https://x.com/mdsameer_ai` (Handle: `@mdsameer_ai`)

## 4. Owner Control Panel Auth & Security Rules
- **Cloud Owner Auth (Active on Google Cloud Starter Tier):** Firebase Auth **Google Sign-In** (`signInWithPopup`) restricted exclusively to the verified owner email (`mdsameeransari669@gmail.com`, `email_verified == true`) in both client code and `firestore.rules`.
- **Database & Rules:** Named Firestore Enterprise database `marshal-sam-db` (`asia-south1`, `--free-tier-limited`). Public read-only access applies solely to non-PII showcase documents (`/portfolio/live` and `/projects/{projectId}`); all mutations require the verified owner with strict schema validation.
- **Sanitization & Uploads:**
  - Never use `dangerouslySetInnerHTML`, `innerHTML`, or `eval`.
  - Pass every text input through `sanitizeText` and every external link through `sanitizeExternalUrl` (strictly `https://`, with `mailto:` allowed only on `email` social entries).
  - Restrict uploaded images strictly to `image/png`, `image/jpeg`, `image/webp` and compress via offscreen `<canvas>` (max width `800px`, quality `0.75`). Reject `image/svg+xml` uploads or data URLs.
  - Keep `vercel.json` security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and strict CSP) intact.

## 5. Honest Engineering Content & Performance
- Keep skills learning-stage tags honest (`Practicing Daily`, `Foundations`, `Exploring`, `Proficient`).
- Do not fabricate fake internships, awards, or unbuilt projects.
- Preserve `devicePixelRatio` cap (`<= 2`), Three.js resource `.dispose()` cleanup on unmount, and the pure CSS 3D fallback (`NeuralCoreFallback`) for non-WebGL and `prefers-reduced-motion` contexts.
