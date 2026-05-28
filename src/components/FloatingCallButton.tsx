import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { track } from "@/lib/track";

const PHONE = "+37379010026";
const PHONE_DISPLAY = "0790 10 026";

export function FloatingCallButton() {
  const [visible, setVisible] = useState(false);
  const [hideOnContact, setHideOnContact] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const contact = document.getElementById("contact");
    let observer: IntersectionObserver | undefined;
    if (contact && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => setHideOnContact(entry.isIntersecting), {
        threshold: 0.2,
      });
      observer.observe(contact);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  const shown = visible && !hideOnContact;

  return (
    <a
      href={`tel:${PHONE}`}
      aria-label={`Sună acum la ${PHONE_DISPLAY}`}
      onClick={() => track("cta_call_float", { phone: PHONE })}
      data-gtm-event="cta_call_float"
      className={`fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-4 text-sm font-medium uppercase tracking-widest text-[var(--accent-foreground)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] md:bottom-6 md:right-6 ${shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-foreground)]/40" />
        <Phone className="relative h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className="hidden sm:inline">Sună acum</span>
    </a>
  );
}
