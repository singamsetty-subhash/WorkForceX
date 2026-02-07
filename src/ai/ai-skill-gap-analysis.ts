'use server';

/**
 * @fileOverview This file defines a Genkit flow for AI-powered skill gap analysis.
 *
 * It allows job seekers to analyze job descriptions against their listed skills
 * to identify gaps and suggest relevant training courses.
 *
 * @fileOverview
 * - `analyzeSkillGap`: Analyzes the skill gap between a job description and a user's skills.
 * - `SkillGapAnalysisInput`: Input type for the `analyzeSkillGap` function.
 * - `SkillGapAnalysisOutput`: Output type for the `analyzeSkillGap` function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';

const SkillGapAnalysisInputSchema = z.object({
  jobDescription: z.string().describe('The description of the job to analyze.'),
  userSkills: z
    .string()
    .describe('A comma separated list of skills the user possesses.'),
});
export type SkillGapAnalysisInput = z.infer<typeof SkillGapAnalysisInputSchema>;

const SkillGapAnalysisOutputSchema = z.object({
  skillGaps: z
    .string()
    .describe(
      'A list of skills required by the job but not possessed by the user.'
    ),
  relevantTrainingCourses: z
    .string()
    .describe('A list of relevant training courses to fill the skill gaps.'),
});
export type SkillGapAnalysisOutput = z.infer<
  typeof SkillGapAnalysisOutputSchema
>;

export async function analyzeSkillGap(
  input: SkillGapAnalysisInput
): Promise<SkillGapAnalysisOutput> {
  return analyzeSkillGapFlow(input);
}

const skillGapAnalysisPrompt = ai.definePrompt({
  name: 'skillGapAnalysisPrompt',
  input: {schema: SkillGapAnalysisInputSchema},
  output: {schema: SkillGapAnalysisOutputSchema},
  model: googleAI.model('gemini-pro'),
  prompt: `You are an AI career coach. A job seeker will provide you with a job description and a list of their skills.

  You will analyze the job description and compare it against the user's skills to identify any skill gaps.
  Your analysis should be precise. Clearly list the missing skills and suggest highly relevant training courses with justifications.

  Job Description: {{{jobDescription}}}
  User Skills: {{{userSkills}}}

  Skill Gaps:
  Relevant Training Courses:`,
});

const analyzeSkillGapFlow = ai.defineFlow(
  {
    name: 'analyzeSkillGapFlow',
    inputSchema: SkillGapAnalysisInputSchema,
    outputSchema: SkillGapAnalysisOutputSchema,
  },
  async input => {
    const {output} = await skillGapAnalysisPrompt(input);
    return output!;
  }
);