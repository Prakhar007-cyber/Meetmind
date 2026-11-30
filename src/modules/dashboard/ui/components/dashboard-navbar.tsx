"use client"

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { PanelLeftCloseIcon, PanelLeftIcon, SearchIcon } from "lucide-react";
import { DashboardCommand } from "./dashboard-command";
import { useEffect, useState } from "react";

export const DashboardNavbar = () => {
    const { state, toggleSidebar, isMobile } = useSidebar();
    const [commandOpen, setCommandOpen] = useState(false);

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setCommandOpen((open) => !open);
            }
        }

         document.addEventListener("keydown", down);
            return () => document.removeEventListener("keydown", down);
    }, [])


    return (
        <>
            <DashboardCommand open={commandOpen} setOpen={setCommandOpen} />
            <nav className="sticky top-0 z-30 flex items-center gap-x-2 border-b bg-background/80 px-4 py-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 md:px-6">
                <Button
                    className="size-9 shrink-0 transition-transform active:scale-95"
                    variant="outline"
                    aria-label="Toggle sidebar"
                    onClick={toggleSidebar}
                >
                    {(state === "collapsed" || isMobile)
                        ? <PanelLeftIcon className="size-4" />
                        : <PanelLeftCloseIcon className="size-4" />}
                </Button>
                <Button
                    className="h-9 w-full max-w-60 justify-start rounded-lg font-normal text-muted-foreground transition-colors hover:text-foreground"
                    variant="outline"
                    size="sm"
                    onClick={() => setCommandOpen((open) => !open)}>
                    <SearchIcon />
                    Search
                    <kbd className="ml-auto pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
                        <span>&#8984;</span>K
                    </kbd>
                </Button>
            </nav>
        </>
    );
};
