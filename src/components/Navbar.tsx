import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "@tanstack/react-router";
import { Phone, Menu, X, ArrowUpRight, ChevronRight } from "lucide-react";
import { track } from "@/lib/track";

export const PHONE_E164 = "+37379010026";
export const PHONE_DISPLAY = "0790 10 026";

export interface NavItem {
  label: string;
  href: string;
}

// Exact menu order requested: Servicii, Despre, Media, Lucrări, Contact
export const NAV_LINKS: NavItem[] = [
  { label: "Servicii", href: "/servicii" },
  { label: "Despre", href: "/despre" },
  { label: "Media", href: "/media" },
  { label: "Lucrări", href: "/#lucrari" },
  { label: "Contact", href: "/#contact" },
];

interface NavbarProps {
  variant?: "hero" | "solid";
}

export function Navbar({ variant = "solid" }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const location = useLocation();
  const pathname = location.pathname;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Scroll detection for transparent/hero variant
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Rock-solid scroll lock when mobile menu is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (menuOpen) {
      const scrollY = window.scrollY;
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || "0") * -1);
      }
    }
  }, [menuOpen]);

  // Close menu on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isHeroVariant = variant === "hero";
  const isHeroTransparent = isHeroVariant && !scrolled;

  const isLinkActive = (href: string) => {
    if (href === "/servicii") {
      return pathname === "/servicii" || pathname.startsWith("/servicii/");
    }
    if (href === "/despre") {
      return pathname === "/despre";
    }
    if (href === "/media") {
      return pathname === "/media";
    }
    return false;
  };

  const handleNavClick = (link: NavItem) => {
    track("nav_click", { section: link.label, href: link.href });
    setMenuOpen(false);

    // If anchor on same page, smooth scroll
    if (link.href.startsWith("/#") && pathname === "/") {
      const targetId = link.href.replace("/#", "");
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
          isHeroTransparent
            ? "bg-gradient-to-b from-black/85 via-black/40 to-transparent py-4 text-[var(--hero-fg)]"
            : isHeroVariant
            ? "bg-[#0d0f12]/95 backdrop-blur-md py-3 text-[var(--hero-fg)] border-b border-white/10 shadow-lg"
            : "bg-background/95 backdrop-blur-md py-3 text-foreground border-b border-border shadow-sm"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => {
              track("logo_click");
              setMenuOpen(false);
            }}
            className="flex items-center gap-1.5 shrink-0 group focus:outline-none"
            aria-label="Individual Construct — Acasă"
          >
            <span className="font-display text-lg font-semibold tracking-tight sm:text-2xl transition-colors group-hover:opacity-90">
              Individual<span style={{ color: "var(--accent)" }}>·</span>Construct
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:gap-2 md:flex" aria-label="Navigație principală">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    if (link.href.startsWith("/#") && pathname === "/") {
                      e.preventDefault();
                      handleNavClick(link);
                    } else {
                      handleNavClick(link);
                    }
                  }}
                  className={`relative px-3.5 py-1.5 text-sm font-medium transition-all rounded-sm ${
                    active
                      ? "text-[var(--accent)] font-semibold"
                      : isHeroVariant
                      ? "text-[var(--hero-fg)]/85 hover:text-[var(--hero-fg)] hover:bg-white/5"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Direct Phone Call Button */}
            <a
              href={`tel:${PHONE_E164}`}
              onClick={() => track("cta_call_navbar", { phone: PHONE_E164 })}
              data-gtm-event="cta_call_navbar"
              aria-label={`Sună acum la ${PHONE_DISPLAY}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 shadow-sm active:scale-95 shrink-0"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden />
              <span>{PHONE_DISPLAY}</span>
            </a>

            {/* Secondary Quote CTA (Desktop) */}
            <a
              href="/#contact"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault();
                  const el = document.getElementById("contact");
                  el?.scrollIntoView({ behavior: "smooth" });
                }
                track("cta_form_open", { source: "navbar" });
              }}
              className={`hidden rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition active:scale-95 md:inline-flex ${
                isHeroVariant
                  ? "border border-white/20 text-[var(--hero-fg)] hover:bg-white/10"
                  : "border border-border text-foreground hover:bg-secondary"
              }`}
            >
              Solicită ofertă
            </a>

            {/* Mobile Hamburger Toggle Button */}
            <button
              type="button"
              aria-label={menuOpen ? "Închide meniul de navigare" : "Deschide meniul de navigare"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`inline-flex items-center justify-center rounded-lg p-2 transition active:scale-95 md:hidden ${
                isHeroVariant
                  ? "text-[var(--hero-fg)] hover:bg-white/10"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {menuOpen ? (
                <X className="h-6 w-6" strokeWidth={2.4} />
              ) : (
                <Menu className="h-6 w-6" strokeWidth={2.4} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Menu via React Portal to prevent any nesting / scroll transform glitches */}
      {mounted &&
        menuOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex flex-col bg-[#0b0d10] text-white md:hidden"
            style={{ height: "100dvh", width: "100vw", top: 0, left: 0 }}
          >
            {/* Top Bar of Mobile Menu */}
            <div className="flex h-16 items-center justify-between px-4 border-b border-white/10 sm:px-6 shrink-0 bg-[#0b0d10]">
              <Link
                to="/"
                onClick={() => {
                  track("logo_click");
                  setMenuOpen(false);
                }}
                className="flex items-center gap-1.5 focus:outline-none"
                aria-label="Individual Construct"
              >
                <span className="font-display text-lg font-semibold tracking-tight text-white">
                  Individual<span style={{ color: "var(--accent)" }}>·</span>Construct
                </span>
              </Link>

              <button
                type="button"
                aria-label="Închide meniul"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center rounded-lg p-2 text-white/90 hover:bg-white/10 active:scale-95"
              >
                <X className="h-6 w-6" strokeWidth={2.4} />
              </button>
            </div>

            {/* Scrollable Menu Items */}
            <div className="flex flex-1 flex-col justify-between overflow-y-auto px-5 py-6 overscroll-contain">
              <nav className="flex flex-col gap-2" aria-label="Meniu mobil">
                {/* Home link */}
                <Link
                  to="/"
                  onClick={() => {
                    track("nav_click", { section: "Acasă", href: "/" });
                    setMenuOpen(false);
                  }}
                  className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-lg font-display tracking-tight transition-all ${
                    pathname === "/"
                      ? "bg-white/10 text-[var(--accent)] font-semibold"
                      : "text-white/80 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>Acasă</span>
                  {pathname === "/" ? (
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                  ) : (
                    <ChevronRight className="h-4 w-4 opacity-40" />
                  )}
                </Link>

                {NAV_LINKS.map((link) => {
                  const active = isLinkActive(link.href);
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => {
                        if (link.href.startsWith("/#") && pathname === "/") {
                          e.preventDefault();
                          handleNavClick(link);
                        } else {
                          handleNavClick(link);
                        }
                      }}
                      className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-lg font-display tracking-tight transition-all ${
                        active
                          ? "bg-white/10 text-[var(--accent)] font-semibold"
                          : "text-white/80 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span>{link.label}</span>
                      {active ? (
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                      ) : (
                        <ChevronRight className="h-4 w-4 opacity-40" />
                      )}
                    </a>
                  );
                })}
              </nav>

              {/* Bottom Quick Contact & Actions */}
              <div className="mt-8 space-y-3.5 border-t border-white/10 pt-6 shrink-0">
                <a
                  href={`tel:${PHONE_E164}`}
                  onClick={() => track("cta_call_mobile_menu", { phone: PHONE_E164 })}
                  className="flex items-center justify-center gap-2.5 rounded-full bg-[var(--accent)] px-6 py-4 text-sm font-semibold uppercase tracking-wider text-[var(--accent-foreground)] shadow-lg transition active:scale-95"
                >
                  <Phone className="h-4 w-4" strokeWidth={2.4} />
                  <span>Sună: {PHONE_DISPLAY}</span>
                </a>

                <a
                  href="/#contact"
                  onClick={(e) => {
                    if (pathname === "/") {
                      e.preventDefault();
                      setMenuOpen(false);
                      const el = document.getElementById("contact");
                      el?.scrollIntoView({ behavior: "smooth" });
                    } else {
                      setMenuOpen(false);
                    }
                    track("cta_form_open", { source: "navbar_mobile" });
                  }}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-xs font-medium uppercase tracking-wider text-white transition hover:bg-white/10 active:scale-95"
                >
                  <span>Solicită ofertă online</span>
                </a>

                <div className="text-center text-xs text-white/50 pt-1">
                  Luni - Sâmbătă: 08:00 - 19:00 · Chișinău & rază 40km
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
