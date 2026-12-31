"use client";

import { useEffect, useRef, useState } from "react";
import type { Portfolio } from "@/lib/content";
import { post } from "@/lib/post";

export default function Contact({ profile, preview }: Pick<Portfolio, "profile"> & { preview: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  function show() {
    dialog.current?.showModal();
  }

  useEffect(() => {
    function onHash() {
      if (location.hash === "#contact") show();
    }
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  async function send() {
    setSending(true);
    setStatus("");
    try {
      if (!challenge) {
        const response = await post("/api/contact/code", { email });
        setChallenge(response.challenge);
        return;
      }
      await post("/api/contact", { challenge, code, message });
      setSent(true);
      setMessage("");
    } catch (err) {
      setStatus((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div className="lead reveal">{profile.contactLead}</div>
        <h2 className="reveal"><button onClick={show}>Get in<br />touch</button></h2>
        <button className="magnetic" onClick={show}>Say hello <span>→</span></button>
        <div className="socials reveal">
          {profile.github && <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>}
          {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          <a href={`mailto:${profile.email}`}>Email</a>
        </div>
      </div>
      <dialog className="message-panel" ref={dialog} aria-labelledby="message-title" data-lenis-prevent
        onCancel={e => { if (sending) e.preventDefault(); }}
        onClose={() => {
          setChallenge("");
          setCode("");
          setSent(false);
          setStatus("");
          if (location.hash === "#contact") history.replaceState(history.state, "", location.pathname + location.search);
        }}>
        <button className="dismiss" disabled={sending} aria-label="Close message panel" onClick={() => dialog.current?.close()}>×</button>
        <h3 id="message-title">{sent ? "Message sent" : "Get in touch"}</h3>
        {sent ? <p role="status">Thanks! Your message is in {profile.name}’s inbox.</p> :
          <form onSubmit={e => { e.preventDefault(); void send(); }}>
            <p>Your message and verified email go directly to {profile.name}’s private inbox.</p>
            <label>Email
              <input type="email" autoComplete="email" placeholder="Gmail or Outlook.com" value={email}
                required maxLength={254} disabled={!!challenge || sending} onChange={e => setEmail(e.target.value)} />
            </label>
            <label>Your message
              <textarea required maxLength={3000} rows={5} value={message} disabled={sending}
                placeholder="What would you like to talk about?" onChange={e => setMessage(e.target.value)} />
            </label>
            {preview && <p>Sending is disabled in preview.</p>}
            {challenge && <>
              <label>Check your inbox for a code. It expires in 10 minutes.
                <input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
                  placeholder="Six-digit code" required value={code} onChange={e => setCode(e.target.value)} />
              </label>
              <button type="button" disabled={sending} onClick={() => {
                setChallenge(""); setCode(""); setStatus("");
              }}>Change email or request another code</button>
            </>}
            {status && <p role="alert">{status}</p>}
            <button className="magnetic" disabled={preview || sending || !email || !message.trim()}>{sending ? "Sending…" : challenge ? "Verify and send →" : "Email me a code →"}</button>
            <a href={`mailto:${profile.email}`}>Or use your email app</a>
          </form>}
      </dialog>
    </section>
  );
}
