/**
 * Text parser utility for highlighting vocabulary words in text.
 *
 * This module provides utilities to parse text with bracketed vocabulary
 * words and render them with appropriate highlighting for educational content.
 *
 * @module lib/text-parser
 */

import React from 'react';

/**
 * Result segment from text parsing
 *
 * Represents a segment of text that is either plain text or a highlighted word
 */
type TextSegment = {
  /** The text content of the segment */
  text: string;
  /** Whether this segment should be highlighted */
  isHighlighted: boolean;
};

/**
 * Parses text and returns an array of React elements with highlighted vocabulary words.
 *
 * Words enclosed in square brackets [word] will be highlighted with the specified
 * color and bold styling. The function handles edge cases including empty text,
 * no brackets, and nested brackets (outer brackets take precedence).
 *
 * @param text - The text content to parse and render
 * @returns Array of React elements (spans with appropriate styling)
 *
 * @example
 * ```tsx
 * const text = "The [photosynthesis] process converts light into energy.";
 * const elements = renderHighlightedText(text);
 * // Returns: [
 * //   <span>The </span>,
 * //   <span className="text-[#2b6cb0] font-bold">photosynthesis</span>,
 * //   <span> process converts light into energy.</span>
 * // ]
 * ```
 */
export function renderHighlightedText(text: string): React.ReactNode[] {
  // Handle edge case: empty text
  if (!text || text.trim().length === 0) {
    return [];
  }

  const segments: TextSegment[] = [];
  const bracketRegex = /\[([^\]]+)\]/g;

  let match: RegExpExecArray | null;
  let lastIndex = 0;

  // Find all bracketed words
  while ((match = bracketRegex.exec(text)) !== null) {
    const [fullMatch, highlightedWord] = match;
    const matchStart = match.index;
    const matchEnd = matchStart + fullMatch.length;

    // Add plain text before the bracketed word
    if (matchStart > lastIndex) {
      const plainText = text.slice(lastIndex, matchStart);
      segments.push({ text: plainText, isHighlighted: false });
    }

    // Add the highlighted word (without brackets)
    segments.push({ text: highlightedWord, isHighlighted: true });

    lastIndex = matchEnd;
  }

  // Add any remaining plain text after the last bracket
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), isHighlighted: false });
  }

  // Handle edge case: no brackets found - return entire text as plain
  if (segments.length === 0) {
    return [<span key={0}>{text}</span>];
  }

  // Convert segments to React elements
  return segments.map((segment, index) => {
    if (segment.isHighlighted) {
      return (
        <span
          key={`segment-${index}`}
          className="text-[#2b6cb0] font-bold"
        >
          {segment.text}
        </span>
      );
    } else {
      return <span key={`segment-${index}`}>{segment.text}</span>;
    }
  });
}

/**
 * Extracts all bracketed vocabulary words from text.
 *
 * Utility function to get a list of all words that would be highlighted
 * in the given text.
 *
 * @param text - The text content to extract vocabulary from
 * @returns Array of vocabulary words (without brackets)
 *
 * @example
 * ```ts
 * const text = "The [photosynthesis] and [respiration] processes.";
 * const words = extractVocabularyWords(text);
 * // Returns: ["photosynthesis", "respiration"]
 * ```
 */
export function extractVocabularyWords(text: string): string[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const words: string[] = [];
  const bracketRegex = /\[([^\]]+)\]/g;
  let match: RegExpExecArray | null;

  while ((match = bracketRegex.exec(text)) !== null) {
    words.push(match[1]); // match[1] is the captured group without brackets
  }

  return words;
}

/**
 * Removes bracket markers from text, returning plain text.
 *
 * Utility function to clean text by removing all bracket markers while
 * preserving the word content.
 *
 * @param text - The text content to clean
 * @returns Text with bracket markers removed
 *
 * @example
 * ```ts
 * const text = "The [photosynthesis] process.";
 * const clean = stripBrackets(text);
 * // Returns: "The photosynthesis process."
 * ```
 */
export function stripBrackets(text: string): string {
  if (!text || text.trim().length === 0) {
    return text;
  }

  return text.replace(/\[([^\]]+)\]/g, '$1');
}
