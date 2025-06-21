'use server';

/**
 * @fileOverview Generates startup ideas based on user-selected preferences.
 *
 * - generateStartupIdea - A function that generates startup ideas.
 * - StartupIdeaInput - The input type for the generateStartupIdea function.
 * - StartupIdeaOutput - The return type for the generateStartupIdea function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StartupIdeaInputSchema = z.object({
  niche: z.string().describe('The niche or industry for the startup idea.'),
  keywords: z.string().describe('Keywords related to the startup idea.'),
});
export type StartupIdeaInput = z.infer<typeof StartupIdeaInputSchema>;

const StartupIdeaOutputSchema = z.object({
  idea: z.string().describe('A startup idea based on the provided niche and keywords.'),
  targetMarket: z
    .string()
    .describe('The potential target market for the startup idea.'),
  potential: z.string().describe('The business potential of the startup idea'),
});
export type StartupIdeaOutput = z.infer<typeof StartupIdeaOutputSchema>;

export async function generateStartupIdea(input: StartupIdeaInput): Promise<StartupIdeaOutput> {
  return generateStartupIdeaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'startupIdeaPrompt',
  input: {schema: StartupIdeaInputSchema},
  output: {schema: StartupIdeaOutputSchema},
  prompt: `You are a startup idea generator. Given a niche and keywords, you will generate a startup idea, a target market, and the business potential of the idea.

Niche: {{{niche}}}
Keywords: {{{keywords}}}

Startup Idea:`,
});

const generateStartupIdeaFlow = ai.defineFlow(
  {
    name: 'generateStartupIdeaFlow',
    inputSchema: StartupIdeaInputSchema,
    outputSchema: StartupIdeaOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
