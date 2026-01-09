/**
 * FlashcardTemplate component
 * Layout: Centered text with optional image overlay
 * @module components/templates/FlashcardTemplate
 */

'use client';

import React from 'react';
import Image from 'next/image';
import { TopicData } from '@/types/topic';
import { renderHighlightedText } from '@/lib/text-parser';
import type { DesignConfig } from '@/lib/stores/design/types';
import { FILTER_PRESETS } from '@/lib/stores/design/filter-presets';

export interface FlashcardTemplateProps {
  /** Topic data to display */
  data: TopicData;
  /** Design configuration */
  designConfig: DesignConfig;
  /** Optional image crop data */
  cropData?: {
    x: number;
    y: number;
    zoom: number;
  };
}

/**
 * FlashcardTemplate component with centered text and optional background image
 */
export function FlashcardTemplate({
  data,
  designConfig,
  cropData,
}: FlashcardTemplateProps) {
  const headingFontStyle = {
    fontFamily: designConfig.fontHeading.replace(/ /g, '-').toLowerCase(),
  };
  
  const bodyFontStyle = {
    fontFamily: designConfig.fontBody.replace(/ /g, '-').toLowerCase(),
  };

  const borderRadiusStyle = {
    borderRadius: `${designConfig.borderRadius}px`,
  };

  return (
    <div className="w-full min-h-[1000px] bg-white relative" style={borderRadiusStyle}>
      {/* Background Image */}
      {data.heroImage && (
        <div className="absolute inset-0 opacity-10">
          <Image
            src={data.heroImage}
            alt={data.title}
            fill
            className="object-cover"
            style={{
              objectPosition: cropData ? `${cropData.x}% ${cropData.y}%` : 'center',
              transform: cropData ? `scale(${cropData.zoom})` : undefined,
              transformOrigin: 'center center',
              filter: FILTER_PRESETS[designConfig.filter].filter,
            }}
            priority
          />
        </div>
      )}

      {/* Content Container */}
      <div className="relative z-10 px-12 py-16 flex flex-col items-center justify-center min-h-[1000px]">
        {/* Title */}
        <h1
          className="text-5xl font-extrabold uppercase tracking-tight leading-tight text-center mb-8"
          style={headingFontStyle}
        >
          <span style={{ color: designConfig.themeColor }}>{data.title}</span>
        </h1>

        {/* Hero Quote */}
        {data.heroQuote && (
          <div className="max-w-2xl mb-12 text-center">
            <p
              className="text-2xl italic leading-relaxed"
              style={{ ...bodyFontStyle, color: designConfig.accentColor }}
            >
              &ldquo;{data.heroQuote}&rdquo;
            </p>
          </div>
        )}

        {/* English Content */}
        <section className="max-w-3xl mb-8 text-center">
          <div className="leading-relaxed text-xl" style={{ ...bodyFontStyle, color: designConfig.themeColor }}>
            {renderHighlightedText(data.mainContentEn)}
          </div>
        </section>

        {/* Vietnamese Content */}
        <section
          className="max-w-3xl mb-12 px-8 py-6 text-center"
          style={{
            borderColor: designConfig.accentColor,
            backgroundColor: 'rgba(0, 0, 0, 0.02)'
          }}
        >
          <div className="leading-relaxed text-lg" style={bodyFontStyle}>
            {renderHighlightedText(data.mainContentVn)}
          </div>
        </section>

        {/* Vocabulary List - Compact */}
        <section className="w-full max-w-4xl">
          <h2
            className="text-2xl font-bold mb-6 pb-2 border-b-2 text-center"
            style={{
              ...headingFontStyle,
              color: designConfig.themeColor,
              borderBottomColor: designConfig.accentColor
            }}
          >
            Vocabulary
          </h2>
          <div className="grid grid-cols-3 gap-6" style={bodyFontStyle}>
            {data.vocabList.map((vocab, index) => (
              <div key={index} className="text-center pb-4 border-b-2" style={{ borderColor: `${designConfig.accentColor}40` }}>
                {/* Word with Type */}
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span
                    className="font-bold text-2xl"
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
                  <div className="font-mono text-sm opacity-75 mb-2">
                    /{vocab.pronunciation}/
                  </div>
                )}
                {/* Meaning */}
                <div className="text-base leading-relaxed opacity-90">
                  {vocab.meaning}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Decorative Element */}
        {designConfig.showDecor && (
          <div
            className="absolute bottom-8 right-8 w-12 h-12 rounded-full opacity-30"
            style={{ backgroundColor: designConfig.accentColor }}
          />
        )}
      </div>
    </div>
  );
}
