import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { LandingView } from "@/modules/landing/ui/views/landing-view";

// Public landing page. Signed-in users go straight to their dashboard.
const Page = async () => {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (session) {
        redirect("/dashboard");
    }

    return <LandingView />;
};

export default Page;
