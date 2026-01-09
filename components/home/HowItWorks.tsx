'use client';

/**
 * HowItWorks component - Step-by-step guide for the home page.
 *
 * Features:
 * - Three steps explaining how to use the app
 * - Animated steps with Framer Motion
 * - Mobile-responsive layout
 */

import { motion } from 'framer-motion';
import { BookOpen, Mic, TrendingUp } from 'lucide-react';

const steps = [
  {
    icon: BookOpen,
    title: 'Choose Your Story',
    description: 'Browse our library of engaging stories tailored for English learners at every level.',
  },
  {
    icon: Mic,
    title: 'Practice Reading',
    description: 'Use our teleprompter to read aloud at your own pace with adjustable speed settings.',
  },
  {
    icon: TrendingUp,
    title: 'Track Progress',
    description: 'Monitor your improvement over time and unlock new stories as you advance.',
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground">
            Start improving your English in just three simple steps
          </p>
        </motion.div>

        {/* Steps */}
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  initial={{ y: 20, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="relative"
                >
                  {/* Step Number */}
                  <div className="mb-4 flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                      {index + 1}
                    </div>
                    {index < steps.length - 1 && (
                      <div className="hidden h-0.5 flex-1 bg-border md:block" />
                    )}
                  </div>

                  {/* Icon */}
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>

                  {/* Content */}
                  <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
