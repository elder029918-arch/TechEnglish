import {
  BookOpen, BriefcaseBusiness, CalendarCheck, ClipboardCheck, Headphones, Layers, Mic, PenLine, Phone, Repeat2, Zap,
  type LucideProps,
} from "lucide-react";
import type { ModuleIcon as Name } from "@/lib/modules";

const MAP = {
  plan: CalendarCheck, phone: Phone, cards: Layers, headphones: Headphones, pen: PenLine,
  book: BookOpen, mic: Mic, briefcase: BriefcaseBusiness, exam: ClipboardCheck, zap: Zap, repeat: Repeat2,
} as const;

export function ModuleIcon({ name, ...props }: { name: Name } & LucideProps) {
  const Icon = MAP[name];
  return <Icon aria-hidden="true" {...props} />;
}
