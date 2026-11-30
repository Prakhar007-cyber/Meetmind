import { EmptyState } from "@/components/empty-state"


export const ProcessingState = () => {
    return (
        <div className="surface px-4 py-8 flex flex-col gap-y-8 items-center justify-center">
            <EmptyState
                image="/processing.svg"
                title="Meeting completed"
                description="This meeting was completed, a summary will appear soon"
            />
        </div>
    )
}