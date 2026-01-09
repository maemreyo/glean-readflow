/**
 * TypeScript type definitions for educational content cards (Web Studio).
 *
 * These types define the structure of topic data used for creating
 * educational content with vocabulary highlighting.
 *
 * @module types/topic
 */

/**
 * Vocabulary word definition
 *
 * Represents a single vocabulary word with its metadata including
 * pronunciation, meaning, and grammatical type.
 */
export interface Vocabulary {
  /** The vocabulary word */
  word: string;
  /** IPA pronunciation guide */
  pronunciation: string;
  /** Definition or meaning of the word */
  meaning: string;
  /** Grammatical type: noun (n.), verb (v.), adjective (adj.), etc. */
  type: 'n.' | 'v.' | 'adj.' | 'adv.' | 'prep.' | 'conj.' | 'pron.' | 'interj.';
}

/**
 * Complete topic data structure
 *
 * Represents a full educational content card with all necessary
 * fields for displaying bilingual content with vocabulary highlights.
 */
export interface TopicData {
  /** Topic title */
  title: string;
  /** URL or path to hero image */
  heroImage: string;
  /** Inspirational or contextual quote for the hero section */
  heroQuote: string;
  /** Main content in English with bracketed vocabulary [word] */
  mainContentEn: string;
  /** Main content in Vietnamese translation */
  mainContentVn: string;
  /** List of vocabulary words used in the content */
  vocabList: Vocabulary[];
}

/**
 * Type guard to check if a value is a valid Vocabulary object
 */
export function isVocabulary(value: unknown): value is Vocabulary {
  return (
    typeof value === 'object' &&
    value !== null &&
    'word' in value &&
    'pronunciation' in value &&
    'meaning' in value &&
    'type' in value
  );
}

/**
 * Type guard to check if a value is a valid TopicData object
 */
export function isTopicData(value: unknown): value is TopicData {
  return (
    typeof value === 'object' &&
    value !== null &&
    'title' in value &&
    'heroImage' in value &&
    'heroQuote' in value &&
    'mainContentEn' in value &&
    'mainContentVn' in value &&
    'vocabList' in value &&
    Array.isArray((value as TopicData).vocabList)
  );
}
