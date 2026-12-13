import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use — JuthiTube",
  description: "JuthiTube ব্যবহারের শর্তাবলি ও কপিরাইট নীতি।",
};

const box = "rounded-2xl border-2 border-white/80 bg-white/55 p-5 shadow-sm backdrop-blur sm:p-6";
const h = "text-lg font-extrabold text-[#b62707]";
const p = "mt-2 text-[15px] leading-8 text-[#9c210d]";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#ffc7df] via-[#ffd2e4] to-[#ffdfec] px-4 py-10 text-[#9c210d]">
      <div className="mx-auto w-full max-w-3xl">
        <Link href="/" className="text-sm font-bold text-[#b62707] underline underline-offset-4">
          ← JuthiTube হোম
        </Link>
        <h1 className="mt-4 font-display text-4xl font-bold text-[#e73406]">Terms of Use</h1>
        <p className="mt-2 text-sm font-medium">সর্বশেষ হালনাগাদ: জানুয়ারি ২০২৬</p>

        <div className="mt-6 space-y-4">
          <section className={box}>
            <h2 className={h}>সেবা সম্পর্কে</h2>
            <p className={p}>
              JuthiTube একটি ব্যক্তিগত ব্যবহারের জন্য তৈরি টুল, যা পাবলিক ভিডিও লিংক থেকে audio (MP3)
              ও video (MP4) ডাউনলোড করতে সাহায্য করে। লগইন ছাড়া ২টি ফ্রি ডাউনলোড পাওয়া যায়;
              লগইন করলে unlimited ডাউনলোড করা যায়।
            </p>
          </section>

          <section className={box}>
            <h2 className={h}>কপিরাইট ও দায়িত্ব</h2>
            <p className={p}>
              শুধুমাত্র আপনার নিজের তৈরি অথবা কপিরাইট-মুক্ত (যেমন Creative Commons) কনটেন্ট ডাউনলোড
              করুন। অন্যের কনটেন্ট ডাউনলোড ও ব্যবহারের সব দায়িত্ব ব্যবহারকারীর। প্রতিটি প্ল্যাটফর্মের
              (YouTube, Facebook, Instagram, TikTok) Terms of Service মেনে চলা আপনার দায়িত্ব।
            </p>
          </section>

          <section className={box}>
            <h2 className={h}>DMCA / কপিরাইট অভিযোগ</h2>
            <p className={p}>
              আপনি যদি কপিরাইট মালিক হন এবং মনে করেন আপনার কনটেন্ট অননুমোদিতভাবে ডাউনলোড করা হচ্ছে,
              তাহলে <strong>support@juthitube.com</strong> ঠিকানায় লিংকসহ জানান। যাচাই শেষে যথাযথ
              ব্যবস্থা নেওয়া হবে।
            </p>
          </section>

          <section className={box}>
            <h2 className={h}>সেবা পরিবর্তন ও সীমাবদ্ধতা</h2>
            <p className={p}>
              কিছু ভিডিও প্ল্যাটফর্মের পক্ষ থেকে ব্লক থাকতে পারে বা লগইন প্রয়োজন হতে পারে; এমন ক্ষেত্রে
              ডাউনলোড ব্যর্থ হতে পারে। সেবাটি “যেমন আছে” ভিত্তিতে দেওয়া হয়, কোনো ধরনের গ্যারান্টি
              ছাড়া। অতিরিক্ত অপব্যবহার (যেমন স্বয়ংক্রিয় স্ক্র্যাপিং) করলে account বন্ধ করা হতে পারে।
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
