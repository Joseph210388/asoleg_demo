"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import {
  fadeInReducedVariants,
  fadeInVariants,
  REVEAL_DURATION,
  siteTransition,
} from "@/lib/site-motion";

type FadeInProps = HTMLMotionProps<"div"> & {
  as?: "div" | "section" | "article" | "header";
  delay?: number;
};

/** Entrada al montar (hero, cabeceras) — se activa tras hidratar el cliente. */
export function FadeIn({
  as = "div",
  delay = 0,
  children,
  ...props
}: FadeInProps) {
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion();
  const Component = motion[as];

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <Component
      initial="hidden"
      animate={ready ? "visible" : "hidden"}
      variants={reduced ? fadeInReducedVariants : fadeInVariants}
      transition={siteTransition(REVEAL_DURATION, Boolean(reduced), delay)}
      {...props}
    >
      {children}
    </Component>
  );
}
