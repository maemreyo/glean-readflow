"use client";

import * as React from "react";
import { Lightbulb, Loader2, Download, Sparkles, Globe, Palette, Crop } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AISettingsDialog } from "@/components/ai/AISettingsDialog";
import { DesignPanel } from "@/components/design/DesignPanel";
import { ImageCropper } from "@/components/design/ImageCropper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AIConfig } from "@/components/ai/AISettingsDialog";
import type { TopicData, Vocabulary } from "@/types/topic";
import { useDesignStore } from "@/lib/stores/design/store";
import type { ImageCropData } from "@/lib/stores/design/types";

interface EditorPanelProps {
  data: TopicData;
  onChange: (data: TopicData) => void;
  onExport: () => void;
  isExporting?: boolean;
  onPublish?: (data: TopicData) => void;
  isPublishing?: boolean;
  aiConfig: AIConfig | null;
  onAiConfigChange: (config: AIConfig) => void;
  onAnalyze: (rawText: string) => Promise<{ success: boolean }>;
  isAnalyzing: boolean;
  /** Optional card ID for design store integration */
  cardId?: string;
}

/**
 * Empty vocabulary item template
 */
const emptyVocabulary: Vocabulary = {
  word: "",
  pronunciation: "",
  meaning: "",
  type: "n.",
};

/**
 * EditorPanel component for editing educational content cards
 *
 * This left sidebar component allows users to input and edit all card data
 * including title, hero content, main text in both languages, and vocabulary.
 * Also includes AI-powered content generation functionality.
 * 
 * Now includes tabs for Content and Design panels.
 */
export function EditorPanel({
  data,
  onChange,
  onExport,
  isExporting = false,
  onPublish,
  isPublishing = false,
  aiConfig,
  onAiConfigChange,
  onAnalyze,
  isAnalyzing,
  cardId,
}: EditorPanelProps) {
  const [rawText, setRawText] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<"content" | "design">("content");
  const [isCropperOpen, setIsCropperOpen] = React.useState(false);
  
  const { imageCropData, setImageCropData } = useDesignStore();

  /**
   * Update a single field in the topic data
   */
  const updateField = <K extends keyof TopicData>(
    field: K,
    value: TopicData[K]
  ) => {
    onChange({ ...data, [field]: value });
  };

  /**
   * Update a specific vocabulary item at index
   */
  const updateVocabulary = (index: number, vocab: Vocabulary) => {
    const newVocabList = [...data.vocabList];
    newVocabList[index] = vocab;
    updateField("vocabList", newVocabList);
  };

  /**
   * Add a new vocabulary item to the list
   */
  const addVocabulary = () => {
    updateField("vocabList", [...data.vocabList, { ...emptyVocabulary }]);
  };

  /**
   * Remove a vocabulary item from the list
   */
  const removeVocabulary = (index: number) => {
    const newVocabList = data.vocabList.filter((_, i) => i !== index);
    updateField("vocabList", newVocabList);
  };

  /**
   * Handle AI Magic Fill button click
   */
  const handleAnalyzeClick = async () => {
    const result = await onAnalyze(rawText);
    if (result.success) {
      // Clear the raw text input after successful generation
      setRawText("");
    }
  };
  
  /**
   * Handle opening the image cropper dialog
   */
  const handleOpenCropper = () => {
    if (!data.heroImage) {
      alert("Please add a hero image URL first");
      return;
    }
    setIsCropperOpen(true);
  };
  
  /**
   * Handle saving crop data from the cropper
   */
  const handleSaveCrop = (cropData: ImageCropData) => {
    if (cardId) {
      setImageCropData(cardId, cropData);
    }
    setIsCropperOpen(false);
  };
  
  /**
   * Get current crop data for this card
   */
  const currentCropData = cardId ? imageCropData[cardId] : undefined;

  return (
    <aside className="w-full h-full flex flex-col border-r bg-background">
      {/* Tab Header */}
      <div className="border-b px-6 py-4 bg-background">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">
            Editor
          </h2>
          <AISettingsDialog onConfigChange={onAiConfigChange} />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "content" | "design")} className="flex-1 flex flex-col">
        <div className="px-6">
          <TabsList>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              Content
            </TabsTrigger>
            <TabsTrigger value="design" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Design
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-y-auto">
          <TabsContent value="content">
            <div className="p-4 max-w-2xl mx-auto space-y-6">
              {/* AI Input Section */}
              <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <Label htmlFor="ai-input" className="text-base font-semibold text-slate-700">
                    AI Content Generation
                  </Label>
                </div>
                <Textarea
                  id="ai-input"
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste English article here for AI analysis..."
                  rows={6}
                  className="resize-y bg-white"
                  disabled={isAnalyzing}
                />
                <Button
                  onClick={handleAnalyzeClick}
                  disabled={isAnalyzing || !aiConfig}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="animate-spin mr-2 w-4 h-4" />
                      ✨ Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 w-4 h-4" />
                      ✨ AI Magic Fill
                    </>
                  )}
                </Button>
                {!aiConfig && (
                  <p className="text-xs text-amber-600 text-center">
                    ⚠️ Please configure AI settings first using the settings icon above
                  </p>
                )}
              </div>

              {/* Topic Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Topic Title</Label>
                <Input
                  id="title"
                  value={data.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g., Understanding Photosynthesis"
                  className="font-medium"
                />
              </div>

              {/* Hero Quote */}
              <div className="space-y-2">
                <Label htmlFor="heroQuote">Hero Quote</Label>
                <Input
                  id="heroQuote"
                  value={data.heroQuote}
                  onChange={(e) => updateField("heroQuote", e.target.value)}
                  placeholder="An inspirational or contextual quote"
                />
                <p className="text-xs text-muted-foreground">
                  This quote appears prominently in the hero section
                </p>
              </div>

              {/* Hero Image */}
              <div className="space-y-2">
                <Label htmlFor="heroImage">Hero Image URL</Label>
                <Input
                  id="heroImage"
                  value={data.heroImage}
                  onChange={(e) => updateField("heroImage", e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Enter a URL for the hero image (recommended: 16:9 aspect ratio)
                  </p>
                  {data.heroImage && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleOpenCropper}
                      className="gap-2"
                    >
                      <Crop className="w-4 h-4" />
                      Adjust Image
                    </Button>
                  )}
                </div>
              </div>

              {/* Main Content (English) */}
              <div className="space-y-2">
                <Label htmlFor="mainContentEn">Main Content (English)</Label>
                <Textarea
                  id="mainContentEn"
                  value={data.mainContentEn}
                  onChange={(e) => updateField("mainContentEn", e.target.value)}
                  placeholder="Photosynthesis is the process by which [plants] convert [sunlight] into [energy]..."
                  rows={6}
                  className="resize-y"
                />
                <div className="rounded-md bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-semibold flex items-center gap-1"><Lightbulb className="w-4 h-4" /> Tip:</span> Use{" "}
                    <code className="px-1 py-0.5 rounded bg-background font-mono text-xs">
                      [word]
                    </code>{" "}
                    syntax to mark vocabulary words for highlighting. For example:
                    {" "}&ldquo;The [cell] is the basic unit of [life].&rdquo;
                  </p>
                </div>
              </div>

              {/* Main Content (Vietnamese) */}
              <div className="space-y-2">
                <Label htmlFor="mainContentVn">Main Content (Vietnamese)</Label>
                <Textarea
                  id="mainContentVn"
                  value={data.mainContentVn}
                  onChange={(e) => updateField("mainContentVn", e.target.value)}
                  placeholder="Quang hợp là quá trình mà [cây] chuyển đổi [ánh sáng mặt trời] thành [năng lượng]..."
                  rows={6}
                  className="resize-y"
                />
                <p className="text-xs text-muted-foreground">
                  Vietnamese translation of the main content
                </p>
              </div>

              {/* Vocabulary List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Vocabulary List</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addVocabulary}
                  >
                    + Add Word
                  </Button>
                </div>

                {data.vocabList.length === 0 ? (
                  <div className="rounded-md border border-dashed p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      No vocabulary words added yet. Click &ldquo;Add Word&rdquo; to get started.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.vocabList.map((vocab, index) => (
                      <VocabularyItemEditor
                        key={index}
                        vocab={vocab}
                        index={index}
                        onUpdate={(updated) => updateVocabulary(index, updated)}
                        onRemove={() => removeVocabulary(index)}
                        canRemove={data.vocabList.length > 0}
                      />
                    ))}
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  Define vocabulary words that appear in your English content using
                  the [word] syntax.
                </p>
              </div>

              {/* Export Section */}
              <div className="border-t pt-6 space-y-3">
                <Button
                  onClick={onExport}
                  disabled={isExporting}
                  className="w-full"
                  size="lg"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="animate-spin mr-2 w-4 h-4" />
                      Rendering...
                    </>
                  ) : (
                    <>
                      <Download className="mr-2 w-4 h-4" />
                      Download Image
                    </>
                  )}
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Generate and download your content card as an image
                </p>

                {onPublish && (
                  <>
                    <Button
                      onClick={() => onPublish(data)}
                      disabled={isPublishing}
                      className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium"
                      size="lg"
                    >
                      {isPublishing ? (
                        <>
                          <Loader2 className="animate-spin mr-2 w-4 h-4" />
                          Publishing...
                        </>
                      ) : (
                        <>
                          <Globe className="mr-2 w-4 h-4" />
                          🌍 Publish to Web
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      Save your content to the cloud and get a shareable public URL
                    </p>
                  </>
                )}
              </div>

              {/* Auto-save hint */}
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Changes are auto-saved locally
              </div>
            </div>
          </TabsContent>

          <TabsContent value="design">
            <DesignPanel />
          </TabsContent>
        </div>

        {/* Action Buttons - Only show on Content tab */}
        {activeTab === "content" && (
          <div className="p-4 max-w-2xl mx-auto border-t space-y-3">
            <Button
              onClick={onExport}
              disabled={isExporting}
              className="w-full"
              size="lg"
            >
              {isExporting ? (
                <>
                  <Loader2 className="animate-spin mr-2 w-4 h-4" />
                  Rendering...
                </>
              ) : (
                <>
                  <Download className="mr-2 w-4 h-4" />
                  Download Image
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-2">
              Generate and download your content card as an image
            </p>

            {onPublish && (
              <>
                <Button
                  onClick={() => onPublish(data)}
                  disabled={isPublishing}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium"
                  size="lg"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="animate-spin mr-2 w-4 h-4" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Globe className="mr-2 w-4 h-4" />
                      🌍 Publish to Web
                    </>
                  )}
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Save your content to the cloud and get a shareable public URL
                </p>
              </>
            )}

            {/* Auto-save hint */}
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Changes are auto-saved locally
            </div>
          </div>
        )}
      </Tabs>

      {/* Image Cropper Dialog */}
      <Dialog open={isCropperOpen} onOpenChange={setIsCropperOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Adjust Image Focal Point</DialogTitle>
            <DialogDescription>
              Crop and zoom your image to highlight the most important area
            </DialogDescription>
          </DialogHeader>
          {data.heroImage && cardId && (
            <ImageCropper
              imageUrl={data.heroImage}
              aspectRatio={16 / 9}
              onSave={handleSaveCrop}
              onCancel={() => setIsCropperOpen(false)}
              initialCropData={currentCropData}
            />
          )}
        </DialogContent>
      </Dialog>
    </aside>
  );
}

/**
 * VocabularyItemEditor component for editing a single vocabulary item
 */
interface VocabularyItemEditorProps {
  vocab: Vocabulary;
  index: number;
  onUpdate: (vocab: Vocabulary) => void;
  onRemove: () => void;
  canRemove: boolean;
}

function VocabularyItemEditor({
  vocab,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: VocabularyItemEditorProps) {
  const updateField = <K extends keyof Vocabulary>(
    field: K,
    value: Vocabulary[K]
  ) => {
    onUpdate({ ...vocab, [field]: value });
  };

  const vocabTypes: Vocabulary["type"][] = [
    "n.",
    "v.",
    "adj.",
    "adv.",
    "prep.",
    "conj.",
    "pron.",
    "interj.",
  ];

  return (
    <div className="rounded-md border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          Word {index + 1}
        </span>
        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            Remove
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Word */}
        <div className="space-y-1">
          <Label htmlFor={`vocab-word-${index}`} className="text-xs">
            Word
          </Label>
          <Input
            id={`vocab-word-${index}`}
            value={vocab.word}
            onChange={(e) => updateField("word", e.target.value)}
            placeholder="photosynthesis"
            className="h-8"
          />
        </div>

        {/* Type */}
        <div className="space-y-1">
          <Label htmlFor={`vocab-type-${index}`} className="text-xs">
            Type
          </Label>
          <select
            id={`vocab-type-${index}`}
            value={vocab.type}
            onChange={(e) =>
              updateField("type", e.target.value as Vocabulary["type"])
            }
            className="flex h-8 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {vocabTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Pronunciation */}
        <div className="space-y-1">
          <Label htmlFor={`vocab-pronunciation-${index}`} className="text-xs">
            Pronunciation
          </Label>
          <Input
            id={`vocab-pronunciation-${index}`}
            value={vocab.pronunciation}
            onChange={(e) => updateField("pronunciation", e.target.value)}
            placeholder="/ˌfoʊtəʊˈsɪnθəsɪs/"
            className="h-8"
          />
        </div>

        {/* Meaning */}
        <div className="space-y-1">
          <Label htmlFor={`vocab-meaning-${index}`} className="text-xs">
            Meaning
          </Label>
          <Input
            id={`vocab-meaning-${index}`}
            value={vocab.meaning}
            onChange={(e) => updateField("meaning", e.target.value)}
            placeholder="quang hợp"
            className="h-8"
          />
        </div>
      </div>
    </div>
  );
}
