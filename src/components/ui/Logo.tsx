import Image from "next/image";
import Link from "next/link";
// Replace /public/logo/kavreo-logo.png with the official Kavreo logo.
export default function Logo({ className = "h-8 w-auto" }: { className?: string }) {
  return <Link href="/" aria-label="Kavreo home"><Image src="/logo/kavreo-logo.png
  " alt="Kavreo" width={160} height={36} priority className={className} /></Link>;
}
