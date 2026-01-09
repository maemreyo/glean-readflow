/**
 * InstagramStoryTemplate component
 * Layout: Full-bleed background image with overlay text
 * @module components/templates/InstagramStoryTemplate
 */

'use client';

import React from 'react';
import Image from 'next/image';
import { TopicData } from '@/types/topic';
import { renderHighlightedText } from '@/lib/text-parser';
import type { DesignConfig } from '@/lib/stores/design/types';
import { FILTER_PRESETS } from '@/lib/stores/design/filter-presets';

export interface InstagramStoryTemplateProps {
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
 * InstagramStoryTemplate component with full-bleed background and overlay text
 */
export function InstagramStoryTemplate({
  data,
  designConfig,
  cropData,
}: InstagramStoryTemplateProps) {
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
    <div className="w-full h-[1000px] bg-white relative overflow-hidden" style={borderRadiusStyle}>
      {/* Full-bleed Background Image */}
      {data.heroImage && (
        <div className="absolute inset-0">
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

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />

      {/* Content Container */}
      <div className="relative z-10 h-full flex flex-col justify-between px-8 py-12">
        {/* Top Section - Title */}
        <div>
          <h1
            className="text-5xl font-extrabold uppercase tracking-tight leading-tight text-white mb-4"
            style={headingFontStyle}
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r"
                  style={{ backgroundImage: `linear-gradient(to right, ${designConfig.themeColor}, ${designConfig.accentColor})` }}>
              {data.title}
            </span>
          </h1>
          
          {data.heroQuote && (
            <div className="max-w-xl">
              <p
                className="text-xl italic leading-relaxed text-white/90"
                style={bodyFontStyle}
              >
                &ldquo;{data.heroQuote}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Middle Section - Content */}
        <div className="flex-1 flex items-center">
          <div className="max-w-2xl">
            {/* English Content */}
            <section className="mb-6">
              <div className="leading-relaxed text-lg text-white" style={bodyFontStyle}>
                {renderHighlightedText(data.mainContentEn)}
              </div>
            </section>

            {/* Vietnamese Content */}
            <section
              className="px-6 py-4 backdrop-blur-sm rounded-lg"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderColor: designConfig.accentColor,
                borderWidth: '2px'
              }}
            >
              <div className="leading-relaxed text-base text-white/95" style={bodyFontStyle}>
                {renderHighlightedText(data.mainContentVn)}
              </div>
            </section>
          </div>
        </div>

        {/* Bottom Section - Vocabulary */}
        <section>
          <h2
            className="text-2xl font-bold mb-4 pb-2 border-b-2 text-white"
            style={{
              ...headingFontStyle,
              borderBottomColor: designConfig.accentColor
            }}
          >
            Vocabulary
          </h2>
          <div className="grid grid-cols-2 gap-4" style={bodyFontStyle}>
            {data.vocabList.map((vocab, index) => (
              <div key={index} className="backdrop-blur-sm px-4 py-3 rounded-lg"
                   style={{
                     backgroundColor: 'rgba(255, 255, 255, 0.15)',
                     border: `1px solid ${designConfig.themeColor}40`
                   }}>
                {/* Word with Type */}
                <div className="flex items-baseline gap-2 mb-1">
                  <span
                    className="font-bold text-xl text-white"
                  >
                    {vocab.word}
                  </span>
                  <span className="text-xs text-white/70">
                    {vocab.type}
                  </span>
                </div>
                {/* Pronunciation */}
                {vocab.pronunciation && (
                  <div className="font-mono text-xs text-white/80 mb-1">
                    /{vocab.pronunciation}/
                  </div>
                )}
                {/* Meaning */}
                <div className="text-sm leading-relaxed text-white/90">
                  {vocab.meaning}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Decorative Element */}
        {designConfig.showDecor && (
          <div
            className="absolute top-8 right-8 w-16 h-16 rounded-full opacity-40"
            style={{
              backgroundColor: designConfig.accentColor,
              boxShadow: `0 0 20px ${designConfig.accentColor}`
            }}
          />
        )}
      </div>
    </div>
  );
}
