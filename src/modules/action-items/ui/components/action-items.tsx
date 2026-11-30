"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ListChecksIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface Props {
    meetingId: string;
}

// Gemini usually finishes in well under a minute; stop polling after this.
const GENERATING_TIMEOUT_MS = 90_000;

export const ActionItems = ({ meetingId }: Props) => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const [generatingSince, setGeneratingSince] = useState<number | null>(null);

    const queryOptions = trpc.actionItems.getMany.queryOptions({ meetingId });
    const { data: items, isPending } = useQuery({
        ...queryOptions,
        // While a (re)generation runs in the background, poll for the new list.
        refetchInterval: generatingSince ? 4_000 : false,
    });

    useEffect(() => {
        if (!generatingSince) return;
        const timeout = setTimeout(() => setGeneratingSince(null), GENERATING_TIMEOUT_MS);
        return () => clearTimeout(timeout);
    }, [generatingSince]);

    // Stop polling as soon as a newer list than the one we started with arrives.
    useEffect(() => {
        if (!generatingSince || !items?.length) return;
        if (items.some((item) => new Date(item.createdAt).getTime() > generatingSince)) {
            setGeneratingSince(null);
        }
    }, [items, generatingSince]);

    const generate = useMutation(
        trpc.actionItems.generate.mutationOptions({
            onSuccess: () => {
                setGeneratingSince(Date.now());
                toast.success("Generating action items, this can take up to a minute");
            },
            onError: (error) => toast.error(error.message),
        })
    );

    const toggle = useMutation(
        trpc.actionItems.toggle.mutationOptions({
            // Optimistic update: tick instantly, roll back if the server fails.
            onMutate: async ({ id, completed }) => {
                await queryClient.cancelQueries(queryOptions);
                const previous = queryClient.getQueryData(queryOptions.queryKey);
                queryClient.setQueryData(queryOptions.queryKey, (old) =>
                    old?.map((item) => (item.id === id ? { ...item, completed } : item))
                );
                return { previous };
            },
            onError: (error, _variables, context) => {
                queryClient.setQueryData(queryOptions.queryKey, context?.previous);
                toast.error(error.message);
            },
            onSettled: async () => {
                await queryClient.invalidateQueries(queryOptions);
                await queryClient.invalidateQueries(trpc.actionItems.getOpen.queryFilter());
                await queryClient.invalidateQueries(trpc.home.getOverview.queryFilter());
            },
        })
    );

    const isGenerating = generate.isPending || generatingSince !== null;
    const doneCount = items?.filter((item) => item.completed).length ?? 0;

    return (
        <div className="surface px-4 py-5 flex flex-col gap-y-4 w-full">
            <div className="flex items-center justify-between gap-x-2">
                <div className="flex flex-col gap-y-0.5">
                    <p className="text-sm font-medium">Action items</p>
                    {!!items?.length && (
                        <p className="text-xs text-muted-foreground">
                            {doneCount} of {items.length} done
                        </p>
                    )}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={isGenerating}
                    onClick={() => generate.mutate({ meetingId })}
                >
                    {isGenerating ? (
                        <Loader2Icon className="animate-spin" />
                    ) : (
                        <SparklesIcon />
                    )}
                    {items?.length ? "Regenerate" : "Generate"}
                </Button>
            </div>

            {isPending ? (
                <p className="text-sm text-muted-foreground">Loading action items...</p>
            ) : !items?.length ? (
                <div className="flex flex-col items-center gap-y-2 py-6 text-center">
                    <ListChecksIcon className="size-6 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground max-w-sm">
                        {isGenerating
                            ? "Looking for follow-up tasks in this meeting..."
                            : "No action items yet. Generate them from this meeting's transcript."}
                    </p>
                </div>
            ) : (
                <ul className="flex flex-col gap-y-2">
                    {items.map((item) => (
                        <li key={item.id}>
                            <label className="flex items-start gap-x-3 rounded-lg border p-3 cursor-pointer transition-colors hover:bg-muted/60">
                                <Checkbox
                                    className="mt-0.5"
                                    checked={item.completed}
                                    onCheckedChange={(checked) =>
                                        toggle.mutate({ id: item.id, completed: checked === true })
                                    }
                                />
                                <span
                                    className={cn(
                                        "text-sm",
                                        item.completed && "line-through text-muted-foreground"
                                    )}
                                >
                                    {item.text}
                                </span>
                            </label>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
