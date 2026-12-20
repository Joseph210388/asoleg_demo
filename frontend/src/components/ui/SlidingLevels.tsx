"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SITE_EASE } from "@/lib/site-motion";

type SlidingLevelsProps = {
  /** Si se ve el segundo nivel. */
  nested: boolean;
  first: ReactNode;
  second: ReactNode;
  levelClassName?: string;
  /** La altura sigue a la del nivel visible; sin esto ambos comparten la del más alto. */
  fitHeight?: boolean;
};

/** Dos niveles de un menú que se relevan con una animación de empuje. */
export function SlidingLevels({ nested, first, second, levelClassName = "", fitHeight = false }: SlidingLevelsProps) {
  const reduced = useReducedMotion();
  const firstRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useLayoutEffect(() => {
    const level = (nested ? secondRef : firstRef).current;
    if (!fitHeight || !level || typeof ResizeObserver === "undefined") return;
    // El observador avisa también al empezar a observar, así que sirve de primera medición
    const observer = new ResizeObserver(() => setHeight(level.offsetHeight));
    observer.observe(level);
    return () => observer.disconnect();
  }, [nested, fitHeight]);

  const transition = reduced ? { duration: 0.01 } : { duration: 0.32, ease: SITE_EASE };
  const levelClass = `w-1/2 shrink-0 ${levelClassName}`.trim();
  const track = (
    <motion.div
      className={`flex w-[200%] ${fitHeight ? "items-start" : ""}`.trim()}
      initial={false}
      animate={{ x: nested ? "-50%" : "0%" }}
      transition={transition}
    >
      {/* inert: el nivel que no se ve no recibe foco */}
      <div ref={firstRef} className={levelClass} inert={nested}>
        {first}
      </div>
      <div ref={secondRef} className={levelClass} inert={!nested}>
        {second}
      </div>
    </motion.div>
  );

  if (!fitHeight) return track;
  return (
    <motion.div className="overflow-hidden" initial={false} animate={{ height }} transition={transition}>
      {track}
    </motion.div>
  );
}
