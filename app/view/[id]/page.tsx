import { createClient } from "@supabase/supabase-js";
import { TopicData } from "@/types/topic";
import InteractiveCard from "./interactive-card";
import { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function getTopic(id: string) {
  const { data } = await supabase.from("topics").select("content").eq("id", id).single();
  return data?.content as TopicData | null;
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const topic = await getTopic(params.id);
  return {
    title: topic ? `Reading: ${topic.title}` : "Topic Not Found",
    description: topic?.heroQuote || "Learn English with Web Studio",
  };
}

export default async function ViewPage({ params }: { params: { id: string } }) {
  const topic = await getTopic(params.id);

  if (!topic) {
    return <div className="text-center p-20 text-slate-500">Topic not found 404 😢</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 gap-6">
      <div className="w-[800px] flex justify-between items-center px-4">
        <Link href="/studio">
          <Button variant="outline">← Create New</Button>
        </Link>
        <span className="text-sm text-slate-400">Read-only Mode</span>
      </div>
      <InteractiveCard data={topic} />
    </div>
  );
}
