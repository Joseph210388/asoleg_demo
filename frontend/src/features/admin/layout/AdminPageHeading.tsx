"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AdminTopToolbar } from "@/features/admin/layout/AdminTopToolbar";
import { SITE_EASE } from "@/lib/site-motion";

type AdminPageHeadingProps = {
  title: string;
  /** Icono Material Symbols a la izquierda del título (mismo criterio que el menú). */
  icon?: string;
  subtitle?: ReactNode;
  action?: ReactNode;
};

function findScrollParent(node: HTMLElement | null): HTMLElement | null {
  let current = node?.parentElement ?? null;
  while (current) {
    const { overflowY } = getComputedStyle(current);
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

/**
 * Cabecera flotante tipo Apple: acompaña al scroll, se compacta y no “rompe” el fondo.
 */
export function AdminPageHeading({
  title,
  icon,
  subtitle,
  action,
}: AdminPageHeadingProps) {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const scroller = findScrollParent(root);
    if (!scroller) return;

    const onScroll = () => {
      setCompact(scroller.scrollTop > 20);
    };
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, []);

  const motionTransition = reduceMotion
    ? { duration: 0.01 }
    : { duration: 0.32, ease: SITE_EASE };

  return (
    <div ref={rootRef} className="sticky top-3 z-40 mb-5 sm:top-4 sm:mb-7">
      <motion.header
        initial={false}
        animate={{
          borderRadius: compact ? 18 : 24,
          paddingTop: compact ? 8 : 14,
          paddingBottom: compact ? 8 : 14,
          paddingLeft: compact ? 12 : 16,
          paddingRight: compact ? 12 : 16,
          boxShadow: compact
            ? "0 8px 28px rgba(13, 28, 50, 0.12)"
            : "0 12px 36px rgba(13, 28, 50, 0.08)",
        }}
        transition={motionTransition}
        className="border border-white/70 bg-surface-container-lowest/80 backdrop-blur-xl ring-1 ring-outline-variant/40"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5">
          <motion.h1
            initial={false}
            animate={{
              fontSize: compact ? "1.25rem" : "clamp(1.5rem, 3vw, 2rem)",
            }}
            transition={motionTransition}
            className="flex min-w-0 shrink-0 items-center gap-2 font-display-lg leading-tight text-on-surface sm:gap-2.5"
          >
            {icon ? (
              <MaterialIcon
                name={icon}
                className={`shrink-0 text-primary-container ${
                  compact ? "text-[1.15rem]" : "text-[1.15em]"
                }`}
              />
            ) : null}
            <span className="min-w-0 truncate">{title}</span>
          </motion.h1>
          <AdminTopToolbar />
        </div>

        {subtitle || action ? (
          <motion.div
            initial={false}
            animate={{
              height: compact ? 0 : "auto",
              opacity: compact ? 0 : 1,
              marginTop: compact ? 0 : 12,
            }}
            transition={motionTransition}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              {subtitle ? (
                <div className="min-w-0 text-body-sm text-on-surface-variant sm:text-body-md">
                  {subtitle}
                </div>
              ) : (
                <span className="hidden sm:block" />
              )}
              {action}
            </div>
          </motion.div>
        ) : null}
      </motion.header>
    </div>
  );
}
