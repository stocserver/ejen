import Image from "next/image";
import { useEffect, useState } from "react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useT } from "@/i18n";

const STORAGE_KEY = "ejen-age-verified";

type GateState = "hidden" | "ask" | "denied";

/**
 * Legal-age confirmation overlay. Rendered only on the client after mount, so page content
 * stays in the server HTML for search engines and returning visitors never see a flash.
 */
export default function AgeGate() {
  const t = useT();
  const [state, setState] = useState<GateState>("hidden");

  useEffect(() => {
    let verified = false;
    try {
      verified = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      // Storage blocked (private mode): ask every visit.
    }
    if (!verified) setState("ask");
  }, []);

  useEffect(() => {
    if (state === "hidden") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [state]);

  if (state === "hidden") return null;

  const confirm = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Storage blocked: let them in for this page view.
    }
    setState("hidden");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-6 backdrop-blur-sm"
    >
      <div className="w-full max-w-md text-center text-cream">
        <Image
          src="/images/logo-wordmark.png"
          alt="EJEN"
          width={100}
          height={32}
          className="mx-auto brightness-0 invert"
          loading="eager"
        />
        <p id="age-gate-title" className="eyebrow mt-10">
          {t.ageGate.title}
        </p>
        {state === "ask" ? (
          <>
            <h2 className="font-display mt-4 text-3xl leading-tight sm:text-4xl">{t.ageGate.question}</h2>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button type="button" onClick={confirm} className="btn-primary px-8" autoFocus>
                {t.ageGate.yes}
              </button>
              <button type="button" onClick={() => setState("denied")} className="btn-outline-light px-8">
                {t.ageGate.no}
              </button>
            </div>
            <p className="mt-8 text-xs leading-relaxed text-cream/50">{t.ageGate.note}</p>
          </>
        ) : (
          <p role="alert" className="font-display mt-6 text-2xl leading-snug">
            {t.ageGate.denied}
          </p>
        )}
        <div className="mt-10 flex justify-center">
          <LanguageSwitcher tone="light" />
        </div>
      </div>
    </div>
  );
}
