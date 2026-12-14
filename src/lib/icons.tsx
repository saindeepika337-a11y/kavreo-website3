import { Target, Share2, Code2, PenTool, Megaphone } from "lucide-react";
const map = { target: Target, share: Share2, code: Code2, pen: PenTool, megaphone: Megaphone } as const;
export function ServiceIcon({ name, className }: { name: string; className?: string }) { const I = map[name as keyof typeof map] ?? Target; return <I aria-hidden className={className} />; }
