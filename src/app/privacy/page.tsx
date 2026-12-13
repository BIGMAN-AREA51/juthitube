import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — JuthiTube",
  description: "JuthiTube-এর Privacy Policy: কী তথ্য সংরক্ষণ করা হয় এবং কীভাবে ব্যবহৃত হয়।",
};

const box = "rounded-2xl border-2 border-white/80 bg-white/55 p-5 shadow-sm backdrop-blur sm:p-6";
const h = "text-lg font-extrabold text-[#b62707]";
const p = "mt-2 text-[15px] leading-8 text-[#9c210d]";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#ffc7df] via-[#ffd2e4] to-[#ffdfec] px-4 py-10 text-[#9c210d]">
      <div className="mx-auto w-full max-w-3xl">
        <Link href="/" className="text-sm font-bold text-[#b62707] underline underline-offset-4">
          ← JuthiTube হোম
        </Link>
        <h1 className="mt-4 font-display text-4xl font-bold text-[#e73406]">Privacy Policy</h1>
        <p className="mt-2 text-sm font-medium">সর্বশেষ হালনাগাদ: জানুয়ারি ২০২৬</p>

        <div className="mt-6 space-y-4">
          <section className={box}>
            <h2 className={h}>আমরা কোন তথ্য সংরক্ষণ করি</h2>
            <p className={p}>
              Account খুললে আপনার নাম, ইমেইল ঠিকানা ও password-এর hashed (scrypt) সংস্করণ সংরক্ষণ করা
              হয়; আসল password কখনোই সংরক্ষণ করা হয় না। লগইন ছাড়া ব্যবহারের জন্য একটি random
              <em> guest_id</em> cookie সেট হয়, যাতে ফ্রি ডাউনলোডের সীমা (২টি) ঠিকমতো হিসাব করা যায়।
              প্রতিটি সফল ডাউনলোডের রেকর্ড (প্ল্যাটফর্ম, ধরন, quality ও সময়) সীমা ও নিরাপত্তা ব্যবস্থাপনার
              জন্য রাখা হয়।
            </p>
          </section>

          <section className={box}>
            <h2 className={h}>কুকি (Cookies)</h2>
            <p className={p}>
              আমরা শুধু দুটি অপরিহার্য cookie ব্যবহার করি: সেশন cookie (লগইন ধরে রাখতে, ৩০ দিন) এবং
              guest_id cookie (ফ্রি ডাউনলোড হিসাবের জন্য, ১ বছর)। বিজ্ঞাপন বা third-party tracking cookie ব্যবহার করা হয় না।
            </p>
          </section>

          <section className={box}>
            <h2 className={h}>তথ্য শেয়ার করা</h2>
            <p className={p}>
              আপনার ব্যক্তিগত তথ্য বিক্রি বা বিজ্ঞাপনের জন্য শেয়ার করা হয় না। ভিডিও ডাউনলোডের
              অনুরোধগুলো সংশ্লিষ্ট প্ল্যাটফর্মে (YouTube, Facebook, Instagram, TikTok) পাঠানো হয় —
              এগুলো সেই প্ল্যাটফর্মের নিজস্ব সার্ভারে যায় এবং তাদের privacy policy দ্বারা পরিচালিত।
            </p>
          </section>

          <section className={box}>
            <h2 className={h}>আপনার অধিকার</h2>
            <p className={p}>
              আপনি যেকোনো সময় আপনার account ও সংশ্লিষ্ট তথ্য মুছে ফেলার অনুরোধ করতে পারেন। অনুরোধের
              জন্য support@juthitube.com ঠিকানায় ইমেইল করুন। ব্রাউজারের cookie মুছে দিলে নতুন guest
              হিসাব শুরু হবে।
            </p>
          </section>

          <section className={box}>
            <h2 className={h}>যোগাযোগ</h2>
            <p className={p}>
              Privacy সংক্রান্ত যেকোনো প্রশ্নে: <strong>support@juthitube.com</strong>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
