"use client";

import { AlertCircle, LoaderCircle, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

export type PublicUser = { id: number; name: string; email: string };

type Props = {
  reason?: string | null;
  onClose: () => void;
  onAuthed: (user: PublicUser) => void;
};

export default function AuthModal({ reason, onClose, onAuthed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isLogin = mode === "login";

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isLogin ? { email, password } : { name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "কিছু একটা সমস্যা হয়েছে।");
      onAuthed(data.user as PublicUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : "কিছু একটা সমস্যা হয়েছে।");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      className="jt-dialog"
      ref={dialog}
      aria-labelledby="auth-heading"
      onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="jt-modal-content">
        <button className="jt-close" type="button" onClick={onClose} aria-label="বন্ধ করুন">
          <X size={21} />
        </button>
        <span aria-hidden="true" className="jt-brand-icon" />
        <h2 id="auth-heading">{isLogin ? "Login করুন" : "Account খুলুন"}</h2>
        <p>{reason || "লগইন করলে আনলিমিটেড ডাউনলোড করতে পারবেন।"}</p>
        <div className="jt-tabs">
          {(["login", "register"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              disabled={submitting}
              aria-pressed={mode === tab}
              onClick={() => { setMode(tab); setError(null); }}
            >
              {tab === "login" ? "Login" : "Sign up"}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="jt-auth-form">
          {!isLogin && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="আপনার নাম"
              aria-label="আপনার নাম"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            aria-label="Email"
            required
            autoComplete="email"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (কমপক্ষে ৬ অক্ষর)"
            aria-label="Password"
            required
            minLength={6}
            maxLength={200}
            autoComplete={isLogin ? "current-password" : "new-password"}
          />
          {error && (
            <div role="alert" className="jt-notice"><AlertCircle size={18} />{error}</div>
          )}
          <button type="submit" disabled={submitting} className="jt-cta">
            {submitting && <LoaderCircle className="jt-spin" size={20} />}
            {submitting ? "অপেক্ষা করুন…" : isLogin ? "Login" : "Account তৈরি করুন"}
          </button>
        </form>
      </div>
    </dialog>
  );
}
