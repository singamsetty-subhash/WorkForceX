'use server';

/**
 * @fileOverview This file defines a Genkit flow for AI-powered course analysis for new users.
 *
 * It uses a "deep seek" AI to recommend initial courses based on a user's role.
 *
 * @fileOverview
 * - `analyzeCoursesForNewUser`: Analyzes and suggests courses for a new user.
 * - `CourseAnalysisInput`: Input type for the `analyzeCoursesForNewUser` function.
 * - `CourseAnalysisOutput`: Output type for the `analyzeCoursesForNewUser` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CourseAnalysisInputSchema = z.object({
  userRole: z
    .string()
    .describe('The role of the new user (e.g., Job Seeker, Skill Learner).'),
});
export type CourseAnalysisInput = z.infer<typeof CourseAnalysisInputSchema>;

const CourseAnalysisOutputSchema = z.object({
  recommendedCourses: z
    .string()
    .describe('A markdown-formatted string of recommended courses with brief explanations.'),
});
export type CourseAnalysisOutput = z.infer<typeof CourseAnalysisOutputSchema>;

export async function analyzeCoursesForNewUser(input: CourseAnalysisInput): Promise<CourseAnalysisOutput> {
  return courseAnalysisFlow(input);
}

const courseAnalysisPrompt = ai.definePrompt({
  name: 'courseAnalysisPrompt',
  input: {schema: CourseAnalysisInputSchema},
  output: {schema: CourseAnalysisOutputSchema},
  model: 'googleai/gemini-1.5-pro',
  prompt: `You are a sophisticated AI career advisor, powered by Deep Seek AI, designed for comprehensive course analysis.
  A new user has just signed up on the CareerConnect Hub platform. Your task is to recommend a set of initial training courses based on their role to help them get started.

  Provide detailed, insightful, and actionable recommendations. The analysis should be thorough and tailored to the user's role.
  Format the output as a markdown list. For each recommended course, provide a short description and explain why it is relevant for their role.

  User Role: {{{userRole}}}
  `,
});

const courseAnalysisFlow = ai.defineFlow(
  {
    name: 'courseAnalysisFlow',
    inputSchema: CourseAnalysisInputSchema,
    outputSchema: CourseAnalysisOutputSchema,
  },
  async input => {
    const {output} = await courseAnalysisPrompt(input);
    return output!;
  }
);
