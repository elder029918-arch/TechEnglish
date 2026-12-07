import { Sparkles } from "lucide-react";
import type { Topic } from "@/lib/focus";

/** Insignia del tema (en modo mixto) y de contenido creado con IA. */
export function TopicBadge({ topic, generated = false, show = true }: { topic?: Topic; generated?: boolean; show?: boolean }) {
  return (
    <>
      {show && (
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${topic === "general" ? "bg-warn-soft text-warn-ink" : "bg-brand-soft text-brand"}`}>
          {topic === "general" ? "General" : "TI"}
        </span>
      )}
      {generated && (
        <span className="flex items-center gap-0.5 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">
          <Sparkles className="size-3" aria-hidden="true" /> IA
        </span>
      )}
    </>
  );
}
