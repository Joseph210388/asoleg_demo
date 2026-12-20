"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import {
  siteTransition,
  STAGGER_DELAY,
  STAGGER_ITEM_DURATION,
  staggerContainerVariants,
  staggerItemReducedVariants,
  staggerItemVariants,
  STAGGER_VIEWPORT,
} from "@/lib/site-motion";

type StaggerRevealProps = HTMLMotionProps<"div"> & {
  stagger?: number;
};

export function StaggerReveal({
  stagger = STAGGER_DELAY,
  children,
  ...props
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, STAGGER_VIEWPORT);
  const reduced = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{
        hidden: staggerContainerVariants.hidden,
        visible: {
          transition: {
            staggerChildren: reduced ? 0 : stagger,
            delayChildren: reduced ? 0 : 0.06,
          },
        },
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

type StaggerRevealItemProps = HTMLMotionProps<"div">;

export function StaggerRevealItem({ children, ...props }: StaggerRevealItemProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      variants={reduced ? staggerItemReducedVariants : staggerItemVariants}
      transition={siteTransition(STAGGER_ITEM_DURATION, Boolean(reduced))}
      {...props}
    >
      {children}
    </motion.div>
  );
}
