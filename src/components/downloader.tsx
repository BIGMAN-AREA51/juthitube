"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight, ArrowUpRight, CircleAlert, CircleCheck, Clipboard, CloudDownload,
  Gift, Infinity as Unlimited, Link2, LoaderCircle, LockKeyhole, Music,
  ShieldCheck, Smartphone, UserRound, Video, X,
} from "lucide-react";
import AuthModal, { type PublicUser } from "./auth-modal";
import DownloaderHero from "./downloader-hero";
import DownloadFormats, { type ActiveJob, type Format, type VideoInfo } from "./download-formats";

type Usage = {
  unlimited: boolean;
  used: number | null;
  limit: number | null;
  remaining: number | null;
};

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function filenameFromDisposition(header: string | null, fallback: string) {
  if (!header) return fallback;
  const star = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (star) {
    try {
      return decodeURIComponent(star[1]);
    } catch {
      // Use the plain filename if the encoded variant isn't valid.
    }
  }
  const plain = /filename="([^"]+)"/i.exec(header);
  return plain?.[1] ?? fallback;
}

export default function Downloader() {
  const [url, setUrl] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState("");
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [job, setJob] = useState<ActiveJob | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [authModal, setAuthModal] = useState<{ reason?: string } | null>(null);
  const pendingRef = useRef<Format | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  const refreshMe = useCallback((signal?: AbortSignal) => {
    return fetch("/api/auth/me", { cache: "no-store", signal })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (!data || signal?.aborted) return;
        setUser(data.user ?? null);
        setUsage(data.usage ?? null);
      })
      // A link can still be checked while the account service is unavailable.
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refreshMe(controller.signal);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      controller.abort();
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, [refreshMe]);

  useEffect(() => {
    if (!job) return;
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - job.startedAt) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [job]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
    await refreshMe();
  }

  async function handleInstall() {
    if (!installPrompt) {
      setShowInstallHelp((show) => !show);
      return;
    }
    try {
      setShowInstallHelp(false);
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch {
      setShowInstallHelp(true);
    } finally {
      setInstallPrompt(null);
    }
  }

  async function handleAuthed(authUser: PublicUser) {
    setUser(authUser);
    setAuthModal(null);
    const pending = pendingRef.current;
    pendingRef.current = null;
    await refreshMe();
    if (pending) void handleDownload(pending, true);
  }

  function updateUrl(next: string) {
    setUrl(next);
    setError(null);
    setSuccess(null);
    if (submittedUrl !== next.trim()) setInfo(null);
  }

  async function handlePaste() {
    inputRef.current?.focus();
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) updateUrl(text.trim());
      else setError("প্রথমে একটি ভিডিও লিংক কপি করুন।");
    } catch {
      setError("লিংকের ঘরে চাপ দিয়ে ধরে রাখুন অথবা Ctrl/⌘ + V দিয়ে পেস্ট করুন।");
    }
  }

  async function handleFetchInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) {
      inputRef.current?.focus();
      setError("একটি ভিডিও লিংক দিন।");
      return;
    }
    setLoadingInfo(true);
    setError(null);
    setSuccess(null);
    setInfo(null);
    try {
      const res = await fetch("/api/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: cleanUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "লিংক পড়া যায়নি।");
      setInfo(data as VideoInfo);
      setSubmittedUrl(cleanUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "কিছু একটা সমস্যা হয়েছে।");
    } finally {
      setLoadingInfo(false);
    }
  }

  async function handleDownload(format: Format, retry = false) {
    if (!info) return;
    const { type, quality } = format;
    if (!retry && !user && usage?.remaining === 0) {
      pendingRef.current = format;
      setAuthModal({ reason: `আপনার ${usage.limit}টি ফ্রি ডাউনলোড শেষ। আরও ডাউনলোড করতে লগইন করুন।` });
      return;
    }
    setError(null);
    setSuccess(null);
    setElapsed(0);
    setJob({ type, quality, startedAt: Date.now() });
    try {
      const params = new URLSearchParams({ url: submittedUrl, type, quality: String(quality) });
      const res = await fetch(`/api/download?${params.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        if (res.status === 403 && data?.code === "LOGIN_REQUIRED") {
          pendingRef.current = format;
          if (data.usage) setUsage(data.usage);
          setAuthModal({ reason: data.error ?? "আরও ডাউনলোড করতে লগইন করুন।" });
          return;
        }
        throw new Error(data?.error ?? `Download failed (${res.status})`);
      }
      const fallbackName = type === "audio" ? `audio-${quality}kbps.mp3` : `video-${quality}p.mp4`;
      const filename = filenameFromDisposition(res.headers.get("Content-Disposition"), fallbackName);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      setSuccess(`“${filename}” ডাউনলোড শুরু হয়েছে।`);
      void refreshMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ডাউনলোড ব্যর্থ হয়েছে।");
    } finally {
      setJob(null);
    }
  }

  const busy = !!job || loadingInfo;
  const noFreeLeft = !user && usage?.remaining === 0;
  const openLogin = () => setAuthModal({});

  return (
    <div className="jt-page">
      <header className="jt-topbar">
        <nav className="jt-nav" aria-label="JuthiTube">
          <Link href="/" className="jt-brand" onClick={() => { if (!busy) updateUrl(""); }}>
            <span className="jt-brand-icon" aria-hidden="true" />JuthiTube
          </Link>
          <div className="jt-account">
            {usage && (
              <span className="jt-usage">
                {usage.unlimited ? <><Unlimited size={21} /> Unlimited</> : (
                  <><CloudDownload size={20} /><span><span className="jt-wide">Free: </span>{usage.remaining}/{usage.limit} বাকি</span></>
                )}
              </span>
            )}
            {user ? (
              <>
                <span className="jt-name jt-wide" title={user.name}>{user.name}</span>
                <button type="button" className="jt-login" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <button type="button" className="jt-login" onClick={openLogin}>
                <UserRound size={18} /><span>Login<span className="jt-wide"> / Sign up</span></span>
              </button>
            )}
          </div>
        </nav>
      </header>

      <main className="jt-workspace">
        <DownloaderHero />
        <form className="jt-link-form" onSubmit={handleFetchInfo} noValidate>
          <div className="jt-link-field">
            <Link2 className="jt-link-icon" size={25} />
            <input
              ref={inputRef}
              type="url"
              name="url"
              inputMode="url"
              value={url}
              onChange={(event) => updateUrl(event.target.value)}
              placeholder="ভিডিও লিংক এখানে পেস্ট করুন…"
              aria-label="ভিডিও লিংক"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={busy}
              required
            />
            {url ? (
              <button className="jt-clear" type="button" disabled={busy} aria-label="লিংক মুছুন"
                onClick={() => { updateUrl(""); inputRef.current?.focus(); }}>
                <X size={20} />
              </button>
            ) : (
              <button type="button" className="jt-paste" onClick={handlePaste}>
                <Clipboard size={17} />Paste
              </button>
            )}
          </div>
          <button type="submit" className="jt-cta" disabled={busy}>
            {loadingInfo ? <>খোঁজা হচ্ছে… <LoaderCircle className="jt-spin" size={21} /></> :
              <>লিংক চেক করুন <ArrowRight size={22} /></>}
          </button>
        </form>

        {error && <div className="jt-notice" role="alert"><CircleAlert size={20} /><span>{error}</span></div>}
        {success && <div className="jt-notice jt-success" role="status"><CircleCheck size={20} /><span>{success}</span></div>}

        {!user && (
          <div className={`jt-guest${noFreeLeft ? " jt-limit" : ""}`}>
            {noFreeLeft ? <LockKeyhole size={17} /> : <Gift size={18} />}
            <p>
              {noFreeLeft ? "আপনার ফ্রি ডাউনলোড শেষ। " : usage?.limit ?
                `লগইন ছাড়া ${usage.limit.toLocaleString("bn-BD")}টি ফ্রি ডাউনলোড। ` : ""}
              আনলিমিটেড পেতে <button type="button" onClick={openLogin}>লগইন করুন</button>
            </p>
          </div>
        )}

        {info && <DownloadFormats info={info} job={job} elapsed={elapsed} onDownload={handleDownload} />}

        <div className="jt-features">
          <div className="jt-feature">
            <span className="jt-feature-icon"><Music size={25} /></span>
            <div><h2>MP3 Audio</h2><p>320 / 192 / 128 kbps</p></div>
          </div>
          <div className="jt-feature">
            <span className="jt-feature-icon"><Video size={25} /></span>
            <div><h2>MP4 Video</h2><p>1080p / 720p / 480p</p></div>
          </div>
          <button type="button" className="jt-feature jt-install" onClick={handleInstall}
            aria-expanded={showInstallHelp} aria-controls="installation-tips">
            <span className="jt-feature-icon"><Smartphone size={25} /></span>
            <span><strong>অ্যাপ ইনস্টল <ArrowUpRight size={16} /></strong><small>Android &amp; iOS</small></span>
          </button>
        </div>
        <div className="jt-install-help" id="installation-tips" hidden={!showInstallHelp}>
          <p><Link href="/get-app"><b>📥 নিরাপদ APK ডাউনলোড পেজ খুলুন (সরাসরি ডাউনলোড + ইনস্টল নিয়ম)</b></Link></p>
          <p><a href="/downloads/JuthiTube.apk" download><b>Android APK সরাসরি ডাউনলোড করুন</b></a></p>
          <p><b>Android:</b> Chrome মেনু থেকে Install app বা Add to Home screen বেছে নিন।</p>
          <p><b>iPhone:</b> Safari থেকে Share → Add to Home Screen চাপুন।</p>
          <button type="button" className="jt-close" onClick={() => setShowInstallHelp(false)} aria-label="বন্ধ করুন"><X size={19} /></button>
        </div>
      </main>

      <footer className="jt-footer">
        <p><ShieldCheck size={17} aria-hidden="true" />শুধু নিজের বা কপিরাইট-মুক্ত কনটেন্ট ডাউনলোড করুন। প্রতিটি প্ল্যাটফর্মের শর্তাবলি মেনে চলুন।</p>
        <p><Link href="/privacy">Privacy Policy</Link> · <Link href="/terms">Terms of Use</Link></p>
      </footer>

      {authModal && (
        <AuthModal
          reason={authModal.reason}
          onClose={() => { pendingRef.current = null; setAuthModal(null); }}
          onAuthed={handleAuthed}
        />
      )}
    </div>
  );
}
