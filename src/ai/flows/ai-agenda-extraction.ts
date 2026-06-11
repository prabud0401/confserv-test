'use server';
/**
 * @fileOverview An AI agent for extracting key event details from a PDF agenda
 * and suggesting matching catalog items.
 *
 * - extractAgendaDetails - A function that handles the AI agenda extraction process.
 * - AiAgendaExtractionInput - The input type for the extractAgendaDetails function.
 * - AiAgendaExtractionOutput - The return type for the extractAgendaDetails function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiAgendaExtractionInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF agenda as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AiAgendaExtractionInput = z.infer<typeof AiAgendaExtractionInputSchema>;

const AiAgendaExtractionOutputSchema = z.object({
  extractedDetails: z.object({
    eventName: z.string().describe('The name of the event.'),
    eventDate: z
      .string()
      .describe('The date of the event in YYYY-MM-DD format.'),
    eventTime: z
      .string()
      .describe('The start time of the event in HH:MM format (24-hour).'),
    duration: z
      .string()
      .describe('The estimated duration of the event (e.g., "3 hours", "1 day").'),
    agendaItems: z.array(
      z.object({
        time: z.string().describe('The time of the agenda item/session.'),
        title: z.string().describe('The title of the agenda item/session.'),
        description: z
          .string()
          .optional()
          .describe('A brief description of the agenda item/session.'),
        speaker: z
          .string()
          .optional()
          .describe('The speaker or presenter for the session.'),
      })
    ),
  }),
  suggestedCatalogItems: z.array(
    z.object({
      category: z
        .string()
        .describe('The category of the suggested catalog item (e.g., "Food", "Beverage", "AV", "Setup").'),
      suggestedItem: z
        .string()
        .describe('The specific item suggested from a hypothetical catalog.'),
      justification: z
        .string()
        .describe('The reasoning behind suggesting this catalog item based on the agenda.'),
    })
  ),
});
export type AiAgendaExtractionOutput = z.infer<typeof AiAgendaExtractionOutputSchema>;

export async function extractAgendaDetails(
  input: AiAgendaExtractionInput
): Promise<AiAgendaExtractionOutput> {
  return aiAgendaExtractionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiAgendaExtractionPrompt',
  input: { schema: AiAgendaExtractionInputSchema },
  output: { schema: AiAgendaExtractionOutputSchema },
  prompt: `You are an AI assistant specialized in event planning. Your task is to accurately extract key details from an event agenda presented as a PDF document and then suggest relevant catalog items for event planning. Analyze the provided PDF content carefully.

First, identify the event's name, date, start time, and overall duration. Then, break down the agenda into individual items or sessions, noting their time, title, and any available descriptions or speakers.

Second, based on the extracted agenda items and general event context, suggest appropriate catalog items. Consider categories like "Food", "Beverage", "AV" (Audio/Visual), and "Setup". For each suggestion, provide a brief justification explaining why it is relevant to the agenda.

Example Output Structure:
{
  "extractedDetails": {
    "eventName": "Annual Tech Summit",
    "eventDate": "2024-10-26",
    "eventTime": "09:00",
    "duration": "8 hours",
    "agendaItems": [
      {
        "time": "09:00-09:30",
        "title": "Opening Keynote",
        "description": "Welcome speech and industry outlook.",
        "speaker": "Dr. Jane Doe"
      },
      {
        "time": "09:30-10:30",
        "title": "AI in Healthcare",
        "description": "Panel discussion on advancements.",
        "speaker": "Various"
      }
    ]
  },
  "suggestedCatalogItems": [
    {
      "category": "Food",
      "suggestedItem": "Continental Breakfast",
      "justification": "For attendees arriving early before the opening keynote."
    },
    {
      "category": "AV",
      "suggestedItem": "Projector & Screen Package",
      "justification": "Required for presentations during keynote and panel discussions."
    }
  ]
}

PDF Agenda: {{media url=pdfDataUri}}`,
});

const aiAgendaExtractionFlow = ai.defineFlow(
  {
    name: 'aiAgendaExtractionFlow',
    inputSchema: AiAgendaExtractionInputSchema,
    outputSchema: AiAgendaExtractionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
