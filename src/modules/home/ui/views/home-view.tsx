"use client";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export const HomeView = () => {
    const router = useRouter();
    const { data: session } = authClient.useSession();

    if (!session) {
        return <p>Loading...</p>;
    }

    const handleSignOut = async () => {
        try {
            await authClient.signOut();
            router.push("/sign-in");
        } catch (err) {
            console.error(err);
            window.alert("Sign out failed");
        }
    };

    return (
        <div className="p-4 flex flex-col gap-y-4">
            <p>Logged in as {session.user.name || session.user.email || "Unknown User"}</p>
            <Button onClick={handleSignOut}>
                Sign out
            </Button>
        </div>
    );
};
