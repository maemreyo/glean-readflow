"use server";

import { createClient } from "@supabase/supabase-js";
import type { TopicData } from "@/types/topic";
import { redirect } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

/**
 * Publish an educational topic to the public platform
 *
 * This server action validates and saves TopicData to Supabase,
 * then redirects to the public view page for the newly created topic.
 *
 * @param data - Complete topic data including title, content, and vocabulary
 * @throws Error if validation fails or database operation fails
 *
 * @example
 * ```ts
 * await publishTopic({
 *   title: "Introduction to Photosynthesis",
 *   heroImage: "/images/photosynthesis.jpg",
 *   heroQuote: "The process that powers life on Earth",
 *   mainContentEn: "Photosynthesis is the process by which plants [convert] light energy...",
 *   mainContentVn: "Quang hợp là quá trình thực vật [chuyển đổi] năng lượng ánh sáng...",
 *   vocabList: [
 *     { word: "convert", pronunciation: "/kənˈvɜːrt/", meaning: "chuyển đổi", type: "v." }
 *   ]
 * });
 * ```
 */
export async function publishTopic(data: TopicData): Promise<void> {
  // Validate required fields
  if (!data.title || data.title.trim() === "") {
    throw new Error("Title is required and cannot be empty");
  }

  if (!data.mainContentEn || data.mainContentEn.trim() === "") {
    throw new Error("Main content (English) is required and cannot be empty");
  }

  // Validate that vocabList is an array (even if empty)
  if (!Array.isArray(data.vocabList)) {
    throw new Error("Vocabulary list must be an array");
  }

  try {
    // Insert topic into Supabase
    const { data: inserted, error } = await supabase
      .from("topics")
      .insert({
        title: data.title,
        content: data,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Failed to publish topic:", error);
      throw new Error(`Failed to publish topic: ${error.message}`);
    }

    if (!inserted || !inserted.id) {
      throw new Error("Topic was published but no ID was returned");
    }

    // Redirect to the public view page
    redirect(`/view/${inserted.id}`);
  } catch (error) {
    // Re-throw if it's already an Error, otherwise wrap it
    if (error instanceof Error) {
      throw error;
    }
    console.error("Unexpected error publishing topic:", error);
    throw new Error("An unexpected error occurred while publishing the topic");
  }
}
