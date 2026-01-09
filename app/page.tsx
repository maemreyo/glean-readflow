'use client';

/**
 * Home page - Main landing page for the English Learning App.
 *
 * Features:
 * - Hero section with app description and CTAs
 * - Embedded StoriesBar for authenticated users
 * - Feature highlights section
 * - How it works guide
 * - Recent public stories grid
 * - Mobile-responsive layout
 */

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/contexts/AuthContext';
import { Hero } from '@/components/home/Hero';
import { FeatureCard } from '@/components/home/FeatureCard';
import { HowItWorks } from '@/components/home/HowItWorks';
import { StoriesBar } from '@/components/stories/StoriesBar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  BookOpen,
  Clapperboard,
  Gauge,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { fetchActiveStories } from '@/lib/supabase/stories';
import type { StoryWithDetails } from '@/lib/supabase/types';

const features = [
  {
    icon: Gauge,
    title: 'Adjustable Teleprompter',
    description:
      'Control scroll speed, font size, and text spacing to match your reading pace and comfort level.',
  },
  {
    icon: Clapperboard,
    title: 'Story Feed',
    description:
      'Browse Instagram-style stories from other learners and get inspired by their reading journeys.',
  },
  {
    icon: Sparkles,
    title: 'Smart Studio',
    description:
      'Create and manage your own reading sessions with auto-save, keyboard shortcuts, and more.',
  },
  {
    icon: Users,
    title: 'Community',
    description:
      'Join a supportive community of English learners from around the world.',
  },
  {
    icon: Zap,
    title: 'Real-time Progress',
    description:
      'Track your reading speed, time spent, and improvement over time with detailed analytics.',
  },
  {
    icon: BookOpen,
    title: 'Rich Content Library',
    description:
      'Access a growing collection of stories, articles, and reading materials for all proficiency levels.',
  },
];

function FeaturedStories() {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Featured Stories
          </h2>
          <p className="text-lg text-muted-foreground">
            Check out what our community is reading
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-[9/16] bg-gradient-to-br from-primary/20 to-primary/5">
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center">
                      <BookOpen className="mx-auto mb-2 h-12 w-12 text-primary" />
                      <p className="font-medium">Story {i}</p>
                      <p className="text-sm text-muted-foreground">
                        Sample content preview
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button asChild size="lg">
            <Link href="/stories">Explore All Stories</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-20 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to Start Your Journey?
          </h2>
          <p className="mb-8 text-lg text-primary-foreground/90">
            Join thousands of learners who are improving their English every day.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" variant="secondary">
              <Link href="/auth/signup">Get Started Free</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent text-primary-foreground border-primary-foreground hover:bg-primary-foreground/10">
              <Link href="/teleprompter">Try Teleprompter</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { authState, user } = useAuth();
  const [stories, setStories] = useState<StoryWithDetails[]>([]);

  useEffect(() => {
    if (user) {
      fetchActiveStories()
        .then(({ data: storiesData }) => {
          if (storiesData) {
            setStories(storiesData);
          }
        })
        .catch((error) => {
          console.error('Error fetching stories:', error);
        });
    }
  }, [user]);

  return (
    <>
      {/* StoriesBar for authenticated users */}
      {user && (
        <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <StoriesBar
          stories={stories}
          currentUserId={user.id}
        />
        </div>
      )}

      <main>
        {/* Hero Section */}
        <Hero />

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Everything You Need to Learn English
              </h2>
              <p className="text-lg text-muted-foreground">
                Powerful tools designed to make reading practice engaging and effective
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <FeatureCard
                  key={feature.title}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  index={index}
                />
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <HowItWorks />

        {/* Featured Stories (for non-authenticated users) */}
        {!user && <FeaturedStories />}

        {/* CTA Section */}
        <CTASection />
      </main>
    </>
  );
}
