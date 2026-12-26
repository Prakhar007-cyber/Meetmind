import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { RotateCcwIcon } from "lucide-react"

interface Props {
    onRetry: () => void;
    isRetrying: boolean;
}

export const FailedState = ({ onRetry, isRetrying }: Props) => {
    return (
        <div className="surface px-4 py-8 flex flex-col gap-y-8 items-center justify-center">
            <EmptyState
                image="/cancelled.svg"
                title="Summary failed"
                description="We couldn't generate the summary for this meeting. Please try again."
            />

            <Button className="w-full lg:w-auto" onClick={onRetry} disabled={isRetrying}>
                <RotateCcwIcon />
                {isRetrying ? "Retrying..." : "Retry"}
            </Button>
        </div>
    )
}
