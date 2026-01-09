'use client';

/**
 * Studio page - Web Studio for creating educational content cards.
 *
 * Features:
 * - Left sidebar editor for creating content cards
 * - Live preview of the card with real-time updates
 * - Export to PNG image functionality
 * - Auto-save to localStorage
 * - AI-powered content generation
 *
 * @module app/studio/page
 */

import { useState, useCallback, useEffect } from 'react';
import { EditorPanel } from '@/components/cards/EditorPanel';
import { PreviewCard } from '@/components/cards/PreviewCard';
import { toPng } from 'html-to-image';
import { toast } from 'sonner';
import { Undo, Redo } from 'lucide-react';
import { useDesignStore } from '@/lib/stores/design/store';
import type { TopicData } from '@/types/topic';
import type { AIConfig } from '@/components/ai/AISettingsDialog';
import { publishTopic } from '@/lib/supabase/topics';

/**
 * Initial sample data for the card editor
 */
const initialData: TopicData = {
  title: "EM ELLATA",
  heroImage: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&q=80",
  heroQuote: "EM YÊU ÂM NHẠC THÌ ÂM NHẠC PHẢI YÊU EM!",
  mainContentEn: "The recent [controversy] surrounding Vietnamese independent singer Em Ellata has sparked intense discussions about artistic freedom and cultural expression in Vietnam's music industry. Her bold [declaration] regarding music's role in society has resonated with many young artists.",
  mainContentVn: "Cuộc [tranh cãi] gần đây xoay quanh ca sĩ indie Việt Nam Em Ellata đã khơi dậy các cuộc thảo luận sôi nổi về tự do nghệ thuật và biểu hiện văn hóa trong ngành âm nhạc Việt Nam. Lời [tuyên bố] táo bạo của cô về vai trò của âm nhạc trong xã hội đã đồng cảm với nhiều nghệ sĩ trẻ.",
  vocabList: [
    { word: "controversy", type: "n.", pronunciation: "/ˈkɒntrəvɜːsi/", meaning: "tranh cãi" },
    { word: "declaration", type: "n.", pronunciation: "/ˌdek.ləˈreɪ.ʃən/", meaning: "tuyên bố" },
    { word: "resonated", type: "v.", pronunciation: "/ˈrez.ə.neɪ.tɪd/", meaning: "đồng cảm" },
    { word: "expression", type: "n.", pronunciation: "/ɪkˈspreʃ.ən/", meaning: "sự thể hiện" }
  ]
};

/**
 * Local storage key for auto-saving card data
 */
const STORAGE_KEY = 'studio-card-draft';

export default function StudioPage() {
  const [data, setData] = useState<TopicData>(initialData);
  const [isExporting, setIsExporting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [previewScale, setPreviewScale] = useState(0.8);
  const [aiConfig, setAiConfig] = useState<AIConfig | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Design store for undo/redo
  const { undo, redo, canUndo, canRedo, clearHistory } = useDesignStore();

  /**
   * Load saved draft from localStorage on mount
   */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsedData = JSON.parse(saved) as TopicData;
        // Validate the loaded data has required fields
        if (parsedData.title && parsedData.mainContentEn && parsedData.mainContentVn) {
          setData(parsedData);
        }
      }
    } catch (error) {
      console.error('Failed to load saved draft:', error);
    }
  }, []);

  /**
   * Keyboard shortcuts for undo/redo (Ctrl+Z/Cmd+Z and Ctrl+Shift+Z/Cmd+Shift+Z)
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Ctrl+Z or Cmd+Z (undo)
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo()) {
          undo();
          toast.success('Undo successful');
        } else {
          toast.info('Nothing to undo');
        }
      }
      // Check for Ctrl+Shift+Z or Cmd+Shift+Z (redo)
      else if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        if (canRedo()) {
          redo();
          toast.success('Redo successful');
        } else {
          toast.info('Nothing to redo');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo]);

  /**
   * Auto-save to localStorage whenever data changes
   */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  }, [data]);

  /**
   * Update a specific field in the topic data
   */
  const updateField = useCallback(<K extends keyof TopicData>(
    field: K,
    value: TopicData[K]
  ) => {
    setData(prev => ({ ...prev, [field]: value }));
  }, []);

  /**
   * Handle data updates from EditorPanel
   */
  const handleDataChange = useCallback((newData: TopicData) => {
    setData(newData);
  }, []);

  /**
   * Handle AI text analysis and content generation
   */
  const handleAnalyze = useCallback(async (rawText: string) => {
    if (!aiConfig) {
      toast.error("Please configure AI settings first");
      return { success: false };
    }
    if (!rawText.trim()) {
      toast.error("Please enter text to analyze");
      return { success: false };
    }

    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": aiConfig.apiKey,
        },
        body: JSON.stringify({
          rawText,
          provider: aiConfig.provider,
          modelName: aiConfig.modelName,
          baseUrl: aiConfig.baseUrl,
        }),
      });

      const result = await res.json();

      if (res.ok) {
        // Update all form fields with AI-generated data
        setData(result);
        toast.success("Content generated successfully!");
        return { success: true };
      } else {
        toast.error(result.error || "Failed to generate content");
        return { success: false };
      }
    } catch (error) {
      console.error("AI Error:", error);
      toast.error("Failed to connect to AI service");
      return { success: false };
    } finally {
      setIsAnalyzing(false);
    }
  }, [aiConfig]);

  /**
   * Export the card as a PNG image
   */
  const handleExport = useCallback(async () => {
    const element = document.getElementById('export-container');
    
    if (!element) {
      toast.error('Export container not found. Please try again.');
      return;
    }

    setIsExporting(true);

    try {
      // Generate PNG with 2x pixel ratio for Retina/Mobile quality
      // Note: skipFonts option is used as a workaround for "font is undefined" error
      // in html-to-image library when computing font styles on some browsers
      const dataUrl = await toPng(element, {
        pixelRatio: 2,
        quality: 1,
        backgroundColor: '#ffffff',
        cacheBust: true,
        // Skip font processing to avoid "font is undefined" error
        skipFonts: true,
      } as Parameters<typeof toPng>[1]);

      // Create download link
      const link = document.createElement('a');
      link.download = `${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_card.png`;
      link.href = dataUrl;
      link.click();

      toast.success('Card exported successfully!');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export card. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [data.title]);

  /**
   * Handle publish card to database
   */
  const handlePublish = useCallback(async () => {
    setIsPublishing(true);
    try {
      const { data: result, error } = await publishTopic(data);

      if (error) {
        toast.error(error.message || 'Failed to publish card');
        return;
      }

      if (!result) {
        toast.error('Failed to publish card');
        return;
      }

      // Clear undo/redo history after successful publish
      clearHistory();

      // Generate shareable URL
      const shareUrl = `${window.location.origin}/view/${result.id}`;

      // Copy to clipboard
      await navigator.clipboard.writeText(shareUrl);

      // Show success toast with the URL
      toast.success(
        `Card published! Shareable URL copied to clipboard:\n${shareUrl}`,
        { duration: 5000 }
      );
    } catch (error) {
      console.error('Publish failed:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to publish card'
      );
    } finally {
      setIsPublishing(false);
    }
  }, [data]);

  return (
    <div className="flex h-screen w-full bg-slate-100 overflow-hidden">
      {/* Left Sidebar - Editor Panel (40%) */}
      <div className="w-2/5 h-full flex-shrink-0">
        <EditorPanel
          data={data}
          onChange={handleDataChange}
          onExport={handleExport}
          isExporting={isExporting}
          onPublish={handlePublish}
          isPublishing={isPublishing}
          aiConfig={aiConfig}
          onAiConfigChange={setAiConfig}
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
        />
      </div>

      {/* Right Side - Preview Area (60%) */}
      <div className="w-3/5 h-full flex-shrink-0 bg-slate-200 flex flex-col">
        {/* Preview Header */}
        <div className="bg-white border-b px-6 py-3 flex items-center justify-between shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Live Preview</h2>
            <p className="text-xs text-slate-500">Real-time card preview</p>
          </div>
          
          {/* Controls */}
          <div className="flex items-center gap-3">
            {/* Undo/Redo Buttons */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => {
                  if (canUndo()) {
                    undo();
                    toast.success('Undo successful');
                  } else {
                    toast.info('Nothing to undo');
                  }
                }}
                disabled={!canUndo()}
                className="p-2 hover:bg-white rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title="Undo (Ctrl+Z / Cmd+Z)"
              >
                <Undo className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (canRedo()) {
                    redo();
                    toast.success('Redo successful');
                  } else {
                    toast.info('Nothing to redo');
                  }
                }}
                disabled={!canRedo()}
                className="p-2 hover:bg-white rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title="Redo (Ctrl+Shift+Z / Cmd+Shift+Z)"
              >
                <Redo className="w-4 h-4" />
              </button>
            </div>
            
            {/* Scale Controls */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              <span className="text-sm text-slate-600 pl-2">Zoom:</span>
              <button
                onClick={() => setPreviewScale(Math.max(0.5, previewScale - 0.1))}
                className="px-2 py-1 text-sm hover:bg-white rounded transition-colors disabled:opacity-50"
                disabled={previewScale <= 0.5}
              >
                −
              </button>
              <span className="px-2 text-sm font-mono min-w-[3rem] text-center">
                {Math.round(previewScale * 100)}%
              </span>
              <button
                onClick={() => setPreviewScale(Math.min(1.2, previewScale + 0.1))}
                className="px-2 py-1 text-sm hover:bg-white rounded transition-colors disabled:opacity-50"
                disabled={previewScale >= 1.2}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Preview Container */}
        <div className="flex-1 overflow-auto p-8 flex items-start justify-center">
          <div className="transition-transform duration-200 ease-out">
            <PreviewCard data={data} scale={previewScale} />
          </div>
        </div>

        {/* Preview Footer */}
        <div className="bg-white border-t px-6 py-2 text-xs text-slate-500 text-center shadow-sm">
          Export dimensions: 1600×2000px (Retina quality) • {previewScale === 1 ? 'Full size' : `Scaled to ${Math.round(previewScale * 100)}%`}
        </div>
      </div>
    </div>
  );
}
