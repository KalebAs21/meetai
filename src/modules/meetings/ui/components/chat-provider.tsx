"use client";

import { authClient } from "@/lib/auth-client";
import { LoadingState } from "@/components/loading-state";
import { generateAvatarUri } from "@/lib/avatar";

import { ChatUI } from "./chat-ui";

interface Props {
    meetingId: string;
    meetingName: string;
}

export const ChatProvider = ({ meetingId, meetingName }: Props) => {
    const { data, isPending } = authClient.useSession();

    if (isPending || !data?.user) {
        return (
            <div className="bg-white rounded-lg border px-4 py-8">
                <LoadingState
                    title="Loading..."
                    description="Please wait while we load the chat"
                />
            </div>
        );
    }

    return (
        <ChatUI
            meetingId={meetingId}
            meetingName={meetingName}
            userId={data.user.id}
            userName={data.user.name}
            userImage={
                data.user.image ??
                generateAvatarUri({
                    seed: data.user.name,
                    variant: "initials",
                })
            }
        />
    );
};
