"use client";

import * as React from "react";
import { Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type AIConfig = {
  provider: "openai" | "anthropic" | "google" | "local";
  apiKey: string;
  modelName: string;
  baseUrl?: string;
};

const DEFAULT_CONFIG: AIConfig = {
  provider: "openai",
  apiKey: "",
  modelName: "gpt-4o",
  baseUrl: "http://localhost:11434/v1",
};

const STORAGE_KEY = "studio-ai-config";

interface AISettingsDialogProps {
  onConfigChange: (config: AIConfig) => void;
}

export function AISettingsDialog({ onConfigChange }: AISettingsDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [config, setConfig] = React.useState<AIConfig>(DEFAULT_CONFIG);
  const [localBaseUrl, setLocalBaseUrl] = React.useState(DEFAULT_CONFIG.baseUrl);

  // Load saved config on mount
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsedConfig = JSON.parse(saved) as AIConfig;
        setConfig(parsedConfig);
        setLocalBaseUrl(parsedConfig.baseUrl || DEFAULT_CONFIG.baseUrl);
      }
    } catch (error) {
      console.error("Failed to load AI config:", error);
    }
  }, []);

  const handleSave = () => {
    const configToSave = config.provider === "local"
      ? { ...config, baseUrl: localBaseUrl }
      : config;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(configToSave));
      onConfigChange(configToSave);
      setOpen(false);
    } catch (error) {
      console.error("Failed to save AI config:", error);
    }
  };

  const handleProviderChange = (value: AIConfig["provider"]) => {
    setConfig((prev) => ({ ...prev, provider: value }));
  };

  const handleApiKeyChange = (value: string) => {
    setConfig((prev) => ({ ...prev, apiKey: value }));
  };

  const handleModelNameChange = (value: string) => {
    setConfig((prev) => ({ ...prev, modelName: value }));
  };

  const handleBaseUrlChange = (value: string) => {
    setLocalBaseUrl(value);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="h-4 w-4" />
          <span className="sr-only">AI Settings</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>AI Configuration (BYOK)</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {/* Provider Selection */}
          <div className="grid gap-2">
            <Label htmlFor="provider">Provider</Label>
            <Select
              value={config.provider}
              onValueChange={handleProviderChange}
            >
              <SelectTrigger id="provider">
                <SelectValue placeholder="Select provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                <SelectItem value="google">Google Gemini</SelectItem>
                <SelectItem value="local">Local (Ollama/LM Studio)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* API Key - Hidden for local providers */}
          {config.provider !== "local" && (
            <div className="grid gap-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={config.apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder="Enter your API key"
              />
              <p className="text-xs text-muted-foreground">
                Keys are stored locally in your browser
              </p>
            </div>
          )}

          {/* Base URL - Only shown for local providers */}
          {config.provider === "local" && (
            <div className="grid gap-2">
              <Label htmlFor="baseUrl">Base URL</Label>
              <Input
                id="baseUrl"
                value={localBaseUrl}
                onChange={(e) => handleBaseUrlChange(e.target.value)}
                placeholder="http://localhost:11434/v1"
              />
            </div>
          )}

          {/* Model Name */}
          <div className="grid gap-2">
            <Label htmlFor="modelName">Model Name</Label>
            <Input
              id="modelName"
              value={config.modelName}
              onChange={(e) => handleModelNameChange(e.target.value)}
              placeholder="gpt-4o, claude-3-5..., llama3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
