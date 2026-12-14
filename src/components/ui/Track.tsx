"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export default function Track() {
  const path = usePathname();
  useEffect(() => { navigator.sendBeacon?.("/api/track", JSON.stringify({ type: "page_view", path })); }, [path]);
  return null;
}
