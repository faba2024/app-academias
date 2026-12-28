"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Confere a liberação a cada 10 segundos, só com a tela aberta. */
export function Conferir() {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) router.refresh(); }, 10000); return () => clearInterval(t); }, [router]);
  return <p role="status" className="suave">Esta tela abre o app sozinha quando a academia liberar.</p>;
}
