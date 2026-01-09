'use client';

/**
 * Hero component - Main hero section for the home page.
 *
 * Features:
 * - App description and value proposition
 * - Call-to-action buttons (Start Reading, View Stories, Sign Up)
 * - Engaging animations with Framer Motion
 * - Mobile-responsive layout
 */

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen, Clapperboard, Sparkles } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-20 sm:py-28 md:py-36">
      {/* Background pattern */}
      <div className="absolute inset-0 -z-10 opacity-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.05),rgba(0,0,0,0))]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex"
          >
            <div className="flex items-center gap-2 rounded-full border bg-background/50 px-4 py-1.5 text-sm backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="font-medium">Master English Through Stories</span>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Read Aloud with Confidence
            <span className="block text-primary">Learn English Naturally</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl"
          >
            Practice reading with our intelligent teleprompter, explore engaging stories,
            and improve your English pronunciation and fluency in an immersive environment.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-3"
          >
            <Button asChild size="lg" className="min-w-[160px] group">
              <Link href="/teleprompter">
                <BookOpen className="mr-2 h-5 w-5" />
                Start Reading
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="min-w-[160px]">
              <Link href="/stories">
                <Clapperboard className="mr-2 h-5 w-5" />
                View Stories
              </Link>
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-16 grid grid-cols-3 gap-8 sm:gap-12"
          >
            <div className="flex flex-col">
              <div className="text-3xl font-bold text-primary sm:text-4xl">1000+</div>
              <div className="text-sm text-muted-foreground sm:text-base">Stories</div>
            </div>
            <div className="flex flex-col">
              <div className="text-3xl font-bold text-primary sm:text-4xl">50K+</div>
              <div className="text-sm text-muted-foreground sm:text-base">Learners</div>
            </div>
            <div className="flex flex-col">
              <div className="text-3xl font-bold text-primary sm:text-4xl">4.9★</div>
              <div className="text-sm text-muted-foreground sm:text-base">Rating</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
