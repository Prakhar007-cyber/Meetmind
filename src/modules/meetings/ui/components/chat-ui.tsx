import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { Channel as StreamChannel } from "stream-chat";
import {
    useCreateChatClient,
    Chat,
    Channel,
    MessageComposer,
    MessageList,
} from "stream-chat-react";

import { useTRPC } from "@/trpc/client";
import { LoadingState } from "@/components/loading-state";

import "stream-chat-react/css/index.css";

interface ChatUIProps {
    meetingId: string;
    meetingName: string;
    userId: string;
    userName: string;
    userImage: string | undefined;
}

export const ChatUI = ({
    meetingId,
    meetingName,
    userId,
    userName,
    userImage,
}: ChatUIProps) => {
    const trpc = useTRPC();
    const { mutateAsync: generateChatToken } = useMutation(
        trpc.meetings.generateChatToken.mutationOptions(),
    );

    const [channel, setChannel] = useState<StreamChannel>();
    const client = useCreateChatClient({
        apiKey: process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY!,
        tokenOrProvider: generateChatToken,
        userData: {
            id: userId,
            name: userName,
            image: userImage,
        },
    });

    useEffect(() => {
        if (!client) return;

        // One chat channel per meeting; the channel id is the meeting id, which is
        // how the webhook knows which meeting a question is about.
        const channel = client.channel("messaging", meetingId, {
            members: [{ user_id: userId }],
        });

        // stream-chat-react v15's <Channel> doesn't load the channel itself:
        // watch() creates it on Stream (if new) and loads its messages. Without it,
        // typing events and sending messages fail.
        let cancelled = false;
        channel
            .watch()
            .then(() => {
                if (!cancelled) setChannel(channel);
            })
            .catch((error) => console.error("Failed to load chat channel", error));

        return () => {
            cancelled = true;
        };
    }, [client, meetingId, meetingName, userId]);

    // stream-chat shows only generic errors ("Send message request failed") and keeps
    // the real cause in the notification metadata. Log it so failures can be diagnosed.
    useEffect(() => {
        if (!client) return;

        const logged = new Set<string>();
        return client.notifications.store.subscribe(({ notifications }) => {
            for (const notification of notifications) {
                if (notification.severity !== "error" || logged.has(notification.id)) continue;
                logged.add(notification.id);
                console.error("[chat]", notification.message, notification.metadata);
            }
        });
    }, [client]);

    if (!client || !channel) {
        return (
            <LoadingState
                title="Loading Chat"
                description="This may take a few seconds"
            />
        );
    }

    return (
        <div className="surface overflow-hidden">
            <Chat client={client}>
                <Channel channel={channel}>
                    <div className="flex flex-col">
                        <div data-lenis-prevent className="flex-1 overflow-y-auto max-h-[calc(100svh-23rem)] min-h-64 border-b">
                            <MessageList />
                        </div>
                        <MessageComposer />
                    </div>
                </Channel>
            </Chat>
        </div>
    );
};
