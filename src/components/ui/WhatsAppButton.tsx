"use client";
import { MessageCircle } from "lucide-react";
// Click-to-chat. Renders nothing until a WhatsApp number is configured (no dead buttons).
export default function WhatsAppButton({ number }: { number: string }) {
  const digits = number.replace(/\D/g, "");
  if (!digits) return null;
  const text = encodeURIComponent("Hi Kavreo, I'd like to know more about your services.");
  return (
    <a href={`https://wa.me/${digits}?text=${text}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with Kavreo on WhatsApp"
      onClick={() => navigator.sendBeacon?.("/api/track", JSON.stringify({ type: "whatsapp_click", path: window.location.pathname }))}
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform hover:scale-105">
      <MessageCircle aria-hidden className="h-7 w-7" />
    </a>
  );
}
