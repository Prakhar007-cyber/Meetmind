import { EmptyState } from "@/components/empty-state"


export const CancelledState = () => {
    return (
        <div className="surface px-4 py-8 flex flex-col gap-y-8 items-center justify-center">
            <EmptyState
                image="/cancelled.svg"
                title="Meeting cancelled"
                description="This meeting was cancelled"
            />
        </div>
    )
}