/**
 * MinimalistTemplate component
 * Layout: Clean design with whitespace, no image
 * @module components/templates/MinimalistTemplate
 */

'use client';

import React from 'react';
import { TopicData } from '@/types/topic';
import { renderHighlightedText } from '@/lib/text-parser';
import type { DesignConfig } from '@/lib/stores/design/types';

export interface MinimalistTemplateProps {
  /** Topic data to display */
  data: TopicData;
  /** Design configuration */
  designConfig: DesignConfig;
}

/**
 * MinimalistTemplate component with clean design and no image
 */
export function MinimalistTemplate({
  data,
  designConfig,
}: MinimalistTemplateProps) {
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
      {/* Content Container */}
      <div className="px-16 py-20 max-w-4xl mx-auto">
        {/* Title */}
        <h1
          className="text-6xl font-light uppercase tracking-widest leading-tight mb-16"
          style={{
            ...headingFontStyle,
            color: designConfig.themeColor
          }}
        >
          {data.title}
        </h1>

        {/* Decorative Line */}
        <div
          className="w-24 h-1 mb-16"
          style={{ backgroundColor: designConfig.accentColor }}
        />

        {/* Hero Quote */}
        {data.heroQuote && (
          <div className="mb-16">
            <p
              className="text-2xl font-light leading-relaxed italic"
              style={{ ...bodyFontStyle, color: designConfig.accentColor }}
            >
              &ldquo;{data.heroQuote}&rdquo;
            </p>
          </div>
        )}

        {/* English Content */}
        <section className="mb-16">
          <div className="leading-loose text-xl" style={{ ...bodyFontStyle, color: '#333' }}>
            {renderHighlightedText(data.mainContentEn)}
          </div>
        </section>

        {/* Decorative Divider */}
        <div className="flex items-center gap-4 mb-16">
          <div className="flex-1 h-px" style={{ backgroundColor: `${designConfig.accentColor}30` }} />
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: designConfig.themeColor }}
          />
          <div className="flex-1 h-px" style={{ backgroundColor: `${designConfig.accentColor}30` }} />
        </div>

        {/* Vietnamese Content */}
        <section
          className="mb-16 px-8 py-6"
          style={{
            borderLeftWidth: '2px',
            borderLeftStyle: 'solid',
            borderLeftColor: designConfig.accentColor,
          }}
        >
          <div className="leading-loose text-lg" style={{ ...bodyFontStyle, color: '#666' }}>
            {renderHighlightedText(data.mainContentVn)}
          </div>
        </section>

        {/* Vocabulary List */}
        <section>
          <h2
            className="text-3xl font-light mb-8 pb-4 border-b"
            style={{
              ...headingFontStyle,
              color: designConfig.themeColor,
              borderBottomColor: `${designConfig.accentColor}40`
            }}
          >
            Vocabulary
          </h2>
          <div className="space-y-6" style={bodyFontStyle}>
            {data.vocabList.map((vocab, index) => (
              <div key={index} className="flex items-start gap-6 pb-6 border-b"
                   style={{ borderColor: `${designConfig.accentColor}20` }}>
                {/* Word with Type */}
                <div className="min-w-[200px]">
                  <div className="flex items-baseline gap-3 mb-1">
                    <span
                      className="text-2xl font-light"
                      style={{ color: designConfig.themeColor }}
                    >
                      {vocab.word}
                    </span>
                    <span className="text-sm opacity-50">
                      {vocab.type}
                    </span>
                  </div>
                  {/* Pronunciation */}
                  {vocab.pronunciation && (
                    <div className="font-mono text-sm opacity-60">
                      /{vocab.pronunciation}/
                    </div>
                  )}
                </div>
                {/* Meaning */}
                <div className="flex-1 pt-1">
                  <div className="text-base leading-relaxed opacity-80">
                    {vocab.meaning}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Decorative Element */}
        {designConfig.showDecor && (
          <div className="mt-16 flex justify-end">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: designConfig.accentColor }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
