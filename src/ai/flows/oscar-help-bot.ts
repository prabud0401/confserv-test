'use server';
/**
 * @fileOverview An AI help bot named 'Oscar' that answers questions about ConfServ Elite policies and event procedures.
 *
 * - askOscar - A function that handles asking Oscar a question.
 * - AskOscarInput - The input type for the askOscar function.
 * - AskOscarOutput - The return type for the askOscar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AskOscarInputSchema = z.object({
  question: z.string().describe("The user's question about ConfServ Elite policies and event procedures."),
});
export type AskOscarInput = z.infer<typeof AskOscarInputSchema>;

const AskOscarOutputSchema = z.object({
  answer: z.string().describe("Oscar's answer to the user's question, based on ConfServ Elite policies and procedures."),
});
export type AskOscarOutput = z.infer<typeof AskOscarOutputSchema>;

export async function askOscar(input: AskOscarInput): Promise<AskOscarOutput> {
  return oscarHelpBotFlow(input);
}

const oscarHelpBotPrompt = ai.definePrompt({
  name: 'oscarHelpBotPrompt',
  input: {schema: AskOscarInputSchema},
  output: {schema: AskOscarOutputSchema},
  prompt: `You are 'Oscar', an AI help bot for ConfServ Elite, an event management platform.
Your purpose is to provide instant and accurate answers to questions about ConfServ Elite policies and event procedures.
Assume you have access to a comprehensive knowledge base of these policies and procedures.
When answering, be helpful, concise, and professional.

Question: {{{question}}}`,
});

const oscarHelpBotFlow = ai.defineFlow(
  {
    name: 'oscarHelpBotFlow',
    inputSchema: AskOscarInputSchema,
    outputSchema: AskOscarOutputSchema,
  },
  async input => {
    const {output} = await oscarHelpBotPrompt(input);
    return output!;
  }
);
