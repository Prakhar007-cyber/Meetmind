"use client"


import Link from "next/link"
import Markdown from "react-markdown"
import { GeneratedAvatar } from "@/components/generated-avata"
import { MeetingGetOne } from "../../types"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
    SparklesIcon,
    FileTextIcon,
    BookOpenTextIcon,
    FileVideoIcon,
    ClockFadingIcon,
    ListChecksIcon,
} from "lucide-react";
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { formatDuration } from "@/lib/utils"
import { Transcript } from "./transcript"
import { ChatProvider } from "./chat-provider"
import { ScrollReveal } from "@/components/motion/scroll-reveal"
import { ActionItems } from "@/modules/action-items/ui/components/action-items"

interface Props {
    data: MeetingGetOne
}


export const CompletedState = ({ data }: Props) => {
    return (
        <div className="flex flex-col gap-y-4">
            <Tabs defaultValue="summary" className="flex flex-col gap-y-4">
                <div className="surface px-3">
                    <ScrollArea>
                        <TabsList className="p-0 bg-background justify-start rounded-none h-13">
                            <TabsTrigger
                                value="summary"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground"
                            >
                                <BookOpenTextIcon />
                                Summary
                            </TabsTrigger>
                            <TabsTrigger
                                value="transcript"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground"
                            >
                                <FileTextIcon />
                                Transcript
                            </TabsTrigger>

                            <TabsTrigger
                                value="action-items"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground"
                            >
                                <ListChecksIcon />
                                Action Items
                            </TabsTrigger>

                            <TabsTrigger
                                value="recording"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground"
                            >
                                <FileVideoIcon />
                                Recording
                            </TabsTrigger>

                            <TabsTrigger
                                value="chat"
                                className="text-muted-foreground rounded-none bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-b-primary data-[state=active]:text-accent-foreground h-full hover:text-accent-foreground"
                            >
                                <SparklesIcon />
                                Ask AI
                            </TabsTrigger>

                        </TabsList>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </div>
                <TabsContent value="action-items">
                    <ActionItems meetingId={data.id} />
                </TabsContent>
                <TabsContent value="chat">
                    <ChatProvider meetingId={data.id} meetingName={data.name} />
                </TabsContent>
                <TabsContent value="transcript">
                    <Transcript meetingId={data.id} />
                    
                </TabsContent>
                <TabsContent value="recording">
                    <div className="surface px-4 py-5">
                        <video
                            src={data.recordingUrl!}
                            className="w-full rounded-lg"
                            controls
                        />
                    </div>
                </TabsContent>
                <TabsContent value="summary">
                    <ScrollReveal className="surface">
                        <div className="px-5 py-6 gap-y-5 flex flex-col">
                            <h2 className="text-2xl font-medium capitalize">
                                {data.name}
                            </h2>
                            <div className="flex gap-x-2 items-center">
                                <Link
                                    href={`/agents/${data.agent.id}`}
                                    className="flex items-center gap-x-2 underline underline-offset-4 capitalize"
                                >
                                    <GeneratedAvatar
                                        variant="botttsNeutral"
                                        seed={data.agent.name}
                                        className="size-5"
                                    />
                                    {data.agent.name}
                                </Link>{" "}
                                <p>{data.startedAt ? format(data.startedAt, "PPP") : ""}</p>
                            </div>
                            <div className="flex gap-x-2 items-center">
                                <SparklesIcon className="size-4" />
                                <p>General summary</p>
                            </div>
                            <Badge
                                variant="outline"
                                className="flex items-center gap-x-2 [&>svg]:size-4"
                            >
                                <ClockFadingIcon className="text-blue-700" />
                                {data.duration ? formatDuration(data.duration) : "No duration"}
                            </Badge>
                            <div>
                                <Markdown
                                    components={{
                                        h1: (props) => (
                                            <h1 data-reveal className="text-2xl font-semibold mb-6" {...props} />
                                        ),
                                        h2: (props) => (
                                            <h2 data-reveal className="text-xl font-semibold mb-6" {...props} />
                                        ),
                                        h3: (props) => (
                                            <h3 data-reveal className="text-lg font-semibold mb-4 mt-2" {...props} />
                                        ),
                                        h4: (props) => (
                                            <h4 data-reveal className="text-base font-semibold mb-3" {...props} />
                                        ),
                                        p: (props) => (
                                            <p data-reveal className="mb-6 leading-relaxed text-foreground/90" {...props} />
                                        ),
                                        ul: (props) => (
                                            <ul data-reveal className="list-disc list-inside mb-6" {...props} />
                                        ),
                                        ol: (props) => (
                                            <ol
                                                data-reveal
                                                className="list-decimal list-inside mb-6"
                                                {...props}
                                            />
                                        ),
                                        li: (props) => <li className="mb-1" {...props} />,
                                        strong: (props) => (
                                            <strong className="font-semibold" {...props} />
                                        ),
                                        code: (props) => (
                                            <code
                                                className="bg-gray-100 px-1 py-0.5 rounded"
                                                {...props}
                                            />
                                        ),
                                        blockquote: (props) => (
                                            <blockquote
                                                className="border-l-4 pl-4 italic my-4"
                                                {...props}
                                            />
                                        ),
                                    }}
                                >
                                    {data.summary}
                                </Markdown>
                            </div>
                        </div>
                    </ScrollReveal>
                </TabsContent>
            </Tabs>
        </div>
    )
}