/**
 * The one place the pipeline calls Claude.
 *
 * Every call is a structured output: the response is parsed against a zod
 * schema by the SDK (`messages.parse` with `output_config.format`), so a
 * caller gets a typed object or an error, never free text to pick apart.
 *
 * Search data, article text and existing page copy all reach a model inside
 * the user message as material. Each system prompt says so in its own words;
 * nothing a query or an article says is an instruction.
 */

import 'dotenv/config';

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';

import type { Effort } from './config';

export type Client = Anthropic;

/** A client, or an error that says what to do when no credential is set. */
export function client(): Client {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    throw new Error('ANTHROPIC_API_KEY is not set. Put it in .env or the environment.');
  }
  return new Anthropic();
}

export interface Ask<S extends z.ZodType> {
  /** What is being asked, for error messages: "the evaluator", "the writer". */
  what: string;
  model: string;
  system: string;
  user: string;
  schema: S;
  maxTokens: number;
  effort: Effort;
}

export async function ask<S extends z.ZodType>(c: Client, a: Ask<S>): Promise<z.infer<S>> {
  const response = await c.beta.messages.parse({
    model: a.model,
    max_tokens: a.maxTokens,
    // If the model declines the request, the API retries it on a fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: a.system,
    messages: [{ role: 'user', content: a.user }],
    output_config: { effort: a.effort, format: betaZodOutputFormat(a.schema) },
  });
  if (response.stop_reason === 'refusal') throw new Error(`${a.what} declined (${response.stop_details?.category ?? 'no category given'})`);
  if (response.stop_reason === 'max_tokens') throw new Error(`${a.what}: the response was cut off at max_tokens`);
  if (!response.parsed_output) throw new Error(`${a.what}: the response did not match the schema`);
  return response.parsed_output as z.infer<S>;
}

/** One line for a failed script, with the API's own error classes told apart. */
export function describeError(error: unknown): string {
  if (error instanceof Anthropic.AuthenticationError) return 'Claude API: the API key was rejected. Check ANTHROPIC_API_KEY.';
  if (error instanceof Anthropic.RateLimitError) return 'Claude API: rate limited. Try again later.';
  if (error instanceof Anthropic.APIError) return `Claude API error ${error.status}: ${error.message}`;
  return error instanceof Error ? error.message : String(error);
}
