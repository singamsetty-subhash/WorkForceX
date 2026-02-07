'use server';

/**
 * @fileOverview This file defines a Genkit flow for a general purpose AI query handler.
 *
 * It uses a "deep seek" AI to answer user queries.
 *
 * - `handleUserQuery`: Answers a user's query.
 * - `UserQueryInput`: Input type for the `handleUserQuery` function.
 * - `UserQueryOutput`: Output type for the `handleUserQuery` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UserQueryInputSchema = z.object({
  query: z.string().describe("The user's query."),
});
export type UserQueryInput = z.infer<typeof UserQueryInputSchema>;

const UserQueryOutputSchema = z.object({
  response: z
    .string()
    .describe("The AI's response to the query."),
});
export type UserQueryOutput = z.infer<typeof UserQueryOutputSchema>;

export async function handleUserQuery(input: UserQueryInput): Promise<UserQueryOutput> {
  return userQueryFlow(input);
}

const userQueryPrompt = ai.definePrompt({
  name: 'userQueryPrompt',
  input: {schema: UserQueryInputSchema},
  output: {schema: UserQueryOutputSchema},
  model: 'googleai/gemini-1.5-pro',
  prompt: `You are a sophisticated AI assistant, powered by Deep Seek AI.
  A user has a query. Provide a clear, well-structured, and accurate response. Avoid ambiguity and be as helpful as possible.

  User Query: {{{query}}}
  `,
});

const userQueryFlow = ai.defineFlow(
  {
    name: 'userQueryFlow',
    inputSchema: UserQueryInputSchema,
    outputSchema: UserQueryOutputSchema,
  },
  async input => {
    const {output} = await userQueryPrompt(input);
    return output!;
  }
);
