"use client";

import Link from "next/link";
import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
    ArrowRightIcon,
    BotIcon,
    CalendarClockIcon,
    ClockFadingIcon,
    ListChecksIcon,
    PlusIcon,
    StarIcon,
    VideoIcon,
} from "lucide-react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";
import { cn, formatDuration } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberTicker } from "@/components/ui/number-ticker";
import { ErrorState } from "@/components/error-state";
import { HomeSkeleton } from "@/components/page-skeletons";
import { GeneratedAvatar } from "@/components/generated-avata";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { FadeIn, Pressable, Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { NewAgentDialog } from "@/modules/agents/ui/components/new-agent-dialog";
import { NewMeetingDialog } from "@/modules/meetings/ui/components/new-meeting-dialog";
import { statusColorMap, statusIconMap } from "@/modules/meetings/ui/components/columns";

interface Props {
    userName: string;
}

const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
};

export const HomeView = ({ userName }: Props) => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();
    const [newMeetingOpen, setNewMeetingOpen] = useState(false);
    const [newAgentOpen, setNewAgentOpen] = useState(false);

    // staleTime 0: counts change on other pages (new meeting, ticked item...), so
    // always refresh when Home is opened instead of showing a cached snapshot.
    const { data } = useSuspenseQuery({ ...trpc.home.getOverview.queryOptions(), staleTime: 0 });
    const { data: openItems } = useSuspenseQuery({
        ...trpc.actionItems.getOpen.queryOptions({ limit: 5 }),
        staleTime: 0,
    });

    const completeItem = useMutation(
        trpc.actionItems.toggle.mutationOptions({
            onSuccess: async () => {
                await queryClient.invalidateQueries(trpc.actionItems.getOpen.queryFilter());
                await queryClient.invalidateQueries(trpc.home.getOverview.queryFilter());
                await queryClient.invalidateQueries(trpc.actionItems.getMany.queryFilter());
            },
            onError: (error) => toast.error(error.message),
        })
    );

    const isNewUser = data.agentCount === 0 && data.meetingCount === 0;

    const stats = [
        {
            label: "Meetings",
            value: data.meetingCount,
            suffix: "",
            hint: `${data.completedCount} completed · ${data.upcomingCount} upcoming`,
            icon: VideoIcon,
            href: "/meetings",
        },
        {
            label: "Agents",
            value: data.agentCount,
            suffix: "",
            hint: "AI agents you created",
            icon: BotIcon,
            href: "/agents",
        },
        {
            label: "Time in meetings",
            value: Math.round(data.totalMeetingSeconds / 60),
            suffix: " min",
            hint: data.totalMeetingSeconds > 0
                ? `${formatDuration(data.totalMeetingSeconds)} across finished meetings`
                : "Across all finished meetings",
            icon: ClockFadingIcon,
            href: "/meetings?status=completed",
        },
        {
            label: "Open action items",
            value: data.openActionItems,
            suffix: "",
            hint: `${data.totalActionItems - data.openActionItems} of ${data.totalActionItems} done`,
            icon: ListChecksIcon,
            href: "/meetings?status=completed",
        },
    ];

    return (
        <>
            <NewMeetingDialog open={newMeetingOpen} onOpenChange={setNewMeetingOpen} />
            <NewAgentDialog open={newAgentOpen} onOpenChange={setNewAgentOpen} />

            <div className="page">
                <FadeIn className="flex flex-col gap-y-4 md:flex-row md:items-end md:justify-between">
                    <div className="flex flex-col gap-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                            {greeting()}, {userName.split(" ")[0]}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {isNewUser
                                ? "Let's set up your first AI meeting."
                                : "Here's what's happening with your meetings."}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button className="transition-transform active:scale-95" onClick={() => setNewMeetingOpen(true)}>
                            <PlusIcon />
                            New Meeting
                        </Button>
                        <Button variant="outline" className="transition-transform active:scale-95" onClick={() => setNewAgentOpen(true)}>
                            <BotIcon />
                            New Agent
                        </Button>
                    </div>
                </FadeIn>

                {isNewUser ? (
                    <FadeIn delay={0.1} className="surface p-6 flex flex-col gap-y-4">
                        <div className="flex flex-col gap-y-1">
                            <p className="text-lg font-semibold">Get started in 3 steps</p>
                            <p className="text-sm text-muted-foreground">Your stats, recent meetings and action items will appear here.</p>
                        </div>
                        <Stagger className="flex flex-col gap-y-3" delay={0.15}>
                            {[
                                { title: "Create an agent", text: "Give it a name and instructions, like a tutor or an interviewer.", action: () => setNewAgentOpen(true), cta: "New Agent" },
                                { title: "Schedule a meeting", text: "Pick the agent that should join the call.", action: () => setNewMeetingOpen(true), cta: "New Meeting" },
                                { title: "Start the call", text: "Talk with your agent. Summary, transcript and action items appear afterwards.", href: "/meetings", cta: "My Meetings" },
                            ].map((step, index) => (
                                <StaggerItem key={step.title} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-start gap-x-3">
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
                                            {index + 1}
                                        </span>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{step.title}</span>
                                            <span className="text-sm text-muted-foreground">{step.text}</span>
                                        </div>
                                    </div>
                                    {step.href ? (
                                        <Button variant="outline" asChild>
                                            <Link href={step.href}>{step.cta}</Link>
                                        </Button>
                                    ) : (
                                        <Button variant="outline" onClick={step.action}>
                                            {step.cta}
                                        </Button>
                                    )}
                                </StaggerItem>
                            ))}
                        </Stagger>
                    </FadeIn>
                ) : (
                    <>
                        <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" delay={0.05}>
                            {stats.map((stat) => (
                                <StaggerItem key={stat.label}>
                                    <Pressable className="h-full">
                                        <Link
                                            href={stat.href}
                                            className="surface-interactive group flex h-full flex-col gap-y-3 p-5"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
                                                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                    <stat.icon className="size-4" />
                                                </span>
                                            </div>
                                            <span className="text-3xl font-semibold tracking-tight">
                                                <NumberTicker value={stat.value} />
                                                {stat.suffix && (
                                                    <span className="ml-1 text-base font-medium text-muted-foreground">{stat.suffix.trim()}</span>
                                                )}
                                            </span>
                                            <span className="text-xs text-muted-foreground">{stat.hint}</span>
                                        </Link>
                                    </Pressable>
                                </StaggerItem>
                            ))}
                        </Stagger>

                        <ScrollReveal className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <div data-reveal className="surface p-5 flex flex-col gap-y-3 lg:col-span-2">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold">Recent meetings</p>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href="/meetings">
                                            View all
                                            <ArrowRightIcon />
                                        </Link>
                                    </Button>
                                </div>
                                {data.recentMeetings.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-4">
                                        No meetings yet. Create one to get started.
                                    </p>
                                ) : (
                                    <ul className="flex flex-col divide-y">
                                        {data.recentMeetings.map((meeting) => {
                                            const Icon = statusIconMap[meeting.status];
                                            return (
                                                <li key={meeting.id}>
                                                    <Link
                                                        href={`/meetings/${meeting.id}`}
                                                        className="-mx-2 flex items-center gap-x-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/60"
                                                    >
                                                        <GeneratedAvatar
                                                            seed={meeting.agent.name}
                                                            variant="botttsNeutral"
                                                            className="size-9"
                                                        />
                                                        <div className="flex min-w-0 flex-1 flex-col">
                                                            <span className="truncate font-medium capitalize">{meeting.name}</span>
                                                            <span className="truncate text-xs text-muted-foreground">
                                                                {meeting.agent.name}
                                                                {meeting.startedAt ? ` · ${format(meeting.startedAt, "MMM d")}` : ""}
                                                                {meeting.duration ? ` · ${formatDuration(meeting.duration)}` : ""}
                                                            </span>
                                                        </div>
                                                        <Badge
                                                            variant="outline"
                                                            className={cn("hidden capitalize shrink-0 sm:inline-flex [&>svg]:size-3.5", statusColorMap[meeting.status])}
                                                        >
                                                            <Icon className={cn(meeting.status === "processing" && "animate-spin")} />
                                                            {meeting.status}
                                                        </Badge>
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>

                            <div className="flex flex-col gap-4">
                                <div data-reveal className="surface p-5 flex flex-col gap-y-3">
                                    <p className="font-semibold">Open action items</p>
                                    {openItems.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                            Nothing open. Action items from your meetings will show up here.
                                        </p>
                                    ) : (
                                        <ul className="flex flex-col gap-y-3">
                                            {openItems.map((item) => (
                                                <li key={item.id} className="flex items-start gap-x-3">
                                                    <Checkbox
                                                        className="mt-0.5"
                                                        aria-label="Mark as done"
                                                        disabled={completeItem.isPending}
                                                        onCheckedChange={() =>
                                                            completeItem.mutate({ id: item.id, completed: true })
                                                        }
                                                    />
                                                    <div className="flex min-w-0 flex-col">
                                                        <span className="text-sm">{item.text}</span>
                                                        <Link
                                                            href={`/meetings/${item.meetingId}`}
                                                            className="truncate text-xs text-muted-foreground hover:text-foreground hover:underline"
                                                        >
                                                            {item.meetingName}
                                                        </Link>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div data-reveal className="surface p-5 flex flex-col gap-y-1">
                                    <p className="font-semibold mb-1">Shortcuts</p>
                                    {[
                                        { href: "/meetings?status=upcoming", label: `Upcoming meetings (${data.upcomingCount})`, icon: CalendarClockIcon },
                                        { href: "/agents", label: "Manage agents", icon: BotIcon },
                                        { href: "/upgrade", label: "Plans & billing", icon: StarIcon },
                                    ].map((shortcut) => (
                                        <Link
                                            key={shortcut.href}
                                            href={shortcut.href}
                                            className="group flex min-h-11 items-center gap-x-3 rounded-lg px-2 text-sm transition-colors hover:bg-muted/60"
                                        >
                                            <shortcut.icon className="size-4 text-muted-foreground" />
                                            <span className="flex-1">{shortcut.label}</span>
                                            <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </ScrollReveal>
                    </>
                )}
            </div>
        </>
    );
};

export const HomeViewLoading = () => {
    return <HomeSkeleton />;
};

export const HomeViewError = () => {
    return <ErrorState title="Error loading your dashboard" description="Please try again later" />;
};
