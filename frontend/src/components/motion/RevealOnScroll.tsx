"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import {
  REVEAL_DURATION,
  revealReducedVariants,
  revealVariants,
  SCROLL_VIEWPORT,
  siteTransition,
} from "@/lib/site-motion";

type RevealOnScrollProps = HTMLMotionProps<"div"> & {
  as?: "div" | "section" | "article" | "header" | "footer";
  delay?: number;
};

/** Revela el bloque al entrar en pantalla mientras haces scroll. */
export function RevealOnScroll({
  as = "div",
  delay = 0,
  children,
  ...props
}: RevealOnScrollProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, SCROLL_VIEWPORT);
  const reduced = useReducedMotion();
  const Component = motion[as];

  return (
    <Component
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={reduced ? revealReducedVariants : revealVariants}
      transition={siteTransition(REVEAL_DURATION, Boolean(reduced), delay)}
      {...props}
    >
      {children}
    </Component>
  );
}
