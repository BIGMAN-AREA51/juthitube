# 🚀 JuthiTube — Vercel-এ Host করার নিয়ম (Step by Step)

এই প্রজেক্ট Vercel-এ deploy-এর জন্য fully ready: `vercel.json`, `.vercelignore`,
`vercel-schema.sql`, security headers, sitemap/robots সব দেওয়া আছে।

## ধাপ ১ — GitHub-এ কোড তুলুন

```bash
cd JuthiTube
git init
git add .
git commit -m "JuthiTube v1.0 ready for Vercel"
git branch -M main
git remote add origin https://github.com/APNAR-USERNAME/juthitube.git
git push -u origin main
```

> ⚠️ `.env` ফাইল কখনো GitHub-এ তুলবেন না (`.gitignore`-এ বাদ দেওয়া আছে)।

## ধাপ ২ — ফ্রি Database বানান (Neon — ৫ মিনিট)

1. https://neon.tech → Sign up (GitHub দিয়ে) → **New Project** → নাম `juthitube`
   → Region: **Singapore** → Create.
2. Dashboard থেকে **Connection string** কপি করুন (`.env` ফরম্যাটেরটা)।
3. বাম মেনু থেকে **SQL Editor** খুলুন → এই repo-র `vercel-schema.sql` ফাইলের
   পুরো内容 পেস্ট করে **Run** চাপুন → `users`, `sessions`, `downloads`
   টেবিল তৈরি হয়ে যাবে।

## ধাপ ৩ — Vercel-এ Deploy (১০ মিনিট)

1. https://vercel.com → Sign up (GitHub দিয়ে) → **Add New → Project** →
   `juthitube` repo **Import** করুন।
2. **Environment Variables** সেকশনে যোগ করুন:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | ধাপ ২-এর Neon connection string |
   | `YTDLP_COOKIES_TEXT` | (ঐচ্ছিক) YouTube/Facebook ব্লক হলে cookies — না দিলেও চলবে |

3. **Deploy** চাপুন → ২–৩ মিনিটে live লিংক পাবেন (`https://juthitube.vercel.app`)।

## ধাপ ৪ — যাচাই করুন

- `/api/health` → `{"ok":true}` আসতে হবে।
- হোম পেজে লিংক দিয়ে info + ছোট ডাউনলোড টেস্ট করুন।
- Vercel Dashboard → Settings → Domains থেকে নিজের domain (যেমন
  `juthitube.com`) যোগ করতে পারবেন।

## ⚠️ জরুরি নোট (আগে পড়ুন)

- **বড় ভিডিও:** Vercel free (Hobby) plan-এ একেক request সর্বোচ্চ ~৬০ সেকেন্ড
  চলে। ছোট/মাঝারি ভিডিও ঠিকমতো নামবে। লম্বা 1080p ভিডিওর জন্য **Pro plan**
  লাগবে, অথবা `PUBLISHING.md`-এর Docker/VPS পদ্ধতি ব্যবহার করুন।
- **Android App:** সাইট live হওয়ার পর `capacitor.config.ts`-এ `CAP_SERVER_URL`
  বদলে নিজের Vercel URL দিন → `npx cap sync android` → `./gradlew
  bundleRelease` → নতুন APK/AAB পাবেন।
- **Keystore হারাবেন না:** `android/juthitube-release.keystore` + password
  (`android/KEYSTORE_CREDS.txt`) ছাড়া Play Store আপডেট অসম্ভব।
