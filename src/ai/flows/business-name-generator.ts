'use server';

/**
 * @fileOverview A business name generator AI agent.
 *
 * - generateBusinessName - A function that handles the business name generation process.
 * - GenerateBusinessNameInput - The input type for the generateBusinessName function.
 * - GenerateBusinessNameOutput - The return type for the generateBusinessName function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBusinessNameInputSchema = z.object({
  businessCategory: z
    .string()
    .describe('The category of the business (e.g., Coffee Shop, Online Store, Consulting).'),
  keywords: z
    .string()
    .describe('Relevant keywords related to the business (e.g., coffee, books, technology).'),
  targetAudience: z
    .string()
    .describe('The target audience for the business (e.g., students, professionals, families).'),
});
export type GenerateBusinessNameInput = z.infer<typeof GenerateBusinessNameInputSchema>;

const GenerateBusinessNameOutputSchema = z.object({
  nameSuggestions: z
    .array(z.string())
    .describe('An array of suggested business names based on the provided inputs.'),
});
export type GenerateBusinessNameOutput = z.infer<typeof GenerateBusinessNameOutputSchema>;

export async function generateBusinessName(input: GenerateBusinessNameInput): Promise<GenerateBusinessNameOutput> {
  return generateBusinessNameFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateBusinessNamePrompt',
  input: {schema: GenerateBusinessNameInputSchema},
  output: {schema: GenerateBusinessNameOutputSchema},
  prompt: `You are a creative business name generator. You will suggest a list of business names based on the category, keywords, and target audience provided.

Category: {{{businessCategory}}}
Keywords: {{{keywords}}}
Target Audience: {{{targetAudience}}}

Suggest 5 creative and brandable business names:`,
});

const generateBusinessNameFlow = ai.defineFlow(
  {
    name: 'generateBusinessNameFlow',
    inputSchema: GenerateBusinessNameInputSchema,
    outputSchema: GenerateBusinessNameOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
