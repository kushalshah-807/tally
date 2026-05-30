"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function NavProgress() {
  const pathname = usePathname();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [opacity, setOpacity] = useState(1);
  const navigating = useRef(false);
  const t1 = useRef<ReturnType<typeof setTimeout>>();
  const t2 = useRef<ReturnType<typeof setTimeout>>();
  const t3 = useRef<ReturnType<typeof setTimeout>>();

  function begin() {
    clearTimeout(t1.current);
    clearTimeout(t2.current);
    clearTimeout(t3.current);
    navigating.current = true;
    setVisible(true);
    setOpacity(1);
    setWidth(18);
    t1.current = setTimeout(() => setWidth(55), 400);
    t2.current = setTimeout(() => setWidth(75), 1400);
  }

  function finish() {
    clearTimeout(t1.current);
    clearTimeout(t2.current);
    setWidth(100);
    t3.current = setTimeout(() => {
      setOpacity(0);
      t3.current = setTimeout(() => {
        setVisible(false);
        setWidth(0);
        setOpacity(1);
      }, 220);
    }, 160);
  }

  useEffect(() => {
    if (navigating.current) {
      navigating.current = false;
      finish();
    }
  }, [pathname]);

  useEffect(() => {
    function onLinkClick(e: MouseEvent) {
      const anchor = (e.target as Element).closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      if (
        !href ||
        href.startsWith("http") ||
        href.startsWith("//") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#") ||
        anchor.getAttribute("target") === "_blank" ||
        anchor.hasAttribute("download")
      )
        return;
      begin();
    }

    document.addEventListener("click", onLinkClick);
    return () => document.removeEventListener("click", onLinkClick);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[200] h-[2px]"
      style={{
        width: `${width}%`,
        opacity,
        background: "var(--accent)",
        boxShadow: "0 0 10px 1px color-mix(in srgb, var(--accent) 50%, transparent)",
        transition: `width ${width === 100 ? "0.18s" : "0.55s"} cubic-bezier(0.4, 0, 0.2, 1), opacity 0.22s ease`,
      }}
    />
  );
}
