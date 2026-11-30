"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";
import { authClient } from "@/lib/auth-client";
import { ErrorState } from "@/components/error-state";
import { CardsSkeleton } from "@/components/page-skeletons";
import { FadeIn, Pressable, Stagger, StaggerItem } from "@/components/motion/motion-primitives";

import { PricingCard } from "../components/pricing-card";

export const UpgradeView = () => {
    const trpc = useTRPC();

    const { data: products } = useSuspenseQuery(
        trpc.premium.getProducts.queryOptions()
    );

    const { data: currentSubscription } = useSuspenseQuery(
        trpc.premium.getCurrentSubscription.queryOptions()
    );

    return (
        <div className="page gap-y-10">
            <div className="mt-4 flex-1 flex flex-col gap-y-10 items-center">
                <FadeIn className="flex flex-col items-center gap-y-2 text-center">
                    <h1 className="font-semibold tracking-tight text-2xl md:text-3xl">
                        You are on the{" "}
                        <span className="text-primary">
                            {currentSubscription?.name ?? "Free"}
                        </span>{" "}
                        plan
                    </h1>
                    <p className="text-sm text-muted-foreground">Upgrade for unlimited agents and meetings.</p>
                </FadeIn>
                <Stagger className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" delay={0.1}>
                    {products.map((product) => {
                        const isCurrentProduct = currentSubscription?.id === product.id;
                        const isPremium = !!currentSubscription;

                        let buttonText = "Upgrade";
                        let onClick = () => authClient.checkout({ products: [product.id] });

                        if (isCurrentProduct) {
                            buttonText = "Manage";
                            onClick = () => authClient.customer.portal();
                        } else if (isPremium) {
                            buttonText = "Change Plan";
                            onClick = () => authClient.customer.portal();
                        }

                        const price = product.prices[0];

                        return (
                            <StaggerItem key={product.id}>
                            <Pressable className="h-full">
                            <PricingCard
                                key={product.id}
                                buttonText={buttonText}
                                onClick={onClick}
                                variant={
                                    product.metadata.variant === "highlighted"
                                        ? "highlighted"
                                        : "default"
                                }
                                title={product.name}
                                price={
                                    price?.amount_type === "fixed"
                                        ? price.price_amount / 100
                                        : 0
                                }
                                currency={
                                    price?.amount_type === "fixed"
                                        ? price.price_currency
                                        : "usd"
                                }
                                description={product.description}
                                priceSuffix={`/${product.recurring_interval ?? "month"}`}
                                features={product.benefits.map(
                                    (benefit) => benefit.description
                                )}
                                badge={(product.metadata.badge as string | undefined) ?? null}
                                className="h-full"
                            />
                            </Pressable>
                            </StaggerItem>
                        );
                    })}
                </Stagger>
            </div>
        </div>
    );
};

export const UpgradeViewLoading = () => {
    return <CardsSkeleton />;
};

export const UpgradeViewError = () => {
    return <ErrorState title="Error" description="Please try again later" />;
};
