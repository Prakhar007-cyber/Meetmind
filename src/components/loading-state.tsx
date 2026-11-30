import { Loader2Icon } from "lucide-react";

import { FadeIn } from "@/components/motion/motion-primitives";

interface Props {
    title: string;
    description: string;
};

export const LoadingState = ({
    title,
    description
}: Props) => {
    return (
        <div className="flex flex-1 items-center justify-center px-4 py-10">
            <FadeIn className="surface flex flex-col items-center justify-center gap-y-5 p-10 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                    <Loader2Icon className="size-6 animate-spin text-primary" />
                </span>
                <div className="flex flex-col gap-y-1.5">
                    <h6 className="text-lg font-semibold">{title}</h6>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </div>
            </FadeIn>
        </div>
    )
}
