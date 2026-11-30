"use client";

import { useEffect, useRef } from "react";
import { MotionConfig } from "motion/react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * App-wide smooth scrolling (Lenis) driven by GSAP's ticker, so Lenis and
 * ScrollTrigger always agree on the scroll position. Also sets Motion to
 * respect the OS "reduce motion" setting for every animation in the app.
 */
export const SmoothScroll = ({ children }: { children: React.ReactNode }) => {
    const lenisRef = useRef<LenisRef>(null);

    useEffect(() => {
        const lenis = lenisRef.current?.lenis;
        if (!lenis) return;

        // Lenis -> ScrollTrigger: recompute triggers on every smooth scroll frame.
        lenis.on("scroll", ScrollTrigger.update);

        // GSAP ticker -> Lenis: one shared animation loop.
        const update = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);

        return () => {
            lenis.off("scroll", ScrollTrigger.update);
            gsap.ticker.remove(update);
        };
    }, []);

    return (
        <ReactLenis
            root
            ref={lenisRef}
            options={{
                autoRaf: false, // driven by gsap.ticker above
                // Dialogs, drawers, dropdowns, command lists and scroll areas keep
                // their own native scrolling instead of scrolling the page.
                allowNestedScroll: true,
                // In-page links (#features...) scroll smoothly, stopping below the sticky header.
                anchors: { offset: -72 },
                // respectReducedMotion defaults to true: no smoothing for reduced-motion users.
            }}
        >
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </ReactLenis>
    );
};
