import type { Transition, Variants } from "framer-motion";

/** Curva suave con desaceleración al final. */
export const SITE_EASE = [0.16, 1, 0.3, 1] as const;

export const SITE_EASE_OUT = [0.4, 0, 0.2, 1] as const;

export const PAGE_ENTER_DURATION = 0.6;
export const PAGE_EXIT_DURATION = 0.35;
export const REVEAL_DURATION = 0.75;
export const STAGGER_ITEM_DURATION = 0.65;
export const STAGGER_DELAY = 0.12;

export const siteTransition = (
  duration = REVEAL_DURATION,
  reduced = false,
  delay = 0,
): Transition =>
  reduced
    ? { duration: 0.3, delay: 0, ease: "easeOut" }
    : { duration, delay, ease: SITE_EASE };

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 24 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: PAGE_ENTER_DURATION, ease: SITE_EASE },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: PAGE_EXIT_DURATION, ease: SITE_EASE_OUT },
  },
};

export const pageReducedVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: "easeIn" } },
};

export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

export const revealReducedVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER_DELAY,
      delayChildren: 0.06,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

export const staggerItemReducedVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const fadeInVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

export const fadeInReducedVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

/** Márgenes en px (fiables en todos los navegadores). */
export const SCROLL_VIEWPORT = {
  once: true,
  amount: 0.15,
  margin: "0px 0px -80px 0px",
} as const;

export const STAGGER_VIEWPORT = {
  once: true,
  amount: 0.1,
  margin: "0px 0px -60px 0px",
} as const;
