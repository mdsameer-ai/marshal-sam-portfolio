# MARSHAL SAM — Interactive 3D AI & ML Portfolio

An interactive 3D engineering portfolio built for **Mohammad Sameer**, a B.Tech CSE (AI & ML) student at **Bansal Institute of Engineering & Technology (AKTU), Lucknow**. Designed as a living lab to showcase AI/ML learning progress, full-stack experiments, and software builds from day one.

**Live Website:** [https://marshal-sam.cloud.run/](https://marshal-sam.cloud.run/)

![React](https://img.shields.io/badge/React-050810?style=for-the-badge&logo=react&logoColor=00F0FF)
![TypeScript](https://img.shields.io/badge/TypeScript-050810?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Three.js](https://img.shields.io/badge/Three.js-050810?style=for-the-badge&logo=threedotjs&logoColor=F8FAFC)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-050810?style=for-the-badge&logo=tailwindcss&logoColor=00F0FF)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-050810?style=for-the-badge&logo=framer&logoColor=F5B942)
![Vite](https://img.shields.io/badge/Vite-050810?style=for-the-badge&logo=vite&logoColor=F5B942)

---

## Key Features

- **Interactive 3D Visuals & Animations:** Features a futuristic 60fps holographic **3D Neural Core** (`NeuralCore3D` with `OrbitControls`), interactive neural-node field, **Three.js** / **Framer Motion** spring physics, spotlight borders, and `prefers-reduced-motion` support.
- **NeuroSync AI Assistant (`Cmd/Ctrl + K` + Floating Edge Tab):** Conversational portfolio assistant accessible from a persistent floating right-edge tab, the hero CTA, or `Cmd/Ctrl + K`. Includes **Smart Local** ₹0 Q&A, optional browser-local **BYOK** Gemini mode, and a ready-to-deploy free Cloudflare Worker proxy (`workers/gemini-proxy/`) plus server-side `/api/chat` (`gemini-3.5-flash-lite`).
- **Modern AI-Native Bento Architecture:** Responsive, dark obsidian glassmorphic grid (`#050810` void surface, `#00F0FF` electric cyan, `#F5B942` warm gold) featuring About, Live Learning Lab progress tracks, Featured Builds modals, and an interactive Tech Stack Matrix.
- **Connect Hub with One-Click Copy Email:** Direct social links alongside a `mailto:` link, labeled **Copy Email** button, and instant toast notifications.
- **Interactive Developer Terminal & Performance Mode:** Embedded `sameer@marshal-sam:~$` CLI (`help`, `about`, `skills`, `projects`, `roadmap`, `socials`, `clear`) with clickable mobile chips, plus a navbar toggle to switch between **Full Visuals** and **Lite Mode**.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Three.js, Framer Motion
- **Backend / API:** Node.js (`server.js` + `api/chatHandler.js`), server-side Gemini API integration (`/api/chat`)

---

## Local Setup & Environment Variables

### 1. Clone and install dependencies

```bash
git clone https://github.com/mdsameer-ai/marshal-sam-portfolio.git
cd marshal-sam-portfolio
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and add your Gemini API key:

```bash
cp .env.example .env.local
```

```env
# Server-side Gemini API key for /api/chat
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: override the default Gemini model (default: gemini-3.5-flash-lite)
GEMINI_MODEL=gemini-3.5-flash-lite
```

> **Security Reminder:** Never expose `GEMINI_API_KEY` or any other secret inside frontend `VITE_*` environment variables. Variables prefixed with `VITE_` are bundled into public client JavaScript.

### 3. Run the development server

```bash
npm run dev
```

To enable live Gemini replies during local development (since `api/chatHandler.js` reads directly from `process.env`), load `.env.local` into your shell environment before starting Vite:

```bash
set -a && source .env.local && set +a && npm run dev
```

If `GEMINI_API_KEY` is not set, `/api/chat` returns a safe `503` notice and **NeuroSync** seamlessly falls back to its built-in **Smart Local** Q&A engine (or an optional browser-local BYOK key).

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite dev server with the local `/api/chat` middleware |
| `npm run build` | Type-checks with TypeScript and creates the production bundle in `dist/` |
| `npm run lint` | Runs ESLint across the repository |
| `npm run preview` | Previews the static production build locally |
| `npm start` | Starts the production Node.js server (`server.js`) serving `dist/` and `/api/chat` |

---

## Connect With Me

- **YouTube:** [https://www.youtube.com/@MARSHALs_SAM](https://www.youtube.com/@MARSHALs_SAM)
- **GitHub:** [https://github.com/mdsameer-ai](https://github.com/mdsameer-ai)
- **Email:** [mdsameeransari669@gmail.com](mailto:mdsameeransari669@gmail.com)
- **Kaggle:** [https://www.kaggle.com/sameer92786](https://www.kaggle.com/sameer92786)
