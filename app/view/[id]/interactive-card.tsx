"use client";

import React from "react";
import Image from "next/image";
import { Volume2 } from "lucide-react";
import { TopicData } from "@/types/topic";
import { renderHighlightedText } from "@/lib/text-parser";

/**
 * Props for the InteractiveCard component
 */
interface InteractiveCardProps {
  /** Topic data to display */
  data: TopicData;
}

/**
 * Text-to-Speech function using Web Speech API
 *
 * Plays the given text using the browser's speech synthesis.
 * Cancels any currently playing speech before starting new speech.
 *
 * @param text - The text to speak
 */
function playAudio(text: string) {
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.8;
  window.speechSynthesis.speak(utterance);
}

/**
 * InteractiveCard component displays educational content with interactive vocabulary.
 *
 * This client component provides an interactive view of published educational content
 * with clickable vocabulary items that use Web Speech API for text-to-speech pronunciation.
 * The card layout matches PreviewCard but adds interactivity for vocabulary learning.
 *
 * @param props - Component props containing topic data
 * @returns React component
 *
 * @example
 * ```tsx
 * <InteractiveCard data={topicData} />
 * ```
 */
export default function InteractiveCard({ data }: InteractiveCardProps) {
  return (
    <div className="w-[800px] bg-white shadow-lg">
      {/* Header Section */}
      <header className="px-12 pt-10 pb-6">
        <h1 className="text-4xl font-extrabold uppercase tracking-tight leading-tight">
          Hot Topic Reading:{" "}
          <span className="text-[#2b6cb0]">{data.title}</span>
          <span className="text-[#4fafe6]">.</span>
        </h1>
      </header>

      {/* Hero Section */}
      <section className="relative w-full h-64 bg-slate-200 mb-8">
        {data.heroImage && (
          <Image
            src={data.heroImage}
            alt={data.title}
            fill
            className="object-cover grayscale-[20%] contrast-125"
            priority
          />
        )}
        {/* Quote Overlay */}
        {data.heroQuote && (
          <div className="absolute bottom-0 right-0 max-w-md bg-gradient-to-l from-black/60 to-transparent px-6 py-4">
            <p className="text-white italic text-lg leading-relaxed">
              &ldquo;{data.heroQuote}&rdquo;
            </p>
          </div>
        )}
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-8 px-12 pb-12">
        {/* Left Column - Content */}
        <div className="col-span-8 space-y-8">
          {/* English Content */}
          <section className="prose prose-lg max-w-none">
            <div className="text-gray-900 leading-relaxed">
              {renderHighlightedText(data.mainContentEn)}
            </div>
          </section>

          {/* Vietnamese Content */}
          <section className="bg-gray-50 border-l-4 border-[#4fafe6] px-6 py-4">
            <div className="text-gray-600 leading-relaxed">
              {renderHighlightedText(data.mainContentVn)}
            </div>
          </section>
        </div>

        {/* Right Column - Interactive Vocabulary List */}
        <aside className="col-span-4">
          <div className="sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-[#2b6cb0]">
              Vocabulary
            </h2>
            <div className="max-h-[600px] overflow-y-auto pr-2 space-y-4">
              {data.vocabList.map((vocab, index) => (
                <button
                  key={index}
                  onClick={() => playAudio(vocab.word)}
                  className="w-full text-left pb-3 border-b border-gray-200 last:border-0 
                             group cursor-pointer transition-all duration-200
                             hover:bg-blue-50 hover:px-3 hover:rounded-md
                             active:bg-blue-100 active:scale-[0.99]"
                >
                  {/* Word with Type */}
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-[#2b6cb0] font-bold text-lg group-hover:text-[#4fafe6] transition-colors">
                      {vocab.word}
                    </span>
                    <span className="text-gray-400 text-sm">{vocab.type}</span>
                    <Volume2 className="ml-auto w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  {/* Pronunciation */}
                  {vocab.pronunciation && (
                    <div className="font-mono text-sm text-gray-500 mb-1">
                      /{vocab.pronunciation}/
                    </div>
                  )}
                  {/* Meaning */}
                  <div className="text-gray-700 text-sm leading-relaxed">
                    {vocab.meaning}
                  </div>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-4 italic">
              Click any word to hear pronunciation 🔊
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
