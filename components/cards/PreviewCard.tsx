/**
 * PreviewCard component for educational content cards.
 *
 * This component displays the card layout exactly as it will be exported as an image.
 * It supports scaling for preview purposes and uses the exact colors specified.
 *
 * @module components/cards/PreviewCard
 */

'use client';

'use client';

import React from 'react';
import Image from 'next/image';
import { TopicData } from '@/types/topic';
import { renderHighlightedText } from '@/lib/text-parser';
import { useDesignStore } from '@/lib/stores/design/store';
import type { DesignConfig } from '@/lib/stores/design/types';

/**
 * Props for the PreviewCard component
 */
export interface PreviewCardProps {
  /** Topic data to display */
  data: TopicData;
  /** Scale factor for preview (1 = full size, 0.5 = half size, etc.) */
  scale?: number;
  /** Optional card ID for per-card configuration */
  cardId?: string;
  /** Optional design config override (for testing) */
  designConfig?: DesignConfig;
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
export function PreviewCard({
  data,
  scale = 1,
  cardId,
  designConfig: designConfigOverride
}: PreviewCardProps) {
  // Get design config from store or use override
  const { getEffectiveConfig } = useDesignStore();
  const designConfig = designConfigOverride || (cardId ? getEffectiveConfig(cardId) : useDesignStore.getState().globalDesignConfig);

  const containerStyle = {
    transform: `scale(${scale})`,
    transformOrigin: 'top center' as const,
  };

  // Create font style object
  const headingFontStyle = {
    fontFamily: designConfig.fontHeading.replace(/ /g, '-').toLowerCase(),
  };
  
  const bodyFontStyle = {
    fontFamily: designConfig.fontBody.replace(/ /g, '-').toLowerCase(),
  };

  // Border radius style
  const borderRadiusStyle = {
    borderRadius: `${designConfig.borderRadius}px`,
  };

  return (
    <div className="flex justify-center overflow-auto">
      <div
        id="export-container"
        className="w-[800px] min-h-[1000px] bg-white"
        style={scale !== 1 ? containerStyle : undefined}
      >
        {/* Header Section */}
        <header className="px-12 pt-10 pb-6" style={borderRadiusStyle}>
          <h1
            className="text-4xl font-extrabold uppercase tracking-tight leading-tight"
            style={headingFontStyle}
          >
            Hot Topic Reading:{' '}
            <span style={{ color: designConfig.themeColor }}>{data.title}</span>
            <span style={{ color: designConfig.accentColor }}>.</span>
          </h1>
        </header>

        {/* Hero Section */}
        <section className="relative w-full h-64 bg-slate-200 mb-8" style={borderRadiusStyle}>
          {data.heroImage && (
            <Image
              src={data.heroImage}
              alt={data.title}
              fill
              className="object-cover grayscale-[20%] contrast-125"
              style={{ borderRadius: `${designConfig.borderRadius}px` }}
              priority
            />
          )}
          {/* Quote Overlay */}
          {data.heroQuote && (
            <div className="absolute bottom-0 right-0 max-w-md bg-gradient-to-l from-black/60 to-transparent px-6 py-4">
              <p
                className="text-white italic text-lg leading-relaxed"
                style={bodyFontStyle}
              >
                &ldquo;{data.heroQuote}&rdquo;
              </p>
            </div>
          )}
          {/* Decorative Element */}
          {designConfig.showDecor && (
            <div
              className="absolute top-4 right-4 w-8 h-8 rounded-full opacity-50"
              style={{ backgroundColor: designConfig.accentColor }}
            />
          )}
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-12 gap-8 px-12 pb-12">
          {/* Left Column - Content */}
          <div className="col-span-8 space-y-8">
            {/* English Content */}
            <section className="prose prose-lg max-w-none">
              <div className="leading-relaxed" style={{ ...bodyFontStyle, color: designConfig.themeColor }}>
                {renderHighlightedText(data.mainContentEn)}
              </div>
            </section>

            {/* Vietnamese Content */}
            <section
              className="border-l-4 px-6 py-4"
              style={{
                borderColor: designConfig.accentColor,
                backgroundColor: 'rgba(0, 0, 0, 0.02)'
              }}
            >
              <div className="leading-relaxed" style={bodyFontStyle}>
                {renderHighlightedText(data.mainContentVn)}
              </div>
            </section>
          </div>

          {/* Right Column - Vocabulary List */}
          <aside className="col-span-4">
            <div className="sticky top-4">
              <h2
                className="text-xl font-bold mb-4 pb-2 border-b-2"
                style={{
                  ...headingFontStyle,
                  color: designConfig.themeColor,
                  borderBottomColor: designConfig.accentColor
                }}
              >
                Vocabulary
              </h2>
              <div className="max-h-[600px] overflow-y-auto pr-2 space-y-4" style={bodyFontStyle}>
                {data.vocabList.map((vocab, index) => (
                  <div key={index} className="pb-3 border-b last:border-0" style={{ borderColor: `${designConfig.accentColor}40` }}>
                    {/* Word with Type */}
                    <div className="flex items-baseline gap-2 mb-1">
                      <span
                        className="font-bold text-lg"
                        style={{ color: designConfig.themeColor }}
                      >
                        {vocab.word}
                      </span>
                      <span className="text-sm opacity-60">
                        {vocab.type}
                      </span>
                    </div>
                    {/* Pronunciation */}
                    {vocab.pronunciation && (
                      <div className="font-mono text-sm opacity-75 mb-1">
                        /{vocab.pronunciation}/
                      </div>
                    )}
                    {/* Meaning */}
                    <div className="text-sm leading-relaxed opacity-90">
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
