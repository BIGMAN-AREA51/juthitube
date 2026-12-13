import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

// APK-এর hash/size ফাইল থেকে live হিসাব হয় — APK বদলালে পেজ rebuild লাগে না।
async function getApkMeta() {
  try {
    const file = path.join(process.cwd(), "public", "downloads", "JuthiTube.apk");
    const [info, buf] = await Promise.all([stat(file), readFile(file)]);
    return {
      sha: createHash("sha256").update(buf).digest("hex"),
      size: `≈ ${(info.size / 1048576).toFixed(1)} MB`,
    };
  } catch {
    return { sha: "যাচাই করা যায়নি", size: "≈ 3.2 MB" };
  }
}
import {
  ArrowLeft,
  BadgeCheck,
  Download,
  FileCheck2,
  Fingerprint,
  HardDriveDownload,
  ListChecks,
  PackageCheck,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

export const metadata: Metadata = {
  title: "JuthiTube App ডাউনলোড — নিরাপদ Android APK",
  description:
    "JuthiTube অফিসিয়াল Android অ্যাপ ডাউনলোড করুন। Verified signature, ভাইরাস-মুক্ত, সরাসরি নিরাপদ লিংক।",
};

const APK_URL = "/downloads/JuthiTube.apk";

const card =
  "rounded-2xl border-2 border-white/80 bg-white/60 p-5 shadow-sm backdrop-blur sm:p-6";
const h2 = "flex items-center gap-2 text-lg font-extrabold text-[#b62707]";
const body = "mt-2 text-[15px] leading-8 text-[#9c210d]";

const steps = [
  {
    title: "১. APK ডাউনলোড করুন",
    text: "নিচের লাল বাটনে চাপ দিন। ফাইলটি এই অফিসিয়াল ওয়েবসাইট থেকেই আসবে — অন্য কোনো সাইট থেকে নামাবেন না।",
  },
  {
    title: "২. Unknown sources অনুমতি দিন",
    text: "ফাইল খুললে ফোন একবার জিজ্ঞেস করবে — “এই উৎস থেকে ইনস্টলের অনুমতি দিন”। শুধু এই একবার Allow করুন। এটা Play Store-এর বাইরের সব APK-এর জন্যই স্বাভাবিক নিয়ম।",
  },
  {
    title: "৩. Install চাপুন",
    text: "Install শেষ হলে হোম স্ক্রিনে JuthiTube আইকন আসবে। খুলেই YouTube, Facebook, Instagram ও TikTok ডাউনলোড শুরু করুন।",
  },
];

const faqs = [
  {
    q: "এই APK কি নিরাপদ?",
    a: "হ্যাঁ। ফাইলটি আমাদের নিজস্ব release key দিয়ে সাইন করা (SHA-256 নিচে দেওয়া আছে)। এতে কোনো বিজ্ঞাপন SDK, ট্র্যাকার বা অতিরিক্ত permission নেই — শুধু ইন্টারনেট ব্যবহার করে।",
  },
  {
    q: "Play Store-এ নেই কেন?",
    a: "Play Store রিভিউ চলছে। রিভিউ শেষ হলে Play Store লিংকও এখানে যোগ হবে। ততদিন এই অফিসিয়াল পেজই নিরাপদ উৎস।",
  },
  {
    q: "আপডেট কীভাবে পাব?",
    a: "নতুন ভার্সন এলে এই পেজেই নতুন APK আসবে। অ্যাপের ভেতরেও নোটিশ দেখানো হবে।",
  },
  {
    q: "iPhone-এ কীভাবে ব্যবহার করব?",
    a: "iPhone-এ Safari দিয়ে মূল সাইট খুলে Share → Add to Home Screen চাপুন — একই ফিচার অ্যাপের মতো চলবে।",
  },
];

export default async function GetAppPage() {
  const apk = await getApkMeta();
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#ffc7df] via-[#ffd2e4] to-[#ffdfec] px-4 py-8 text-[#9c210d] sm:py-12">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#b62707] underline underline-offset-4"
        >
          <ArrowLeft size={16} /> JuthiTube হোম
        </Link>

        {/* Hero */}
        <section className="mt-4 rounded-3xl border-2 border-white/80 bg-white/55 p-6 text-center shadow-md backdrop-blur sm:p-10">
          <span
            aria-hidden="true"
            className="mx-auto block h-24 w-24 rounded-[1.75rem] bg-cover shadow-lg"
            style={{ backgroundImage: "url(/icons/icon-512.png)" }}
          />
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
            <BadgeCheck size={15} /> অফিসিয়াল ও নিরাপদ
          </p>
          <h1 className="font-display mt-3 text-4xl font-bold text-[#e73406] sm:text-5xl">
            JuthiTube App
          </h1>
          <p className="mt-2 text-[15px] font-semibold text-[#a53918]">
            Android APK · ভার্সন 1.0.0 · {apk.size} · ফ্রি
          </p>
          <a
            href={APK_URL}
            download="JuthiTube.apk"
            className="jt-cta mx-auto mt-6 inline-flex min-h-[60px] items-center gap-2 rounded-full px-10 text-lg font-bold text-[#ffef9c]"
          >
            <Download size={22} /> APK ডাউনলোড করুন
          </a>
          <p className="mt-3 text-xs font-semibold text-[#a53918]">
            সরাসরি এই ওয়েবসাইট থেকে — কোনো থার্ড-পার্টি সাইট নয়
          </p>
        </section>

        {/* Safety */}
        <section className={`${card} mt-5`}>
          <h2 className={h2}>
            <ShieldCheck size={20} /> নিরাপত্তা যাচাই
          </h2>
          <ul className="mt-3 space-y-3 text-[15px] leading-7">
            <li className="flex gap-2">
              <FileCheck2 size={18} className="mt-1.5 shrink-0 text-[#e73406]" />
              <span>
                <strong>সাইনেচার verified:</strong> APK Signature Scheme v2 দিয়ে সাইন করা। ফোনে
                ইনস্টলের সময় Android নিজেই সাইন যাচাই করে।
              </span>
            </li>
            <li className="flex gap-2">
              <Fingerprint size={18} className="mt-1.5 shrink-0 text-[#e73406]" />
              <span className="break-all">
                <strong>SHA-256:</strong>{" "}
                <code className="rounded bg-white/80 px-1.5 py-0.5 text-[12.5px] font-bold">
                  {apk.sha}
                </code>
              </span>
            </li>
            <li className="flex gap-2">
              <PackageCheck size={18} className="mt-1.5 shrink-0 text-[#e73406]" />
              <span>
                <strong>Package:</strong> <code>com.juthitube.app</code> · <strong>Min
                Android:</strong> 7.0 · <strong>Permission:</strong> শুধু Internet — ক্যামেরা,
                মাইক বা লোকেশন চায় না।
              </span>
            </li>
          </ul>
        </section>

        {/* Install steps */}
        <section className={`${card} mt-5`}>
          <h2 className={h2}>
            <ListChecks size={20} /> ইনস্টল করার নিয়ম (২ মিনিট)
          </h2>
          <div className="mt-3 space-y-3">
            {steps.map((s) => (
              <div key={s.title} className="rounded-xl bg-white/70 p-4">
                <p className="font-extrabold text-[#b62707]">{s.title}</p>
                <p className="mt-1 text-[14.5px] leading-7">{s.text}</p>
              </div>
            ))}
          </div>
          <a
            href={APK_URL}
            download="JuthiTube.apk"
            className="jt-cta mt-5 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full text-base font-bold text-[#ffef9c]"
          >
            <HardDriveDownload size={20} /> আবার ডাউনলোড বাটন
          </a>
        </section>

        {/* FAQ */}
        <section className={`${card} mt-5`}>
          <h2 className={h2}>
            <Smartphone size={20} /> সাধারণ প্রশ্ন
          </h2>
          <div className="mt-3 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="rounded-xl bg-white/70 p-4">
                <summary className="cursor-pointer font-extrabold text-[#b62707]">
                  {f.q}
                </summary>
                <p className="mt-1.5 text-[14.5px] leading-7">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="mt-6 pb-4 text-center text-xs leading-7 text-[#9e331a]">
          <p>
            <Link href="/privacy" className="font-bold underline underline-offset-4">
              Privacy Policy
            </Link>{" "}
            ·{" "}
            <Link href="/terms" className="font-bold underline underline-offset-4">
              Terms of Use
            </Link>{" "}
            ·{" "}
            <Link href="/" className="font-bold underline underline-offset-4">
              JuthiTube হোম
            </Link>
          </p>
          <p className="mt-1">support@juthitube.com</p>
        </footer>
      </div>
    </main>
  );
}
