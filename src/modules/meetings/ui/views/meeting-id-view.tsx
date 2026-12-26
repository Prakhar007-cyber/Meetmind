"use client"

import { ErrorState } from "@/components/error-state";
import { DetailSkeleton } from "@/components/page-skeletons";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { MeetingIdViewHeader } from "../components/meeting-id-view-header";
import { useRouter } from "next/navigation";
import { useConfirm } from "@/hooks/use-confirm";
import { UpdateMeetingDialog } from "../components/update-meeting-dialog";
import { useState } from "react";
import { toast } from "sonner";
import { UpcomingState } from "../components/upcoming-state";
import { ActiveState } from "../components/active-state";
import { CancelledState } from "../components/cancelled-state";
import { FailedState } from "../components/failed-state";
import { ProcessingState } from "../components/processing-state";
import { CompletedState } from "../components/completed";

interface Props {
    meetingId: string;
};

export const MeetingIdView = ({ meetingId }: Props) => {

    const trpc = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();

    const [updateMeetingDialogOpen, setUpdateMeetingDialogOpen] = useState(false);

    const [RemoveConfirmation, confirmRemove] = useConfirm(
        "Are you sure?",
        "The following action will remove this meeting"
    );


    const { data } = useSuspenseQuery({
        ...trpc.meetings.getOne.queryOptions({ id: meetingId }),
        // Poll while the summary is being generated, so the screen updates by itself.
        refetchInterval: (query) => query.state.data?.status === "processing" ? 3_000 : false,
    });

    const removeMeeting = useMutation(
        trpc.meetings.remove.mutationOptions({
            onSuccess: () => {
                queryClient.invalidateQueries(trpc.meetings.getMany.queryOptions({}));

                router.push("/meetings");
            },
        })
    )

    const handleRemoveMeeting = async () => {
        const ok = await confirmRemove();

        if (!ok) return;

        await removeMeeting.mutateAsync({ id: meetingId });
    }

    const [CancelConfirmation, confirmCancel] = useConfirm(
        "Cancel this meeting?",
        "The meeting will be marked as cancelled and can no longer be started"
    );

    const cancelMeeting = useMutation(
        trpc.meetings.cancel.mutationOptions({
            onSuccess: async () => {
                await queryClient.invalidateQueries(trpc.meetings.getMany.queryOptions({}));
                await queryClient.invalidateQueries(trpc.meetings.getOne.queryOptions({ id: meetingId }));
            },
            onError: (error) => {
                toast.error(error.message);
            },
        })
    )

    const handleCancelMeeting = async () => {
        const ok = await confirmCancel();

        if (!ok) return;

        await cancelMeeting.mutateAsync({ id: meetingId });
    }

    const retrySummary = useMutation(
        trpc.meetings.retrySummary.mutationOptions({
            onError: (error) => {
                toast.error(error.message);
            },
            // Also after an error: the status may have changed in another tab.
            onSettled: async () => {
                await queryClient.invalidateQueries(trpc.meetings.getMany.queryOptions({}));
                await queryClient.invalidateQueries(trpc.meetings.getOne.queryOptions({ id: meetingId }));
            },
        })
    )

    const exportMeeting = useMutation(
        trpc.meetings.export.mutationOptions({
            onSuccess: ({ filename, content }) => {
                // Turn the Markdown into a file download in the browser.
                const url = URL.createObjectURL(new Blob([content], { type: "text/markdown;charset=utf-8" }));
                const link = document.createElement("a");
                link.href = url;
                link.download = filename;
                link.click();
                URL.revokeObjectURL(url);
            },
            onError: (error) => {
                toast.error(error.message);
            },
        })
    )

    const isActive = data.status === "active";
    const isUpcoming = data.status === "upcoming";
    const isCancelled = data.status === "cancelled";
    const isCompleted = data.status === "completed";
    const isProcessing = data.status === "processing";
    const isFailed = data.status === "failed";


    return (
        <>
            <RemoveConfirmation />
            <CancelConfirmation />
            <UpdateMeetingDialog
                open={updateMeetingDialogOpen}
                onOpenChange={setUpdateMeetingDialogOpen}
                initialValues={data}

            />
            <div className="page gap-y-4">
                <MeetingIdViewHeader
                    meetingId={meetingId}
                    meetingName={data.name}
                    onEdit={() => setUpdateMeetingDialogOpen(true)}
                    onRemove={handleRemoveMeeting}
                    onExport={
                        isCompleted ? () => exportMeeting.mutate({ id: meetingId }) : undefined
                    }
                />
                {isCancelled && <CancelledState />}
                {isProcessing && <ProcessingState isLate={data.isSummaryLate} />}
                {isFailed && <FailedState
                    onRetry={() => retrySummary.mutate({ id: meetingId })}
                    isRetrying={retrySummary.isPending}
                />}
                {isCompleted && <CompletedState data={data} />}
                {isActive && <ActiveState meetingId={meetingId} />}
                {isUpcoming && <UpcomingState
                    meetingId={meetingId}
                    onCancelMeeting={handleCancelMeeting}
                    isCancelling={cancelMeeting.isPending}
                />}
            </div>
        </>
    )
};

export const MeetingIdViewLoading = () => {
    return (
        <DetailSkeleton />
    );
};

export const MeetingIdViewError = () => {
    return (
        <ErrorState
            title="Error Loading Meeting"
            description="Something went wrong"
        />
    );
};
