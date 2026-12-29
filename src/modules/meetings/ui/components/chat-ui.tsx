"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { SendIcon, SparklesIcon, Loader2Icon } from "lucide-react";
import Markdown from "react-markdown";
import { toast } from "sonner";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage } from "@/components/ui/avatar";

interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
}

interface ChatUIProps {
    meetingId: string;
    meetingName: string;
    userId: string;
    userName: string;
    userImage: string;
}

const SUGGESTED_PROMPTS = [
    "What were the main decisions in this meeting?",
    "List the key action items and next steps.",
    "Summarize the discussion in 3 bullet points.",
];

export const ChatUI = ({
    meetingId,
    meetingName,
    userName,
    userImage,
}: ChatUIProps) => {
    const trpc = useTRPC();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const bottomRef = useRef<HTMLDivElement>(null);

    const askAi = useMutation(
        trpc.meetings.askAi.mutationOptions({
            onSuccess: (data) => {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `${Date.now()}-assistant`,
                        role: "assistant",
                        content: data.reply,
                    },
                ]);
            },
            onError: (error) => {
                toast.error(error.message || "Failed to get AI response");
            },
        }),
    );

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, askAi.isPending]);

    const handleSend = async (text?: string) => {
        const messageText = (text ?? input).trim();
        if (!messageText || askAi.isPending) return;

        const userMsg: ChatMessage = {
            id: `${Date.now()}-user`,
            role: "user",
            content: messageText,
        };

        const history = messages.map((m) => ({
            role: m.role,
            content: m.content,
        }));

        setMessages((prev) => [...prev, userMsg]);
        if (!text) setInput("");

        await askAi.mutateAsync({
            meetingId,
            message: messageText,
            history,
        });
    };

    return (
        <div className="bg-white rounded-lg border overflow-hidden flex flex-col h-[560px]">
            <div className="px-4 py-3 border-b flex items-center gap-x-2">
                <SparklesIcon className="size-4 text-primary" />
                <p className="text-sm font-medium">
                    Ask AI about &ldquo;{meetingName}&rdquo;
                </p>
            </div>

            <ScrollArea className="flex-1 p-4">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full py-12 text-center gap-y-4">
                        <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <SparklesIcon className="size-5 text-primary" />
                        </div>
                        <div className="space-y-1 max-w-md">
                            <p className="text-sm font-medium">
                                Ask anything about this meeting
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Get instant answers, action items, or follow-ups
                                from the meeting summary and transcript.
                            </p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-2 pt-2">
                            {SUGGESTED_PROMPTS.map((prompt) => (
                                <Button
                                    key={prompt}
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="text-xs"
                                    onClick={() => handleSend(prompt)}
                                >
                                    {prompt}
                                </Button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-y-4">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex items-start gap-x-3 ${
                                    msg.role === "user" ? "justify-end" : ""
                                }`}
                            >
                                {msg.role === "assistant" && (
                                    <div className="size-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                        <SparklesIcon className="size-3.5 text-primary" />
                                    </div>
                                )}
                                <div
                                    className={`rounded-lg px-3.5 py-2.5 max-w-[80%] text-sm ${
                                        msg.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted text-foreground"
                                    }`}
                                >
                                    {msg.role === "assistant" ? (
                                        <div className="prose prose-sm max-w-none [&>p]:mb-2 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:pl-4 [&>ol]:list-decimal [&>ol]:pl-4">
                                            <Markdown>{msg.content}</Markdown>
                                        </div>
                                    ) : (
                                        <p>{msg.content}</p>
                                    )}
                                </div>
                                {msg.role === "user" && (
                                    <Avatar className="size-7 shrink-0">
                                        <AvatarImage
                                            src={userImage}
                                            alt={userName}
                                        />
                                    </Avatar>
                                )}
                            </div>
                        ))}
                        {askAi.isPending && (
                            <div className="flex items-center gap-x-3">
                                <div className="size-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                    <Loader2Icon className="size-3.5 text-primary animate-spin" />
                                </div>
                                <div className="rounded-lg px-3.5 py-2.5 bg-muted text-sm text-muted-foreground">
                                    Thinking...
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>
                )}
            </ScrollArea>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                }}
                className="p-3 border-t flex items-center gap-x-2"
            >
                <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question about this meeting..."
                    disabled={askAi.isPending}
                />
                <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim() || askAi.isPending}
                >
                    <SendIcon className="size-4" />
                </Button>
            </form>
        </div>
    );
};
