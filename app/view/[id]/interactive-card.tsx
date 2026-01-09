"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { PlayCircle } from "lucide-react";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { TopicData } from "@/types/topic";
import { renderHighlightedText } from "@/lib/text-parser";

/**
 * Props for the InteractiveCard component
 */
interface InteractiveCardProps {
  /** Topic data to display */
  data: TopicData;
}

// Google Fonts configuration
const serifFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "900"],
  display: "swap",
  variable: "--font-playfair-display",
});

const sansFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-dm-sans",
});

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
 * Features Framer Motion animations, Google Fonts typography, and glassmorphism effects.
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-[800px] bg-white shadow-lg relative overflow-hidden"
    >
      {/* Background blob decoration */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.2 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-200 rounded-full blur-[100px] opacity-20 -z-10 animate-pulse"
      />

      {/* Header Section */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="px-12 pt-10 pb-6"
      >
        <h1 className={`${serifFont.className} text-5xl font-black text-white drop-shadow-lg`}>
          {data.title}
        </h1>
      </motion.header>

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative w-full h-64 bg-slate-200 mb-8 overflow-hidden"
      >
        {data.heroImage && (
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full"
          >
            <Image
              src={data.heroImage}
              alt={data.title}
              fill
              className="object-cover"
              priority
            />
          </motion.div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent pointer-events-none" />
        {/* White left border */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-blue-600" />
        {/* Quote Overlay */}
        {data.heroQuote && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="absolute bottom-0 right-0 max-w-md bg-gradient-to-l from-black/60 to-transparent px-6 py-4"
          >
            <p className="text-white italic text-lg leading-relaxed">
              &ldquo;{data.heroQuote}&rdquo;
            </p>
          </motion.div>
        )}
      </motion.section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-8 px-12 pb-12">
        {/* Left Column - Content */}
        <div className="col-span-8 space-y-8">
          {/* English Content */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="prose prose-lg max-w-none"
          >
            <div className={`${sansFont.className} text-justify leading-relaxed text-slate-700 first-letter:text-5xl first-letter:font-bold first-letter:text-blue-900 first-letter:float-left first-letter:mr-3`}>
              {renderHighlightedText(data.mainContentEn)}
            </div>
          </motion.section>

          {/* Vietnamese Content */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-gray-50 border-l-4 border-blue-400 px-6 py-4"
          >
            <div className={`${sansFont.className} text-gray-600 leading-relaxed`}>
              {renderHighlightedText(data.mainContentVn)}
            </div>
          </motion.section>
        </div>

        {/* Right Column - Interactive Vocabulary List with Glassmorphism */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="col-span-4"
        >
          <div className="sticky top-4">
            <div className="bg-slate-900 rounded-2xl p-6 relative overflow-hidden">
              {/* Noise texture overlay */}
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
              
              {/* Relative positioning for z-index */}
              <div className="relative z-10">
                <h2 className={`${sansFont.className} text-blue-300 uppercase tracking-[0.2em] text-xs font-bold mb-6`}>
                  Vocabulary
                </h2>
                
                <div className="max-h-[600px] overflow-y-auto pr-2 space-y-3">
                  {data.vocabList.map((vocab, index) => (
                    <motion.button
                      key={index}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                      whileHover={{ x: -5, backgroundColor: "rgba(255,255,255,0.1)" }}
                      onClick={() => playAudio(vocab.word)}
                      className="group cursor-pointer p-3 rounded-xl border border-white/10 transition-colors text-left w-full"
                    >
                      {/* Word with Type */}
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`${serifFont.className} text-white font-bold text-lg`}>
                          {vocab.word}
                        </span>
                        <span className="text-gray-400 text-xs">{vocab.type}</span>
                        <PlayCircle className="ml-auto w-5 h-5 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      
                      {/* Pronunciation */}
                      {vocab.pronunciation && (
                        <div className="font-mono text-sm text-gray-400 mb-1">
                          /{vocab.pronunciation}/
                        </div>
                      )}
                      
                      {/* Meaning */}
                      <div className={`${sansFont.className} text-gray-300 text-sm leading-relaxed`}>
                        {vocab.meaning}
                      </div>
                    </motion.button>
                  ))}
                </div>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 1.2 }}
                  className={`${sansFont.className} text-xs text-gray-500 mt-4 italic text-center`}
                >
                  Click any word to hear pronunciation
                </motion.p>
              </div>
            </div>
          </div>
        </motion.aside>
      </div>
    </motion.div>
  );
}
