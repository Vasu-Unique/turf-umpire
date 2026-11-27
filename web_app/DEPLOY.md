git st# Turf Umpire — Deployment & PWA Installation Guide

This guide explains how to deploy **Turf Umpire** with HTTPS, test PWA installation on Android Chrome, and troubleshoot caching or network issues.

---

## 1. Why HTTPS is Mandatory for PWA Installation

Google Chrome and the Web App specification enforce a strict security policy:
- **PWA installation requires a Secure Context (HTTPS)**.
- `localhost` (`http://localhost` or `http://127.0.0.1`) is the only permitted plain-HTTP exception for local development.
- **LAN IP addresses (e.g. `http://192.168.1.39:5175`) are treated as insecure origins by Chrome.** On an insecure LAN IP:
  - Chrome suppresses the `beforeinstallprompt` event.
  - Chrome disables WebAPK generation.
  - The browser menu only displays "Create shortcut" (which creates a basic browser bookmark that opens inside Chrome with URL bar and tabs) rather than "Install app".
  - Chrome often falls back to a generic letter/digit tile (e.g. "1" for 192.168.x.x) instead of processing the high-resolution app icons.

To test true standalone PWA installation, you must access the application over **HTTPS** (or `localhost`).

---

## 2. Option A (Recommended): Deploy to Vercel or Netlify

Production hosts provide zero-configuration HTTPS certificates, global CDN caching, and automatic SPA rewrites.

### Deploying to Vercel
1. Install the Vercel CLI (or connect your GitHub repository to Vercel):
   ```bash
   npm install -g vercel
   cd web_app
   vercel
   ```
2. Build Settings:
   - **Root Directory**: `web_app`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. **SPA Routing**:
   The included `vercel.json` rewrites all deep routes (such as `/match`, `/summary`, `/history`) to `/index.html`:
   ```json
   {
     "rewrites": [
       {
         "source": "/(.*)",
         "destination": "/index.html"
       }
     ]
   }
   ```

### Deploying to Netlify
1. Connect the repository in the Netlify dashboard or use the Netlify CLI:
   ```bash
   npm install -g netlify-cli
   cd web_app
   netlify deploy --build --prod
   ```
2. Build Settings:
   - **Base directory**: `web_app`
   - **Build command**: `npm run build`
   - **Publish directory**: `web_app/dist`
3. **SPA Routing**:
   The included `public/_redirects` ensures seamless client-side routing:
   ```text
   /* /index.html 200
   ```

---

## 3. Option B: Local HTTPS for Phone Testing

If you want to test directly on your physical Android phone from your development machine without deploying to production, use an HTTPS tunnel or local SSL proxy.

### Method 1: Cloudflare Tunnel (Free, no account required)
Run a secure, temporary HTTPS tunnel straight to your local Vite server:
```bash
# In terminal 1 (start preview or dev server):
cd web_app
npm run preview -- --host 0.0.0.0 --port 4173

# In terminal 2:
npx cloudflared tunnel --url http://localhost:4173
```
Cloudflare will print a public HTTPS URL (e.g. `https://xxxx.trycloudflare.com`). Open this URL in Android Chrome!

### Method 2: Local SSL Proxy / mkcert
1. Generate locally-trusted certificates using `mkcert`:
   ```bash
   brew install mkcert
   mkcert -install
   mkcert localhost 192.168.1.39
   ```
2. Or use `local-ssl-proxy`:
   ```bash
   npx local-ssl-proxy --source 5176 --target 5173
   ```
3. Install the mkcert root CA on your Android device (Settings → Security → Install certificate → CA certificate).

---

## 4. Testing PWA Installation on Android Chrome

Follow these steps once connected over HTTPS (or via Cloudflare Tunnel):

1. **Open Android Chrome** and navigate to your HTTPS URL (e.g. `https://your-app.vercel.app/match` or `https://xxxx.trycloudflare.com/match`).
2. **Observe the Install Option**:
   - In the top-right corner, tap the Chrome **three-dots menu (`⋮`)**.
   - Look for **"Install app"** or **"Install Turf Umpire"** (NOT "Create shortcut").
   - An install modal/sheet will appear displaying the Turf Umpire name and circular green wickets logo.
3. **Install the WebAPK**:
   - Tap **Install**.
   - Chrome hands off the WebAPK to Android's package manager.
4. **Launch from Home Screen / App Drawer**:
   - Tap the **Turf Umpire** icon on your home screen.
   - The app opens in **standalone window mode**:
     - No browser URL address bar or navigation buttons.
     - Android status bar styled in `#153D2D` (Forest Green).
     - Adaptive maskable icon fits any Android launcher shape (circle, squircle, pebble) with solid green background and safe-zone padding.
5. **Verify Offline Capability**:
   - Enable **Airplane Mode** (disable Wi-Fi and mobile data).
   - Reopen Turf Umpire.
   - Navigate to `/match`, record runs/wickets, undo balls, and inspect history.
   - Match state persists uninterrupted in `localStorage`.

---

## 5. Clearing Stale Manifest, Service Worker, and Shortcuts

If Android Chrome previously created a generic shortcut with a letter "1" or cached an old manifest/service worker:

1. **Delete Existing Shortcut**:
   - Long-press the "1" icon on your Android home screen and select **Remove** or **Uninstall**.
2. **Clear Site Data in Chrome**:
   - Open Android Chrome and go to `chrome://settings/content/all`.
   - Search for your domain or LAN IP.
   - Tap **Clear & reset** (or tap the padlock/tune icon in the URL bar → **Site settings** → **Clear & reset**).
3. **Unregister Stale Service Workers (Desktop Chrome / DevTools)**:
   - Open DevTools (`F12` or `Cmd+Option+I`) → **Application** tab.
   - Under **Application → Storage**, click **Clear site data**.
   - Under **Application → Service workers**, click **Unregister**.
4. **Hard Reload**:
   - Hold `Shift` and click the reload button, or press `Ctrl+F5` / `Cmd+Shift+R`.
