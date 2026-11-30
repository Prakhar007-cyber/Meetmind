"use client";

// The app's animation vocabulary. Only these patterns are used everywhere:
//   1. FadeIn / Stagger + StaggerItem: fade-and-rise entrance (opacity + y)
//   2. Pressable: hover lift + tap press (y + scale)
//   3. NumberTicker (components/ui): count-up numbers
// Everything animates transform/opacity only. <MotionConfig reducedMotion="user">
// (see SmoothScroll) turns these into instant changes for reduced-motion users.

import { motion, type HTMLMotionProps, type Variants } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

export const fadeRise: Variants = {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

interface FadeInProps extends HTMLMotionProps<"div"> {
    delay?: number;
}

/** Fades and rises a block into view when it mounts. */
export const FadeIn = ({ delay = 0, ...props }: FadeInProps) => (
    <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE, delay }}
        {...props}
    />
);

interface StaggerProps extends HTMLMotionProps<"div"> {
    /** Seconds between children. */
    gap?: number;
    delay?: number;
}

/** Container that reveals its <StaggerItem> children one after another. */
export const Stagger = ({ gap = 0.06, delay = 0, ...props }: StaggerProps) => (
    <motion.div
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
        {...props}
    />
);

export const StaggerItem = (props: HTMLMotionProps<"div">) => (
    <motion.div variants={fadeRise} {...props} />
);

/** Same as StaggerItem but renders an <li>, for lists. */
export const StaggerListItem = (props: HTMLMotionProps<"li">) => (
    <motion.li variants={fadeRise} {...props} />
);

/** Hover lift + tap press micro-interaction for cards and tiles. */
export const Pressable = (props: HTMLMotionProps<"div">) => (
    <motion.div
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        {...props}
    />
);
