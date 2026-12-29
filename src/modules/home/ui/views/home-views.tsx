"use client";

import { useState } from "react";
import Link from "next/link";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BotIcon, PlusIcon, VideoIcon, ArrowRightIcon } from "lucide-react";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { NewMeetingDialog } from "@/modules/meetings/ui/components/new-meeting -dialog";
import { NewAgentDialog } from "@/modules/agents/ui/views/components/new-agent -dialog";

export const HomeView = () => {
    const trpc = useTRPC();
    const [newMeetingOpen, setNewMeetingOpen] = useState(false);
    const [newAgentOpen, setNewAgentOpen] = useState(false);

    const { data: meetingsData } = useSuspenseQuery(
        trpc.meetings.getMany.queryOptions({ pageSize: 5 }),
    );
    const { data: agentsData } = useSuspenseQuery(
        trpc.agents.getMany.queryOptions({ pageSize: 5 }),
    );

    return (
        <>
            <NewMeetingDialog
                open={newMeetingOpen}
                onOpenChange={setNewMeetingOpen}
            />
            <NewAgentDialog
                open={newAgentOpen}
                onOpenChange={setNewAgentOpen}
            />
            <div className="flex-1 py-4 px-4 md:px-8 flex flex-col gap-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Dashboard</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage your AI agents and video meetings
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setNewAgentOpen(true)}
                        >
                            <PlusIcon />
                            New Agent
                        </Button>
                        <Button onClick={() => setNewMeetingOpen(true)}>
                            <PlusIcon />
                            New Meeting
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Meetings
                            </CardTitle>
                            <VideoIcon className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {meetingsData.total}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Scheduled, active, and completed calls
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Agents
                            </CardTitle>
                            <BotIcon className="size-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {agentsData.total}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Custom AI assistants configured
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Recent Meetings</CardTitle>
                                <CardDescription>
                                    Your latest scheduled and completed calls
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/meetings">
                                    View all
                                    <ArrowRightIcon className="size-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-y-2">
                            {meetingsData.items.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-4 text-center">
                                    No meetings yet. Create your first meeting!
                                </p>
                            ) : (
                                meetingsData.items.map((meeting) => (
                                    <Link
                                        key={meeting.id}
                                        href={`/meetings/${meeting.id}`}
                                        className="flex items-center justify-between p-3 rounded-md border hover:bg-muted transition-colors"
                                    >
                                        <div className="flex items-center gap-x-3 min-w-0">
                                            <GeneratedAvatar
                                                variant="botttsNeutral"
                                                seed={meeting.agent.name}
                                                className="size-8 shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium truncate capitalize">
                                                    {meeting.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate capitalize">
                                                    {meeting.agent.name}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="capitalize shrink-0"
                                        >
                                            {meeting.status}
                                        </Badge>
                                    </Link>
                                ))
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Your Agents</CardTitle>
                                <CardDescription>
                                    AI agents available for your meetings
                                </CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/agents">
                                    View all
                                    <ArrowRightIcon className="size-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-y-2">
                            {agentsData.items.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-4 text-center">
                                    No agents yet. Create your first agent!
                                </p>
                            ) : (
                                agentsData.items.map((agent) => (
                                    <Link
                                        key={agent.id}
                                        href={`/agents/${agent.id}`}
                                        className="flex items-center justify-between p-3 rounded-md border hover:bg-muted transition-colors"
                                    >
                                        <div className="flex items-center gap-x-3 min-w-0">
                                            <GeneratedAvatar
                                                variant="botttsNeutral"
                                                seed={agent.name}
                                                className="size-8 shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium truncate capitalize">
                                                    {agent.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {agent.instructions}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="shrink-0"
                                        >
                                            {agent.meetingCount}{" "}
                                            {agent.meetingCount === 1
                                                ? "meeting"
                                                : "meetings"}
                                        </Badge>
                                    </Link>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
};

export const HomeViewLoading = () => (
    <LoadingState
        title="Loading Dashboard"
        description="This may take a few seconds"
    />
);

export const HomeViewError = () => (
    <ErrorState
        title="Error loading dashboard"
        description="Something went wrong"
    />
);
