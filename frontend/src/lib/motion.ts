import type { Variants } from "framer-motion";

export const motionEase = [0.2, 0.8, 0.2, 1] as const;

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: motionEase } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.14, ease: motionEase } },
};

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, delay, ease: motionEase },
  }),
};

export const listVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.035, delayChildren: 0.02 },
  },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: motionEase } },
};
