# Free-Tier Gemini API Proxy (Cloudflare Workers — ₹0)

This lightweight Cloudflare Worker lets **`https://marshal-sam.cloud.run`** use live Gemini AI replies for **₹0/month** (Cloudflare Workers Free Plan includes 100,000 requests/day) with **zero Google Cloud billing** and **zero Secret Manager**.

Your `GEMINI_API_KEY` is stored encrypted inside Cloudflare (`wrangler secret put`) — never in Git, never in frontend bundles, and never in `VITE_*` env vars.

## 5-Minute Deployment Steps

1. **Create a free Cloudflare account** at [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) (no credit card required for Workers Free).

2. **Install / run Wrangler inside this folder:**

   ```bash
   cd workers/gemini-proxy
   npx wrangler login
   ```

3. **Save your Gemini API key securely as a Cloudflare secret:**

   *(Generate a fresh key at [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) if your previous key was ever pasted in chat.)*

   ```bash
   npx wrangler secret put GEMINI_API_KEY
   ```

4. **Deploy the Worker:**

   ```bash
   npx wrangler deploy
   ```

   Wrangler will print your live public URL, for example:
   `https://marshal-sam-ai-proxy.<your-subdomain>.workers.dev`

5. **Connect the portfolio frontend to the Worker URL:**

   From the repo root, set `VITE_CHAT_API_URL` (this is only the **public Worker URL**, NOT your API key), rebuild, and redeploy your portfolio:

   ```bash
   VITE_CHAT_API_URL=https://marshal-sam-ai-proxy.<your-subdomain>.workers.dev npm run build
   ```

   Then redeploy your static bundle to Cloud Run (or Vercel/Netlify).

## Optional Overrides
- `GEMINI_MODEL` in `wrangler.toml` (default: `gemini-3.5-flash-lite`)
- `ALLOWED_ORIGINS` in `wrangler.toml` (comma-separated allowed frontend origins; `https://marshal-sam.cloud.run` is already allowed)

## Security Notes
- Never commit `GEMINI_API_KEY` to `wrangler.toml`, `.env`, or `VITE_*`.
- Even before deploying this Worker, the portfolio's `Cmd/Ctrl + K` assistant works immediately for ₹0 using its built-in **Smart Local** Q&A engine plus optional visitor-side **BYOK** (stored only in browser `localStorage`).
