"use client";

import { MotionConfig } from "motion/react";
import { ReactLenis, useLenis } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Keeps GSAP ScrollTrigger in sync with Lenis. useLenis subscribes to the
 * Lenis "scroll" event as soon as the instance exists (it must be rendered
 * inside <ReactLenis>).
 */
const ScrollTriggerSync = () => {
    useLenis(() => ScrollTrigger.update());
    return null;
};

/**
 * App-wide smooth scrolling (Lenis) with GSAP ScrollTrigger kept in sync, and
 * Motion set to respect the OS "reduce motion" setting everywhere.
 */
export const SmoothScroll = ({ children }: { children: React.ReactNode }) => {
    return (
        <ReactLenis
            root
            options={{
                // Lenis runs its own requestAnimationFrame loop. (Driving it from
                // gsap.ticker needed the instance before it existed, which left the
                // wheel captured but the page never moving.)
                autoRaf: true,
                // Dialogs, drawers, dropdowns, command lists and scroll areas keep
                // their own native scrolling instead of scrolling the page.
                allowNestedScroll: true,
                // In-page links (#features...) scroll smoothly, stopping below the sticky header.
                anchors: { offset: -72 },
                // respectReducedMotion defaults to true: no smoothing for reduced-motion users.
            }}
        >
            <ScrollTriggerSync />
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </ReactLenis>
    );
};
