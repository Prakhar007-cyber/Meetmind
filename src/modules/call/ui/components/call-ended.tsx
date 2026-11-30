import Link from "next/link";
import { Button } from "@/components/ui/button";
import "@stream-io/video-react-sdk/dist/css/styles.css"
import { FadeIn } from "@/components/motion/motion-primitives";


export const CallEnded = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full bg-radial from-sidebar-accent to-sidebar">
            <div className="py-4 px-4 sm:px-8 flex flex-1 items-center justify-center w-full">
                <FadeIn className="surface flex w-full max-w-lg flex-col items-center justify-center gap-y-6 p-6 shadow-lg sm:p-10">
                    <div className="flex flex-col gap-y-2 text-center">
                        <h6 className="text-xl font-semibold tracking-tight">You have ended the call</h6>
                        <p className="text-sm">Summary will appear in a few minutes</p>
                    </div>
                    <Button asChild>
                        <Link href="/meetings">Back to meetings</Link>
                    </Button>
                </FadeIn>
            </div>
        </div>
    )
}