/**
 * PreviewCard component for educational content cards.
 *
 * This component displays the card layout exactly as it will be exported as an image.
 * It supports scaling for preview purposes and uses the exact colors specified.
 *
 * @module components/cards/PreviewCard
 */

'use client';

import React from 'react';
import Image from 'next/image';
import { TopicData } from '@/types/topic';
import { renderHighlightedText } from '@/lib/text-parser';

/**
 * Props for the PreviewCard component
 */
export interface PreviewCardProps {
  /** Topic data to display */
  data: TopicData;
  /** Scale factor for preview (1 = full size, 0.5 = half size, etc.) */
  scale?: number;
}

/**
 * PreviewCard component displays educational content in an export-ready format.
 *
 * The card has a fixed width of 800px for consistent export dimensions.
 * It includes a header, hero section with image and quote, main content grid,
 * and vocabulary list.
 *
 * @param props - Component props
 * @returns React component
 *
 * @example
 * ```tsx
 * <PreviewCard
 *   data={topicData}
 *   scale={0.75}
 * />
 * ```
 */
export function PreviewCard({ data, scale = 1 }: PreviewCardProps) {
  const containerStyle = {
    transform: `scale(${scale})`,
    transformOrigin: 'top center' as const,
  };

  return (
    <div className="flex justify-center overflow-auto">
      <div
        id="export-container"
        className="w-[800px] min-h-[1000px] bg-white"
        style={scale !== 1 ? containerStyle : undefined}
      >
        {/* Header Section */}
        <header className="px-12 pt-10 pb-6">
          <h1 className="text-4xl font-extrabold uppercase tracking-tight leading-tight">
            Hot Topic Reading:{' '}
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

          {/* Right Column - Vocabulary List */}
          <aside className="col-span-4">
            <div className="sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b-2 border-[#2b6cb0]">
                Vocabulary
              </h2>
              <div className="max-h-[600px] overflow-y-auto pr-2 space-y-4">
                {data.vocabList.map((vocab, index) => (
                  <div key={index} className="pb-3 border-b border-gray-200 last:border-0">
                    {/* Word with Type */}
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-[#2b6cb0] font-bold text-lg">
                        {vocab.word}
                      </span>
                      <span className="text-gray-400 text-sm">
                        {vocab.type}
                      </span>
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
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default PreviewCard;
