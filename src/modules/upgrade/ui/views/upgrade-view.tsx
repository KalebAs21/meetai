"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { CheckIcon, SparklesIcon } from "lucide-react";
import { toast } from "sonner";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";

export const UpgradeView = () => {
    const trpc = useTRPC();
    const { data: meetingsData } = useSuspenseQuery(
        trpc.meetings.getMany.queryOptions({ pageSize: 1 }),
    );
    const { data: agentsData } = useSuspenseQuery(
        trpc.agents.getMany.queryOptions({ pageSize: 1 }),
    );

    return (
        <div className="flex-1 py-4 px-4 md:px-8 flex flex-col gap-y-8">
            <div className="flex flex-col items-center text-center gap-y-2 pt-4">
                <h1 className="text-2xl font-semibold">
                    You are on the <span className="text-primary">Free</span>{" "}
                    plan
                </h1>
                <p className="text-sm text-muted-foreground">
                    Current usage: {agentsData.total} agents and{" "}
                    {meetingsData.total} meetings created.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">
                <Card className="flex flex-col justify-between">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Free</CardTitle>
                            <Badge variant="secondary">Current Plan</Badge>
                        </div>
                        <CardDescription>
                            Great for trying out Meet AI
                        </CardDescription>
                        <p className="text-3xl font-bold pt-2">
                            $0{" "}
                            <span className="text-sm font-normal text-muted-foreground">
                                / month
                            </span>
                        </p>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-y-2 text-sm">
                        <div className="flex items-center gap-x-2">
                            <CheckIcon className="size-4 text-primary" />
                            <span>Custom AI Agents</span>
                        </div>
                        <div className="flex items-center gap-x-2">
                            <CheckIcon className="size-4 text-primary" />
                            <span>HD Video Calls &amp; Recordings</span>
                        </div>
                        <div className="flex items-center gap-x-2">
                            <CheckIcon className="size-4 text-primary" />
                            <span>AI Transcripts &amp; Summaries</span>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button variant="outline" className="w-full" disabled>
                            Active Plan
                        </Button>
                    </CardFooter>
                </Card>

                <Card className="flex flex-col justify-between border-primary">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-x-2">
                                Pro
                                <SparklesIcon className="size-4 text-primary" />
                            </CardTitle>
                            <Badge>Recommended</Badge>
                        </div>
                        <CardDescription>
                            For power users and teams
                        </CardDescription>
                        <p className="text-3xl font-bold pt-2">
                            $29{" "}
                            <span className="text-sm font-normal text-muted-foreground">
                                / month
                            </span>
                        </p>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-y-2 text-sm">
                        <div className="flex items-center gap-x-2">
                            <CheckIcon className="size-4 text-primary" />
                            <span>Unlimited AI Agents</span>
                        </div>
                        <div className="flex items-center gap-x-2">
                            <CheckIcon className="size-4 text-primary" />
                            <span>Unlimited Meetings &amp; Recordings</span>
                        </div>
                        <div className="flex items-center gap-x-2">
                            <CheckIcon className="size-4 text-primary" />
                            <span>Priority Gemini AI Q&amp;A</span>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button
                            className="w-full"
                            onClick={() =>
                                toast.info(
                                    "Billing integration is not configured in this environment.",
                                )
                            }
                        >
                            Upgrade to Pro
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
};

export const UpgradeViewLoading = () => (
    <LoadingState
        title="Loading Plans"
        description="This may take a few seconds"
    />
);

export const UpgradeViewError = () => (
    <ErrorState
        title="Error loading plans"
        description="Something went wrong"
    />
);
