import { SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";

import { useMeetingsFilters } from "../../hooks/use-meetings-filters";

export const MeetingsSearchFilter = () => {
    const [filters, setFilters] = useMeetingsFilters();

    return (
        <div className="relative w-full sm:w-auto">
            <Input
                placeholder="Filter by name"
                className="h-9 bg-background w-full pl-8 sm:w-60"
                value={filters.search}
                onChange={(e) => setFilters({ search: e.target.value })}
            />

            <SearchIcon className="size-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        </div>
    )
}