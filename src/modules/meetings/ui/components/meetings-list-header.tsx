"use client"

import { Button } from "@/components/ui/button"
import { PlusIcon, XCircleIcon } from "lucide-react"
import { NewMeetingDialog } from "./new-meeting-dialog"
import { useState } from "react"
import { MeetingsSearchFilter } from "./meetings-search-filter"
import { StatusFilter } from "./status-filter"
import { AgentIdFilter } from "./agent-id-filter"
import { useMeetingsFilters } from "../../hooks/use-meetings-filters"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { DEFAULT_PAGE } from "@/constants"

export const MeetingsListHeader = () => {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [filters, setFilters] = useMeetingsFilters();


    const isAnyFilterModified =
        !!filters.status || !!filters.search || !!filters.agentId;

    const onClearFilters = () => {
        setFilters({
            status: null,
            agentId: "",
            search: "",
            page: DEFAULT_PAGE,
        });
    };

    return (
        <>

            <NewMeetingDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
            />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-y-4 px-4 pt-6 pb-4 md:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">My Meetings</h1>
                        <p className="text-sm text-muted-foreground">Schedule calls with your agents and review summaries afterwards.</p>
                    </div>
                    <Button className="transition-transform active:scale-95" onClick={() => setIsDialogOpen(true)}>
                        <PlusIcon />
                        New Meeting
                    </Button>
                </div>

                <ScrollArea>
                    <div className="flex items-center gap-x-2 p-1">
                        <MeetingsSearchFilter />
                        <StatusFilter />
                        <AgentIdFilter />
                        {isAnyFilterModified && (
                            <Button variant="outline" onClick={onClearFilters}>
                                <XCircleIcon className="size-4" />
                                Clear
                            </Button>
                        )}
                    </div>
                    <ScrollBar orientation="horizontal"/>
                </ScrollArea>
            </div>
        </>
    )
}