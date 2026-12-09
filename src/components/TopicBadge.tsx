import { Sparkles } from "lucide-react";
import type { Topic } from "@/lib/focus";

/** Insignia del tema (en modo mixto) y de contenido creado con IA. */
export function TopicBadge({ topic, generated = false, show = true }: { topic?: Topic; generated?: boolean; show?: boolean }) {
  return (
    <>
      {show && (
        <span className={`tag ${topic === "general" ? "!border-warn !bg-warn-soft !text-warn-ink" : ""}`}>
          {topic === "general" ? "General" : "TI"}
        </span>
      )}
      {generated && (
        <span className="tag flex items-center gap-0.5">
          <Sparkles className="size-3" aria-hidden="true" /> IA
        </span>
      )}
    </>
  );
}
