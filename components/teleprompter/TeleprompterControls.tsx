'use client';

import { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import {
  Settings2,
  Gauge,
  Type,
  Palette,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useTeleprompterStore } from '@/lib/stores/teleprompter-store';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function TeleprompterControls() {
  const {
    settings,
    setScrollSpeed,
    setFontSize,
    setTextColor,
    setBackgroundColor,
    resetSettings,
  } = useTeleprompterStore();

  const [isTextPickerOpen, setIsTextPickerOpen] = useState(false);
  const [isBgPickerOpen, setIsBgPickerOpen] = useState(false);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="gap-2">
          <Settings2 className="h-5 w-5" />
          Settings
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Teleprompter Settings</DialogTitle>
          <DialogDescription>
            Customize your reading experience with these controls
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Speed Control */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Gauge className="h-5 w-5" />
                Scroll Speed
              </CardTitle>
              <CardDescription>
                Adjust how fast the text scrolls (pixels per second)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Slider
                value={[settings.scrollSpeed]}
                onValueChange={(value) => setScrollSpeed(value[0])}
                min={10}
                max={200}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>10 px/s</span>
                <span className="font-medium text-foreground">
                  {settings.scrollSpeed} px/s
                </span>
                <span>200 px/s</span>
              </div>
            </CardContent>
          </Card>

          {/* Font Size Control */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Type className="h-5 w-5" />
                Font Size
              </CardTitle>
              <CardDescription>
                Adjust the size of the text for better readability
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Slider
                value={[settings.fontSize]}
                onValueChange={(value) => setFontSize(value[0])}
                min={14}
                max={48}
                step={2}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>14px</span>
                <span className="font-medium text-foreground">
                  {settings.fontSize}px
                </span>
                <span>48px</span>
              </div>
              <div className="pt-2">
                <p
                  className="text-center"
                  style={{
                    fontSize: `${Math.min(settings.fontSize, 24)}px`,
                    color: settings.textColor,
                  }}
                >
                  Sample Text Preview
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Color Controls */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Colors
              </CardTitle>
              <CardDescription>
                Customize text and background colors
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Text Color */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Text Color</label>
                  <Dialog open={isTextPickerOpen} onOpenChange={setIsTextPickerOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        <div
                          className="w-4 h-4 rounded border border-border"
                          style={{ backgroundColor: settings.textColor }}
                        />
                        {isTextPickerOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-auto p-4">
                      <HexColorPicker
                        color={settings.textColor}
                        onChange={setTextColor}
                      />
                      <div className="mt-4 text-center text-sm font-mono">
                        {settings.textColor}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div
                  className="h-12 rounded border border-border flex items-center justify-center"
                  style={{
                    backgroundColor: settings.backgroundColor,
                    color: settings.textColor,
                  }}
                >
                  <span style={{ fontSize: `${Math.min(settings.fontSize, 18)}px` }}>
                    Sample Text
                  </span>
                </div>
              </div>

              {/* Background Color */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Background Color</label>
                  <Dialog open={isBgPickerOpen} onOpenChange={setIsBgPickerOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        <div
                          className="w-4 h-4 rounded border border-border"
                          style={{ backgroundColor: settings.backgroundColor }}
                        />
                        {isBgPickerOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-auto p-4">
                      <HexColorPicker
                        color={settings.backgroundColor}
                        onChange={setBackgroundColor}
                      />
                      <div className="mt-4 text-center text-sm font-mono">
                        {settings.backgroundColor}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div
                  className="h-12 rounded border border-border flex items-center justify-center"
                  style={{
                    backgroundColor: settings.backgroundColor,
                    color: settings.textColor,
                  }}
                >
                  <span style={{ fontSize: `${Math.min(settings.fontSize, 18)}px` }}>
                    Sample Text
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reset Button */}
          <div className="flex justify-center pt-4">
            <Button
              variant="outline"
              onClick={resetSettings}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset All Settings
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
