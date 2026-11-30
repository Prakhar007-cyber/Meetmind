"use client";

import Link from "next/link";
import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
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
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { GeneratedAvatar } from "@/components/generated-avata";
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
            value: String(data.meetingCount),
            hint: `${data.completedCount} completed · ${data.upcomingCount} upcoming`,
            icon: VideoIcon,
            href: "/meetings",
        },
        {
            label: "Agents",
            value: String(data.agentCount),
            hint: "AI agents you created",
            icon: BotIcon,
            href: "/agents",
        },
        {
            label: "Time in meetings",
            value: data.totalMeetingSeconds > 0 ? formatDuration(data.totalMeetingSeconds) : "0 minutes",
            hint: "Across all finished meetings",
            icon: ClockFadingIcon,
            href: "/meetings?status=completed",
        },
        {
            label: "Open action items",
            value: String(data.openActionItems),
            hint: `${data.totalActionItems - data.openActionItems} of ${data.totalActionItems} done`,
            icon: ListChecksIcon,
            href: "/meetings?status=completed",
        },
    ];

    return (
        <>
            <NewMeetingDialog open={newMeetingOpen} onOpenChange={setNewMeetingOpen} />
            <NewAgentDialog open={newAgentOpen} onOpenChange={setNewAgentOpen} />

            <div className="flex-1 py-4 px-4 md:px-8 flex flex-col gap-y-6 overflow-y-auto">
                <div className="flex flex-col gap-y-4 md:flex-row md:items-end md:justify-between">
                    <div className="flex flex-col gap-y-1">
                        <h1 className="text-2xl font-semibold">
                            {greeting()}, {userName.split(" ")[0]}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {isNewUser
                                ? "Let's set up your first AI meeting."
                                : "Here's what's happening with your meetings."}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button onClick={() => setNewMeetingOpen(true)}>
                            <PlusIcon />
                            New Meeting
                        </Button>
                        <Button variant="outline" onClick={() => setNewAgentOpen(true)}>
                            <BotIcon />
                            New Agent
                        </Button>
                    </div>
                </div>

                {isNewUser ? (
                    <div className="bg-white rounded-lg border p-6 flex flex-col gap-y-4">
                        <p className="text-lg font-medium">Get started in 3 steps</p>
                        <ol className="flex flex-col gap-y-3">
                            {[
                                { title: "Create an agent", text: "Give it a name and instructions, like a tutor or an interviewer.", action: () => setNewAgentOpen(true), cta: "New Agent" },
                                { title: "Schedule a meeting", text: "Pick the agent that should join the call.", action: () => setNewMeetingOpen(true), cta: "New Meeting" },
                                { title: "Start the call", text: "Talk with your agent. Summary, transcript and action items appear afterwards.", href: "/meetings", cta: "My Meetings" },
                            ].map((step, index) => (
                                <li key={step.title} className="flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-start gap-x-3">
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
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
                                </li>
                            ))}
                        </ol>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {stats.map((stat) => (
                                <Link
                                    key={stat.label}
                                    href={stat.href}
                                    className="bg-white rounded-lg border p-4 flex flex-col gap-y-2 hover:bg-muted transition-colors"
                                >
                                    <div className="flex items-center justify-between text-muted-foreground">
                                        <span className="text-sm">{stat.label}</span>
                                        <stat.icon className="size-4" />
                                    </div>
                                    <span className="text-2xl font-semibold capitalize">{stat.value}</span>
                                    <span className="text-xs text-muted-foreground">{stat.hint}</span>
                                </Link>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <div className="bg-white rounded-lg border p-4 flex flex-col gap-y-3 lg:col-span-2">
                                <div className="flex items-center justify-between">
                                    <p className="font-medium">Recent meetings</p>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href="/meetings">View all</Link>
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
                                                        className="flex items-center gap-x-3 py-3 hover:bg-muted rounded-md px-2 -mx-2"
                                                    >
                                                        <GeneratedAvatar
                                                            seed={meeting.agent.name}
                                                            variant="botttsNeutral"
                                                            className="size-8"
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
                                                            className={cn("capitalize shrink-0 [&>svg]:size-3.5", statusColorMap[meeting.status])}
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
                                <div className="bg-white rounded-lg border p-4 flex flex-col gap-y-3">
                                    <p className="font-medium">Open action items</p>
                                    {openItems.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                            Nothing open. Action items from your meetings will show up here.
                                        </p>
                                    ) : (
                                        <ul className="flex flex-col gap-y-2">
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
                                                            className="truncate text-xs text-muted-foreground hover:underline"
                                                        >
                                                            {item.meetingName}
                                                        </Link>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="bg-white rounded-lg border p-4 flex flex-col gap-y-2">
                                    <p className="font-medium">Shortcuts</p>
                                    {[
                                        { href: "/meetings?status=upcoming", label: `Upcoming meetings (${data.upcomingCount})`, icon: CalendarClockIcon },
                                        { href: "/agents", label: "Manage agents", icon: BotIcon },
                                        { href: "/upgrade", label: "Plans & billing", icon: StarIcon },
                                    ].map((shortcut) => (
                                        <Link
                                            key={shortcut.href}
                                            href={shortcut.href}
                                            className="flex items-center gap-x-2 rounded-md p-2 text-sm hover:bg-muted"
                                        >
                                            <shortcut.icon className="size-4 text-muted-foreground" />
                                            {shortcut.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    );
};

export const HomeViewLoading = () => {
    return (
        <LoadingState title="Loading your dashboard" description="This may take a few seconds" />
    );
};

export const HomeViewError = () => {
    return <ErrorState title="Error loading your dashboard" description="Please try again later" />;
};
