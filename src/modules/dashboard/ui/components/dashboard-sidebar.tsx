"use client";

import { BotIcon, VideoIcon, StarIcon, HomeIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";

import { Separator } from "@/components/ui/separator";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { DashboardUserButton } from "./dashboard-user-button";
import { DashboardTrial } from "./dashboard-trial";

const firstSection = [
    {
        icon: HomeIcon,
        label: "Home",
        href: "/"
    },
    {
        icon: VideoIcon,
        label: "Meetings",
        href: "/meetings"
    },
    {
        icon: BotIcon,
        label: "Agents",
        href: "/agents"
    },
];

const secondSection = [
    {
        icon: StarIcon,
        label: "Upgrade",
        href: "/upgrade"
    },
];

const isActivePath = (pathname: string, href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

const NavItems = ({ items }: { items: typeof firstSection }) => {
    const pathname = usePathname();
    const { isMobile, setOpenMobile } = useSidebar();

    return (
        <SidebarMenu className="gap-y-1">
            {items.map((item, index) => {
                const isActive = isActivePath(pathname, item.href);
                return (
                    <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * index, duration: 0.3 }}
                    >
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                className={cn(
                                    "relative h-10 overflow-hidden text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-[active=true]:bg-transparent data-[active=true]:text-sidebar-foreground",
                                )}
                            >
                                <Link
                                    href={item.href}
                                    // Close the mobile drawer after navigating.
                                    onClick={() => isMobile && setOpenMobile(false)}
                                    className="flex items-center gap-3"
                                >
                                    {isActive && (
                                        // Shared layoutId: the highlight slides between items.
                                        <motion.span
                                            layoutId="sidebar-active-pill"
                                            className="absolute inset-0 -z-0 rounded-md bg-sidebar-accent"
                                            transition={{ type: "spring", stiffness: 500, damping: 40 }}
                                        />
                                    )}
                                    {isActive && (
                                        <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-sidebar-primary" />
                                    )}
                                    <item.icon className="relative size-5" />
                                    <span className="relative text-sm font-medium tracking-tight">
                                        {item.label}
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </motion.div>
                );
            })}
        </SidebarMenu>
    );
};

export const DashboardSidebar = () => {
    return (
        <Sidebar>
            <SidebarHeader className="text-sidebar-accent-foreground">
                <Link href="/" className="flex items-center gap-2.5 px-2 pt-3 pb-1">
                    <Image src="/logo.svg" height={36} width={36} alt="Meetmind" />
                    <p className="text-2xl font-semibold tracking-tight">Meet.Mind</p>
                </Link>
            </SidebarHeader>
            <div className="px-4 py-2">
                <Separator className="bg-sidebar-foreground/10" />
            </div>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <NavItems items={firstSection} />
                    </SidebarGroupContent>
                </SidebarGroup>
                <div className="px-4 py-2">
                    <Separator className="bg-sidebar-foreground/10" />
                </div>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <NavItems items={secondSection} />
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className="gap-y-3 text-white">
                <DashboardTrial />
                <DashboardUserButton />
            </SidebarFooter>
        </Sidebar>
    )
};
