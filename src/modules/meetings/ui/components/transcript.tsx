"use client";

import { useState } from "react";
import { format } from "date-fns";
import { SearchIcon } from "lucide-react";
import Highlighter from "react-highlight-words";
import { useQuery } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { LoadingState } from "@/components/loading-state";
import { EmptyState } from "@/components/empty-state";
import { generateAvatarUri } from "@/lib/avatar";

interface Props {
    meetingId: string;
}

export const Transcript = ({ meetingId }: Props) => {
    const trpc = useTRPC();
    const { data, isLoading } = useQuery(
        trpc.meetings.getTranscript.queryOptions({ id: meetingId }),
    );

    const [searchQuery, setSearchQuery] = useState("");
    const filteredData = (data ?? []).filter((item) =>
        item.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.user.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    if (isLoading) {
        return (
            <div className="bg-white rounded-lg border px-4 py-8">
                <LoadingState
                    title="Loading transcript"
                    description="Fetching meeting transcript..."
                />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border px-4 py-5 flex flex-col gap-y-4 w-full">
            <p className="text-sm font-medium">Transcript</p>
            <div className="relative">
                <Input
                    placeholder="Search Transcript"
                    className="pl-7 h-9 w-[240px]"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <SearchIcon className="size-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            </div>
            {filteredData.length === 0 ? (
                <div className="py-8">
                    <EmptyState
                        title="No transcript entries found"
                        description={
                            searchQuery
                                ? "No transcript lines match your search."
                                : "No transcript is available for this meeting."
                        }
                    />
                </div>
            ) : (
                <ScrollArea className="max-h-[500px]">
                    <div className="flex flex-col gap-y-4 pr-3">
                        {filteredData.map((item, idx) => (
                            <div
                                key={`${item.speaker_id}-${item.start_ts}-${idx}`}
                                className="flex flex-col gap-y-2 hover:bg-muted p-4 rounded-md border"
                            >
                                <div className="flex gap-x-2 items-center">
                                    <Avatar className="size-6">
                                        <AvatarImage
                                            src={
                                                item.user.image ??
                                                generateAvatarUri({
                                                    seed: item.user.name,
                                                    variant: "initials",
                                                })
                                            }
                                            alt="User Avatar"
                                        />
                                    </Avatar>
                                    <p className="text-sm font-medium">
                                        {item.user.name}
                                    </p>
                                    <p className="text-sm text-blue-500 font-medium">
                                        {format(
                                            new Date(0, 0, 0, 0, 0, 0, item.start_ts),
                                            "mm:ss",
                                        )}
                                    </p>
                                </div>
                                <Highlighter
                                    className="text-sm text-neutral-700"
                                    highlightClassName="bg-yellow-200"
                                    searchWords={[searchQuery]}
                                    autoEscape={true}
                                    textToHighlight={item.text}
                                />
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            )}
        </div>
    );
};
