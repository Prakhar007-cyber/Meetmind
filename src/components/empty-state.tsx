import Image from "next/image"

import { FadeIn } from "@/components/motion/motion-primitives";

interface Props {
    title: string;
    description: string;
    image?: string;
};

export const EmptyState = ({
    title,
    description,
    image = "/empty.svg"
}: Props) => {
    return (
        <FadeIn className="flex flex-col items-center justify-center gap-y-6 py-6">
            <Image
                src={image}
                alt="Empty"
                width={240}
                height={240}
                className="h-auto w-44 sm:w-60"
            />
            <div className="flex flex-col gap-y-2 max-w-md mx-auto text-center">
                <h6 className="text-lg font-semibold">{title}</h6>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
        </FadeIn>
    )
}
