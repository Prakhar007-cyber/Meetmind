import { Skeleton } from "@/components/ui/skeleton";

// Page-shaped placeholders shown while data loads (Suspense fallbacks).
// They mirror the real layouts so nothing jumps when content arrives.

export const ListSkeleton = ({ rows = 5 }: { rows?: number }) => (
    <div className="page pt-0" aria-busy="true" aria-label="Loading">
        <div className="surface divide-y overflow-hidden">
            {Array.from({ length: rows }).map((_, index) => (
                <div key={index} className="flex items-center gap-x-3 p-4">
                    <Skeleton className="size-9 rounded-full" />
                    <div className="flex flex-1 flex-col gap-y-2">
                        <Skeleton className="h-4 w-2/5" />
                        <Skeleton className="h-3 w-1/4" />
                    </div>
                    <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
                </div>
            ))}
        </div>
    </div>
);

export const DetailSkeleton = () => (
    <div className="page" aria-busy="true" aria-label="Loading">
        <div className="flex items-center justify-between">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="size-9 rounded-md" />
        </div>
        <div className="surface flex flex-col gap-y-4 p-6">
            <div className="flex items-center gap-x-3">
                <Skeleton className="size-10 rounded-full" />
                <Skeleton className="h-6 w-48" />
            </div>
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
        </div>
    </div>
);

export const HomeSkeleton = () => (
    <div className="page" aria-busy="true" aria-label="Loading">
        <div className="flex flex-col gap-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="surface flex flex-col gap-y-3 p-5">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-3 w-32" />
                </div>
            ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="surface flex flex-col gap-y-4 p-5 lg:col-span-2">
                <Skeleton className="h-5 w-40" />
                {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex items-center gap-x-3">
                        <Skeleton className="size-9 rounded-full" />
                        <div className="flex flex-1 flex-col gap-y-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-3 w-1/3" />
                        </div>
                    </div>
                ))}
            </div>
            <div className="surface flex flex-col gap-y-3 p-5">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
            </div>
        </div>
    </div>
);

export const CardsSkeleton = ({ cards = 3 }: { cards?: number }) => (
    <div className="page items-center" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-9 w-72 max-w-full" />
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
            {Array.from({ length: cards }).map((_, index) => (
                <div key={index} className="surface flex flex-col gap-y-4 p-6">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-9 w-32" />
                    <Skeleton className="h-10 w-full rounded-md" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            ))}
        </div>
    </div>
);
