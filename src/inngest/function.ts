import { eq, inArray } from "drizzle-orm";
import JSONL from "jsonl-parse-stringify";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { db } from "@/db";
import { agents, meetings, user } from "@/db/schema";
import { inngest } from "@/inngest/client";

import { StreamTranscriptItem } from "@/modules/meetings/types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const meetingsProcessing = inngest.createFunction(
  { id: "meetings/processing" },
  { event: "meetings/processing" },

  async ({ event, step }) => {

    // 1️⃣ fetch transcript file
    const response = await step.run("fetch-transcript", async () => {
      return fetch(event.data.transcriptUrl).then((res) => res.text());
    });


    // 2️⃣ parse transcript jsonl
    const transcript = await step.run("parse-transcript", async () => {
      return JSONL.parse<StreamTranscriptItem>(response);
    });


    // 3️⃣ attach speaker names from DB
    const transcriptWithSpeakers = await step.run("add-speakers", async () => {

      const speakerIds = [
        ...new Set(transcript.map((item) => item.speaker_id)),
      ];

      const userSpeakers = await db
        .select()
        .from(user)
        .where(inArray(user.id, speakerIds));

      const agentSpeakers = await db
        .select()
        .from(agents)
        .where(inArray(agents.id, speakerIds));

      const speakers = [...userSpeakers, ...agentSpeakers];

      return transcript.map((item) => {

        const speaker = speakers.find(
          (speaker) => speaker.id === item.speaker_id
        );

        return {
          ...item,
          user: {
            name: speaker?.name ?? "Unknown",
          },
        };

      });

    });


    // 4️⃣ 🔥 CALL GEMINI FOR SUMMARY
    const summary = await step.run("generate-summary", async () => {

      const model = genAI.getGenerativeModel({
       model: "gemini-2.5-flash"
      });

      const prompt = `
You are an expert summarizer.

Summarize this meeting transcript.

Use markdown:

### Overview
(detailed readable summary)

### Notes
(section bullet points)

TRANSCRIPT:
${JSON.stringify(transcriptWithSpeakers)}
`;

      const result = await model.generateContent(prompt);

      return result.response.text();

    });


    // 5️⃣ save into DB
    await step.run("save-summary", async () => {

      await db
        .update(meetings)
        .set({
          summary,
          status: "completed",
        })
        .where(eq(meetings.id, event.data.meetingId));

    });

  },
);