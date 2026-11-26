"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
export function Share() {
  const [message, setMessage] = useState("");
  async function share() {
    try {
      const url = location.origin + location.pathname;
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Enlace copiado.");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        setMessage("Puedes copiar la dirección desde tu navegador.");
    }
  }
  return (
    <>
      <button className="secondary-action" onClick={share}>
        <Share2 size={16} />
        Compartir
      </button>
      <span role="status">{message}</span>
    </>
  );
}
