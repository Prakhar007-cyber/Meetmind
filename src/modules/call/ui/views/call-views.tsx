"use client";


import { ErrorState } from "@/components/error-state";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CallProvider } from "../components/call-provider";

interface Props {
    meetingId: string;
};

export const CallView = ({
    meetingId
}: Props) => {
    const trpc = useTRPC();
    const { data } = useSuspenseQuery(trpc.meetings.getOne.queryOptions({ id: meetingId }))

    if(data.status === "completed" || data.status === "failed"){
        return (
            <div className="flex h-screen items-center justify-center">
                <ErrorState 
                    title="Meeting had ended"
                    description="You can no longer join this meeting"
                /> 
            </div>
        )
    }

    if(data.status === "cancelled"){
        return (
            <div className="flex h-screen items-center justify-center">
                <ErrorState
                    title="Meeting cancelled"
                    description="This meeting was cancelled, so it can no longer be joined"
                />
            </div>
        )
    }

    return <CallProvider meetingId={meetingId} meetingName={data.name} />
    
}