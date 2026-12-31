"use client";

import Script from "next/script";
import { useRef, useState } from "react";

declare global {
  interface Window {
    google?: { accounts: { id: {
      initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
      renderButton(el: HTMLElement, options: { theme: string; shape: string }): void;
    } } };
  }
}

export default function GoogleButton({ client, onCredential }: { client: string; onCredential: (token: string) => void }) {
  const target = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  if (!client || failed) return <p role="status">Google sign-in is unavailable.</p>;
  return <>
    <div ref={target} />
    <Script src="https://accounts.google.com/gsi/client" onError={() => setFailed(true)} onReady={() => {
      const id = window.google?.accounts.id;
      if (!id || !target.current) return setFailed(true);
      id.initialize({ client_id: client, callback: result => onCredential(result.credential) });
      id.renderButton(target.current, { theme: "outline", shape: "pill" });
    }} />
  </>;
}
