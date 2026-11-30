"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Props extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

/**
 * Scroll-driven version of the app's fade-and-rise pattern: every descendant
 * marked with `data-reveal` fades up as it scrolls into view (GSAP ScrollTrigger,
 * kept in sync with Lenis by <SmoothScroll>). Skipped for reduced-motion users.
 */
export const ScrollReveal = ({ children, ...props }: Props) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = ref.current;
        if (!root) return;

        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
            const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
            gsap.set(targets, { opacity: 0, y: 24 });
            ScrollTrigger.batch(targets, {
                start: "top 92%",
                once: true,
                onEnter: (batch) =>
                    gsap.to(batch, {
                        opacity: 1,
                        y: 0,
                        duration: 0.6,
                        ease: "power3.out",
                        stagger: 0.08,
                        overwrite: true,
                    }),
            });
        });

        return () => media.revert();
    }, []);

    return (
        <div ref={ref} {...props}>
            {children}
        </div>
    );
};
