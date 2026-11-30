import { FadeIn } from "@/components/motion/motion-primitives";

interface Props {
    children: React.ReactNode;
};

const layout = ({ children }: Props) => {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-muted/60 p-4 sm:p-6 md:p-10">
            {/* Static, blurred brand-color glows (no animation, cheap on mobile). */}
            <div aria-hidden className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-primary/15 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -right-32 -bottom-32 size-96 rounded-full bg-sidebar/15 blur-3xl" />
            <FadeIn className="relative w-full max-w-sm md:max-w-3xl">
                {children}
            </FadeIn>
        </div>
    )
}

export default layout
