import type { Transition, Variants } from "framer-motion";

export const BUSQUEDA_EASE = [0.22, 1, 0.36, 1] as const;

export const busquedaTransition = (duration = 0.48, reduced = false): Transition =>
  reduced
    ? { duration: 0.01 }
    : { duration, ease: BUSQUEDA_EASE };

export const viewShellVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.32, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.28, ease: BUSQUEDA_EASE },
  },
};

export const listHeaderVariants: Variants = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    y: -28,
    scale: 0.97,
    filter: "blur(6px)",
    transition: { duration: 0.34, ease: BUSQUEDA_EASE },
  },
};

export const listAsideVariants: Variants = {
  initial: { opacity: 0, x: -24 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.44, delay: 0.06, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    x: -20,
    scale: 0.98,
    transition: { duration: 0.3, ease: BUSQUEDA_EASE },
  },
};

export const listResultsVariants: Variants = {
  initial: { opacity: 0, y: 22 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.44, delay: 0.1, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.98,
    filter: "blur(4px)",
    transition: { duration: 0.32, ease: BUSQUEDA_EASE },
  },
};

export const listCardVariants: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.38,
      delay: 0.12 + index * 0.05,
      ease: BUSQUEDA_EASE,
    },
  }),
  exit: (index: number) => ({
    opacity: 0,
    y: -18,
    scale: 0.94,
    filter: "blur(3px)",
    transition: {
      duration: 0.26,
      delay: index * 0.04,
      ease: BUSQUEDA_EASE,
    },
  }),
};

export const miniMapVariants: Variants = {
  initial: { opacity: 0, scale: 0.94 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, delay: 0.14, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    scale: 1.12,
    filter: "blur(8px)",
    transition: { duration: 0.45, ease: BUSQUEDA_EASE },
  },
};

export const mapCanvasVariants: Variants = {
  initial: { opacity: 0, scale: 1.06 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.58, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.94,
    filter: "blur(6px)",
    transition: { duration: 0.4, ease: BUSQUEDA_EASE },
  },
};

export const mapPanelVariants: Variants = {
  initial: { opacity: 0, x: -36, y: 12 },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: { duration: 0.48, delay: 0.12, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    x: -28,
    y: 8,
    scale: 0.97,
    transition: { duration: 0.32, ease: BUSQUEDA_EASE },
  },
};

export const mapResultsVariants: Variants = {
  initial: { opacity: 0, y: 24, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.46, delay: 0.2, ease: BUSQUEDA_EASE },
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.96,
    transition: { duration: 0.28, ease: BUSQUEDA_EASE },
  },
};

export const mapCompactCardVariants: Variants = {
  initial: { opacity: 0, x: -12 },
  animate: (index: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.32,
      delay: 0.24 + index * 0.04,
      ease: BUSQUEDA_EASE,
    },
  }),
  exit: (index: number) => ({
    opacity: 0,
    x: -16,
    transition: {
      duration: 0.22,
      delay: index * 0.03,
      ease: BUSQUEDA_EASE,
    },
  }),
};

export const fadeOnlyVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.35 } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};
