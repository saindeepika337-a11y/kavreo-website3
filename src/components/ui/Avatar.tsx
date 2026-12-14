import Image from "next/image";
/** Round avatar; falls back to initials on a brand gradient when no image is set. */
export default function Avatar({ name, src, size = 56 }: { name: string; src?: string | null; size?: number }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return src
    ? <Image src={src} alt={`Portrait of ${name}`} width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />
    : <span aria-hidden className="grid place-items-center rounded-full bg-gradient-to-br from-brand to-lime font-display font-bold text-navy" style={{ width: size, height: size }}>{initials}</span>;
}
