/**
 * Zod schemas for AI-generated content validation
 *
 * This module defines Zod schemas that match the TypeScript types in
 * types/topic.ts. These schemas are used to validate and type-check
 * AI-generated content from multiple AI providers, ensuring type-safe
 * outputs for the Web Studio.
 *
 * @module lib/ai-schema
 */

import { z } from "zod";

/**
 * Zod schema for Vocabulary type
 *
 * Defines the structure for a single vocabulary word with metadata
 * including pronunciation, meaning, and grammatical type.
 */
export const vocabularySchema = z.object({
  /** The vocabulary word itself */
  word: z.string().describe("The vocabulary word"),
  
  /** Part of speech classification */
  type: z.enum(['n.', 'v.', 'adj.', 'adv.', 'prep.', 'conj.', 'pron.', 'interj.'])
    .describe("Part of speech: n. (noun), v. (verb), adj. (adjective), adv. (adverb), prep. (preposition), conj. (conjunction), pron. (pronoun), interj. (interjection)"),
  
  /** IPA pronunciation guide */
  pronunciation: z.string().describe("IPA pronunciation guide for the word"),
  
  /** Vietnamese meaning/definition */
  meaning: z.string().describe("Vietnamese meaning or definition of the word"),
});

/**
 * Zod schema for TopicData type
 *
 * Defines the complete structure for educational content cards used
 * in the Web Studio. This schema ensures AI-generated content matches
 * the expected format for bilingual content with vocabulary highlights.
 */
export const topicSchema = z.object({
  /** Catchy title for the topic */
  title: z.string()
    .describe("Catchy title for the topic, maximum 5 words"),
  
  /** URL for hero image from Unsplash or similar */
  heroImage: z.string()
    .url()
    .describe("URL for hero image from Unsplash or similar stock photo service"),
  
  /** A meaningful quote extracted from the text */
  heroQuote: z.string()
    .describe("A meaningful, inspirational quote extracted from or related to the main content"),
  
  /** Summary in English with bracketed vocabulary words */
  mainContentEn: z.string()
    .describe("Summary of the topic in English. Put difficult vocabulary words in brackets like [word] to highlight them"),
  
  /** Vietnamese translation of the summary */
  mainContentVn: z.string()
    .describe("Translation of the summary in Vietnamese. Put translated vocabulary words in brackets like [word] to correspond with the English version"),
  
  /** List of key vocabulary words */
  vocabList: z.array(vocabularySchema)
    .min(3)
    .max(5)
    .describe("List of 3-5 key vocabulary words with their pronunciations and Vietnamese meanings"),
});

/**
 * Type inference from Zod schemas
 *
 * These types are inferred from the Zod schemas and should match
 * the interfaces defined in types/topic.ts.
 */
export type VocabularySchema = z.infer<typeof vocabularySchema>;
export type TopicSchema = z.infer<typeof topicSchema>;
