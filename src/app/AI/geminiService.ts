import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { PromptTemplate } from '@langchain/core/prompts';
import { JsonOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface ParsedJD {
  company: string;
  role: string;
  location: string;
  seniority: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  resumeSuggestions: string[];
}

// ─── Prompt ────────────────────────────────────────────────────────────────────

const JD_PROMPT = PromptTemplate.fromTemplate(`
You are an expert technical recruiter and resume coach.

Analyze the following job description and return ONLY a valid JSON object — no markdown, no explanation, no extra text.

Extract the following fields:
- company: string (company name, or "" if not found)
- role: string (job title)
- location: string (city/remote/hybrid, or "" if not found)
- seniority: string (e.g. "Junior", "Mid", "Senior", "Lead", "Staff", or "" if not found)
- requiredSkills: string[] (must-have technical and soft skills, max 10)
- niceToHaveSkills: string[] (preferred/bonus skills, max 8)
- resumeSuggestions: string[] (exactly 4 specific, impactful resume bullet points
    tailored to this exact role — start each with a strong action verb,
    include metrics where possible, reference the actual stack/tools from the JD)

JSON schema:
{{
  "company": "string",
  "role": "string",
  "location": "string",
  "seniority": "string",
  "requiredSkills": ["string"],
  "niceToHaveSkills": ["string"],
  "resumeSuggestions": ["string"]
}}

Job Description:
---
{jobDescription}
---
`.trim());

// ─── Service ───────────────────────────────────────────────────────────────────

export async function parseJobDescriptionGemini(jobDescription: string): Promise<ParsedJD> {
  if (!jobDescription?.trim()) throw new Error('Job description cannot be empty');
  if (jobDescription.length > 15000) throw new Error('Job description is too long (max 15,000 characters)');

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set in environment variables');

  const model = new ChatGoogleGenerativeAI({
    apiKey,
    model: process.env.GEMINI_MODEL ?? 'gemini-2.5-flash',
    temperature: 0.3,
    maxOutputTokens: 2048,
  });

  const chain = RunnableSequence.from([
    JD_PROMPT,
    model,
    new JsonOutputParser<ParsedJD>(),
  ]);

  try {
    const parsed = await chain.invoke({ jobDescription });
    return validateAndNormalize(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[geminiService] error:', message);
    throw new Error(`Gemini API call failed: ${message}`);
  }
}

// ─── Validator ─────────────────────────────────────────────────────────────────

function validateAndNormalize(raw: unknown): ParsedJD {
  if (typeof raw !== 'object' || raw === null) throw new Error('Gemini response is not a JSON object');

  const obj = raw as Record<string, unknown>;

  const str = (val: unknown): string => (typeof val === 'string' ? val.trim() : '');
  const arr = (val: unknown, max: number): string[] =>
    Array.isArray(val)
      ? val.filter((i): i is string => typeof i === 'string').map((s) => s.trim()).filter(Boolean).slice(0, max)
      : [];

  return {
    company:           str(obj.company),
    role:              str(obj.role),
    location:          str(obj.location),
    seniority:         str(obj.seniority),
    requiredSkills:    arr(obj.requiredSkills, 10),
    niceToHaveSkills:  arr(obj.niceToHaveSkills, 8),
    resumeSuggestions: arr(obj.resumeSuggestions, 5),
  };
}