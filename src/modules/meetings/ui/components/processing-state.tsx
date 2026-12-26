import { EmptyState } from "@/components/empty-state"


interface Props {
    isLate: boolean;
}

export const ProcessingState = ({ isLate }: Props) => {
    return (
        <div className="surface px-4 py-8 flex flex-col gap-y-8 items-center justify-center">
            <EmptyState
                image="/processing.svg"
                title="Meeting completed"
                description={
                    isLate
                        ? "Your summary is running late. We're still working on it."
                        : "This meeting was completed, a summary will appear soon"
                }
            />
        </div>
    )
}