"use client";

import { useState } from "react";
import Link from "next/link";
import GoogleButton from "@/components/GoogleButton";
import { post } from "@/lib/post";

export default function Login({ client }: { client?: string }) {
  const [status, setStatus] = useState("");
  async function login(credential: string) {
    setStatus("Checking access…");
    try {
      await post("/api/login", { credential });
      location.reload();
    } catch (err) {
      setStatus((err as Error).message);
    }
  }
  return <main className="studio login dot-field">
    <section className="wrap">
      <div className="eyebrow">Owner sign-in</div>
      <h1><span className="mark">Portfolio</span><br />studio</h1>
      <p>Sign in with the owner’s Google account.</p>
      {client ? <GoogleButton client={client} onCredential={login} /> : <p>Owner sign-in hasn’t been configured yet.</p>}
      {status && <p role="status">{status}</p>}
      <Link className="proj-cta" href="/">← Back to portfolio</Link>
    </section>
  </main>;
}
