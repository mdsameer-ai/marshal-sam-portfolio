---
description: Audit MARSHAL SAM brand consistency, security controls, and safely sync portfolio updates.
---

# Update & Audit MARSHAL SAM Portfolio

Follow this checklist whenever updating projects, skills, learning log entries, milestones, social links, or visual components in the **MARSHAL SAM** portfolio.

## 1. Sync Exported CMS Data (If Updating Content)
1. Confirm the owner exported `portfolioData.json` from the **Owner Control Panel** (`Ctrl + Shift + A` or footer `Owner` lock icon).
2. Validate the new JSON preserves:
   - `"brandName": "MARSHAL SAM"` (single `L`)
   - Clean `https://` URLs on all external links and resume URLs
   - Only approved local `/images/*.{jpg,jpeg,png,webp}`, compressed `data:image/(png|jpeg|webp);base64,...`, or `https://` image sources
   - No unintended social links beyond the owner's verified list
3. Replace `src/data/portfolioData.json` with the verified export and bump `profile.versionBadge` if releasing a notable milestone (e.g., `v1.1`, `v2.0`).

## 2. Brand Spelling & Name Placement Audit
1. Search the codebase for any accidental double-`L` spelling of the brand name or passcode (case-insensitive check for `marshall`). Fix any match immediately.
2. Confirm `index.html` `<title>`, `Navbar`, `Preloader`, `LogoMark`, and the Hero `<h1>` display **only `MARSHAL SAM`**.
3. Confirm `Mohammad Sameer` appears strictly inside the Hero introduction line and About bio.

## 3. Security & Privacy Audit
1. Search `src/` for `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, `javascript:`, or hardcoded guessed SHA-256 hex hashes — ensure zero hits.
2. Confirm `src/utils/security.ts` still enforces runtime SHA-256 verification, 5-attempt / 5-minute lockout, 15-minute inactivity auto-lock, and `https://` URL filtering.
3. Confirm `vercel.json` retains `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and the CSP policy.

## 4. Build, Lint & Browser Verification
1. Run `npm run lint` and confirm zero errors or warnings.
2. Run `npm run build` (`tsc -b && vite build`) and confirm zero TypeScript or bundler errors.
3. Preview the app in the browser and verify:
   - Zero console or runtime errors.
   - 3D Neural Core renders smoothly and degrades gracefully with `prefers-reduced-motion` / no WebGL.
   - Mobile (`390px`) and desktop (`1280px+`) layouts have zero horizontal overflow.
   - Owner Panel unlocks with `MARSHAL2027` (or configured `VITE_ADMIN_PASS_HASH`), edits persist locally, and `Export portfolioData.json` downloads cleanly.
