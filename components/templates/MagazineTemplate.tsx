/**
 * MagazineTemplate component
 * Layout: Top image with text below
 * @module components/templates/MagazineTemplate
 */

'use client';

import React from 'react';
import Image from 'next/image';
import { TopicData } from '@/types/topic';
import { renderHighlightedText } from '@/lib/text-parser';
import type { DesignConfig } from '@/lib/stores/design/types';
import { FILTER_PRESETS } from '@/lib/stores/design/filter-presets';

export interface MagazineTemplateProps {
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
 * MagazineTemplate component with top hero image and content below
 */
export function MagazineTemplate({
  data,
  designConfig,
  cropData,
}: MagazineTemplateProps) {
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
    <div className="w-full bg-white" style={borderRadiusStyle}>
      {/* Header */}
      <header className="px-12 pt-10 pb-6">
        <h1
          className="text-4xl font-extrabold uppercase tracking-tight leading-tight"
          style={headingFontStyle}
        >
          Hot Topic Reading:{' '}
          <span style={{ color: designConfig.themeColor }}>{data.title}</span>
          <span style={{ color: designConfig.accentColor }}>.</span>
        </h1>
      </header>

      {/* Hero Section - Full width image */}
      <section className="relative w-full h-80 bg-slate-200 mx-auto mb-8" style={borderRadiusStyle}>
        {data.heroImage && (
          <div className="absolute inset-0 overflow-hidden" style={borderRadiusStyle}>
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

      {/* Main Content */}
      <div className="px-12 pb-12">
        {/* English Content */}
        <section className="mb-8">
          <div className="leading-relaxed text-lg" style={{ ...bodyFontStyle, color: designConfig.themeColor }}>
            {renderHighlightedText(data.mainContentEn)}
          </div>
        </section>

        {/* Vietnamese Content */}
        <section
          className="border-l-4 px-6 py-4 mb-8"
          style={{
            borderColor: designConfig.accentColor,
            backgroundColor: 'rgba(0, 0, 0, 0.02)'
          }}
        >
          <div className="leading-relaxed" style={bodyFontStyle}>
            {renderHighlightedText(data.mainContentVn)}
          </div>
        </section>

        {/* Vocabulary List */}
        <section>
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
          <div className="grid grid-cols-2 gap-4" style={bodyFontStyle}>
            {data.vocabList.map((vocab, index) => (
              <div key={index} className="pb-3 border-b" style={{ borderColor: `${designConfig.accentColor}40` }}>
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
        </section>
      </div>
    </div>
  );
}
