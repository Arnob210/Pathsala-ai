'use server';
/**
 * @fileOverview A Genkit flow for generating multilingual homework solutions from text or photos.
 *
 * - generateMultilingualHomeworkSolution - A function that handles the generation of homework solutions.
 * - GenerateMultilingualHomeworkSolutionInput - The input type for the generateMultilingualHomeworkSolution function.
 * - GenerateMultilingualHomeworkSolutionOutput - The return type for the generateMultilingualHomeworkSolution function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const LanguageEnum = z.enum(['Bangla', 'English', 'Hindi']);

const GenerateMultilingualHomeworkSolutionInputSchema = z.object({
  question: z.string().optional().describe('The homework question to be solved as text.'),
  photoDataUri: z.string().optional().describe("A photo of the homework question, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  inputLanguage: LanguageEnum.describe('The language in which the question is provided.'),
  outputLanguage: LanguageEnum.describe('The desired language for the solution.'),
});
export type GenerateMultilingualHomeworkSolutionInput = z.infer<typeof GenerateMultilingualHomeworkSolutionInputSchema>;

const GenerateMultilingualHomeworkSolutionOutputSchema = z.object({
  solution: z.string().describe('The comprehensive, step-by-step solution to the homework question.'),
});
export type GenerateMultilingualHomeworkSolutionOutput = z.infer<typeof GenerateMultilingualHomeworkSolutionOutputSchema>;

export async function generateMultilingualHomeworkSolution(input: GenerateMultilingualHomeworkSolutionInput): Promise<GenerateMultilingualHomeworkSolutionOutput> {
  return generateMultilingualHomeworkSolutionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'multilingualHomeworkSolutionPrompt',
  input: { schema: GenerateMultilingualHomeworkSolutionInputSchema },
  output: { schema: GenerateMultilingualHomeworkSolutionOutputSchema },
  prompt: `You are an AI-powered homework solver named Pathshala AI. Your task is to provide a comprehensive, step-by-step solution to the given homework question.

{{#if question}}
The text question is provided in {{{inputLanguage}}}:
Question: {{{question}}}
{{/if}}

{{#if photoDataUri}}
An image of the question is provided:
{{media url=photoDataUri}}
{{/if}}

Please provide the solution in a clear, step-by-step format, and ensure the entire solution is in {{{outputLanguage}}}. If both text and image are provided, use both to understand the context.

Output a JSON object with a single field 'solution' containing the text of the solution.`,
});

const generateMultilingualHomeworkSolutionFlow = ai.defineFlow(
  {
    name: 'generateMultilingualHomeworkSolutionFlow',
    inputSchema: GenerateMultilingualHomeworkSolutionInputSchema,
    outputSchema: GenerateMultilingualHomeworkSolutionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
