"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SITE_EASE } from "@/lib/site-motion";

export type AuthPanelMode = "login" | "register";

type AuthSlidePanelsProps = {
  mode: AuthPanelMode;
  loginPanel: React.ReactNode;
  registerPanel: React.ReactNode;
  className?: string;
};

/** Desliza horizontalmente entre login y registro en el mismo contenedor. */
export function AuthSlidePanels({
  mode,
  loginPanel,
  registerPanel,
  className = "",
}: AuthSlidePanelsProps) {
  const reduced = useReducedMotion();
  // Evita mismatch SSR/cliente (React #418) con prefers-reduced-motion
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const x = mode === "login" ? "0%" : "-50%";

  return (
    <div className={`overflow-x-hidden overflow-y-visible ${className}`}>
      <motion.div
        className="flex w-[200%]"
        initial={false}
        animate={{ x }}
        transition={
          !mounted || reduced
            ? { duration: 0 }
            : { duration: 0.42, ease: SITE_EASE }
        }
      >
        <div className="w-1/2 shrink-0">{loginPanel}</div>
        <div className="w-1/2 shrink-0">{registerPanel}</div>
      </motion.div>
    </div>
  );
}
