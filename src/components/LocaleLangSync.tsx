"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Keeps <html lang> truthful: ?lang=hi pages are Hindi, everything
 * else defaults to English. Guest/invite pages set lang from the
 * wedding's own language in their client components. Sprint 3's
 * i18n foundation will replace this with locale routing.
 */
export function LocaleLangSync() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lang = searchParams.get("lang");

  useEffect(() => {
    if (pathname.startsWith("/w/") || pathname.startsWith("/invite/")) return;
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
  }, [pathname, lang]);

  return null;
}
