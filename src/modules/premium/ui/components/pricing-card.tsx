import { CircleCheckIcon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BorderBeam } from "@/components/ui/border-beam";

const pricingCardVariants = cva("relative overflow-hidden rounded-xl p-5 py-6 w-full shadow-xs transition-shadow hover:shadow-md", {
    variants: {
        variant: {
            default: "bg-card text-card-foreground",
            highlighted: "bg-linear-to-br from-zinc-800 to-zinc-950 text-white",
        },
    },
    defaultVariants: {
        variant: "default",
    },
});

const pricingCardIconVariants = cva("size-5", {
    variants: {
        variant: {
            default: "fill-primary text-white",
            highlighted: "fill-white text-black",
        },
    },
    defaultVariants: {
        variant: "default",
    },
});

const pricingCardSecondaryTextVariants = cva("text-neutral-700", {
    variants: {
        variant: {
            default: "text-neutral-700",
            highlighted: "text-neutral-300",
        },
    },
});

const pricingCardBadgeVariants = cva("text-black text-xs font-normal p-1", {
    variants: {
        variant: {
            default: "bg-muted text-foreground",
            highlighted: "bg-white/15 text-white",
        },
    },
    defaultVariants: {
        variant: "default",
    },
});

interface Props extends VariantProps<typeof pricingCardVariants> {
    badge?: string | null;
    price: number;
    currency: string;
    features: string[];
    title: string;
    description?: string | null;
    priceSuffix: string;
    className?: string;
    buttonText: string;
    onClick: () => void;
}

export const PricingCard = ({
    variant,
    badge,
    price,
    currency,
    features,
    title,
    description,
    priceSuffix,
    className,
    buttonText,
    onClick,
}: Props) => {
    return (
        <div className={cn(pricingCardVariants({ variant }), className, "border")}>
            {variant === "highlighted" && (
                <BorderBeam size={120} duration={8} colorFrom="#e4e4e7" colorTo="#71717a" />
            )}
            <div className="flex items-end gap-x-4 justify-between">
                <div className="flex flex-col gap-y-2">
                    <div className="flex items-center gap-x-2">
                        <h6 className="font-medium text-xl">{title}</h6>
                        {badge ? (
                            <Badge className={cn(pricingCardBadgeVariants({ variant }))}>
                                {badge}
                            </Badge>
                        ) : null}
                    </div>
                    <p className={cn("text-xs", pricingCardSecondaryTextVariants({ variant }))}>
                        {description}
                    </p>
                </div>
                <div className="flex items-end shrink-0 gap-x-0.5">
                    <h4 className="text-3xl font-medium">
                        {Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: currency.toUpperCase(),
                            minimumFractionDigits: 0,
                        }).format(price)}
                    </h4>
                    <span className={cn(pricingCardSecondaryTextVariants({ variant }))}>
                        {priceSuffix}
                    </span>
                </div>
            </div>
            <div className="py-6">
                <Separator className="opacity-10 text-[#5D6B68]" />
            </div>
            <Button
                className="w-full"
                size="lg"
                variant={variant === "highlighted" ? "default" : "outline"}
                onClick={onClick}
            >
                {buttonText}
            </Button>
            <div className="flex flex-col gap-y-2 mt-6">
                <p className="font-medium uppercase">Features</p>
                <ul
                    className={cn(
                        "flex flex-col gap-y-2.5",
                        pricingCardSecondaryTextVariants({ variant })
                    )}
                >
                    {features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-x-2.5">
                            <CircleCheckIcon className={cn(pricingCardIconVariants({ variant }))} />
                            {feature}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
