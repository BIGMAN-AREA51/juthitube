# JuthiTube — Publishing Guide

JuthiTube is a Next.js + PostgreSQL video/audio downloader (YouTube, Facebook,
Instagram, TikTok) with accounts, a 2-free-download guest limit, and a PWA.
The Android app (`com.juthitube.app`) is a Capacitor shell that loads the live
website, so one codebase powers web + app.

## 1. Website deployment (pick ONE)

The server downloads and converts media with yt-dlp + ffmpeg, so it needs a
long-running Node server — **not** a static host or serverless functions with
short timeouts (e.g. plain Vercel functions will time out on big files).

Recommended: **Railway** or **Render** (add a PostgreSQL service), or any VPS
with Docker:

```bash
docker build -t juthitube .
docker run -p 3000:3000 --env-file .env juthitube
```

Environment variables (see `.env.example`):

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `YTDLP_COOKIES_TEXT` | optional | Netscape cookies text to bypass platform bot/login blocks |
| `YTDLP_COOKIES_FILE` | optional | Path to a cookies file (alternative) |

Steps: create a Railway/Render project → attach PostgreSQL → set
`DATABASE_URL` → deploy this repo (Dockerfile included) → add your custom
domain (e.g. `juthitube.com`) in the dashboard DNS settings.

> First deploy checklist: run `npx drizzle-kit push` once against the
> production database (or let your platform run it) so `users`, `sessions`
> and `downloads` tables exist.

## 2. Android app (already built)

Signed release files are in `distributions/`:

- `JuthiTube-1.0.0.apk` — sideload / share directly (also served at
  `/downloads/JuthiTube.apk` on the website, linked from the install card).
- `JuthiTube-1.0.0.aab` — upload this to Google Play Console.

**Signing key — back it up NOW:** `android/juthitube-release.keystore` +
password in `android/KEYSTORE_CREDS.txt` (and `android/keystore.properties`).
Keep an offline copy. If you lose it, the Play Store app can never be updated
again. These files are gitignored — never commit them.

### Before submitting to Play Store

1. Deploy the website to your real domain (step 1).
2. Point the app at it and rebuild:
   ```bash
   CAP_SERVER_URL=https://juthitube.com npx cap sync android
   cd android && ./gradlew bundleRelease   # JDK + Android SDK required
   ```
   The server URL lives in `capacitor.config.ts`.
3. In [Play Console](https://play.google.com/console) (one-time $25 developer
   fee): create app `JuthiTube` → upload the `.aab` → fill store listing
   (icon: `public/icons/icon-512.png`, screenshots from the phone UI) →
   set the privacy policy URL to `https://YOURDOMAIN/privacy` →
   submit for review.

## 3. PWA install (already works)

Visitors can install JuthiTube from the browser: Android Chrome shows
"Install app"; iPhone Safari → Share → Add to Home Screen. No store needed.

## Notes

- Guest limit (2 downloads) is tracked with a `guest_id` cookie only.
- Some TikTok/YouTube posts are region- or login-blocked by the platform;
  set `YTDLP_COOKIES_TEXT` to work around IP-based blocks.
- Portraits/short links (`vt.tiktok.com`, `youtu.be`, `fb.watch`) are supported.
