import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardNavbar } from "@/modules/dashboard/ui/components/dashboard-navbar";
import { DashboardSidebar } from "@/modules/dashboard/ui/components/dashboard-sidebar";
interface Props {
    children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
    return (
        <SidebarProvider>
            <DashboardSidebar />
            {/* min-w-0 lets wide content (tables) shrink instead of overflowing the page */}
            <main className="flex min-h-svh min-w-0 flex-1 flex-col bg-muted/60">
                <DashboardNavbar />
                {children}
            </main>
        </SidebarProvider>);
}

export default Layout;
