"use client"

import React from 'react';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { HistorySidebarContent } from '@/components/HistorySidebarContent';
import { HistoryItem, saveToHistory } from '@/lib/history';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GraduationCap, Languages, Copy, Check, Send, Sparkles, Plus, Menu, Camera, X, Image as ImageIcon } from 'lucide-react';
import { generateMultilingualHomeworkSolution } from '@/ai/flows/generate-multilingual-homework-solution';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Language = 'Bangla' | 'English' | 'Hindi';

export default function PathshalaAI() {
  const [question, setQuestion] = React.useState('');
  const [inputLanguage, setInputLanguage] = React.useState<Language>('English');
  const [outputLanguage, setOutputLanguage] = React.useState<Language>('English');
  const [solution, setSolution] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [selectedHistoryId, setSelectedHistoryId] = React.useState<string | undefined>();
  const [photoDataUri, setPhotoDataUri] = React.useState<string | null>(null);
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSolve = async () => {
    if (!question.trim() && !photoDataUri) {
      toast({
        variant: "destructive",
        title: "Input required",
        description: "Please enter a question or upload a photo."
      });
      return;
    }

    setIsLoading(true);
    setSolution(null);
    setSelectedHistoryId(undefined);

    try {
      const result = await generateMultilingualHomeworkSolution({
        question: question.trim() || undefined,
        photoDataUri: photoDataUri || undefined,
        inputLanguage,
        outputLanguage
      });

      setSolution(result.solution);
      saveToHistory({
        question: question.trim() || "Question from image",
        solution: result.solution,
        inputLanguage,
        outputLanguage
      });
      
      // Trigger history update
      window.dispatchEvent(new Event('history-updated'));
      
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: "Failed to generate a solution. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (solution) {
      navigator.clipboard.writeText(solution);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied to clipboard",
        description: "Solution text has been copied."
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhotoDataUri(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setQuestion(item.question);
    setSolution(item.solution);
    setInputLanguage(item.inputLanguage as Language);
    setOutputLanguage(item.outputLanguage as Language);
    setSelectedHistoryId(item.id);
    setPhotoDataUri(null);
  };

  const startNew = () => {
    setQuestion('');
    setSolution(null);
    setSelectedHistoryId(undefined);
    setPhotoDataUri(null);
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl text-primary-foreground shadow-lg shadow-primary/20">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-primary">Pathshala AI</h1>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Learning Reinvented</p>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <div className="px-4 py-2">
            <Button 
              variant="outline" 
              className="w-full justify-start gap-2 border-primary/20 hover:border-primary/50 hover:bg-primary/5"
              onClick={startNew}
            >
              <Plus className="w-4 h-4 text-primary" />
              New Problem
            </Button>
          </div>
          <HistorySidebarContent onSelectItem={handleSelectHistory} selectedId={selectedHistoryId} />
        </SidebarContent>
      </Sidebar>

      <SidebarInset className="bg-background/50">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-md px-6">
          <SidebarTrigger>
            <Menu className="h-5 w-5" />
          </SidebarTrigger>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs font-medium text-muted-foreground bg-white/50 px-3 py-1.5 rounded-full border">
              <Languages className="w-3 h-3" />
              <span>Bangla • English • Hindi</span>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-8 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <section className="space-y-4">
            <div className="text-center md:text-left space-y-2">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">What's your homework today?</h2>
              <p className="text-muted-foreground text-lg">Input text or snap a photo of your question.</p>
            </div>

            <Card className="border-none shadow-2xl shadow-primary/5 bg-white overflow-hidden">
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Input Language</label>
                    <Select value={inputLanguage} onValueChange={(val) => setInputLanguage(val as Language)}>
                      <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none transition-all hover:bg-muted/50 focus:ring-primary">
                        <SelectValue placeholder="Question Language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Bangla">Bangla (বাংলা)</SelectItem>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Hindi">Hindi (हिन्दी)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Output Language</label>
                    <Select value={outputLanguage} onValueChange={(val) => setOutputLanguage(val as Language)}>
                      <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none transition-all hover:bg-muted/50 focus:ring-primary">
                        <SelectValue placeholder="Solution Language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Bangla">Bangla (বাংলা)</SelectItem>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Hindi">Hindi (हिन्दी)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="relative group">
                    <Textarea
                      placeholder="Type or paste your homework question here..."
                      className="min-h-[180px] text-lg p-6 rounded-2xl bg-muted/20 border-2 border-transparent focus:border-primary/20 focus:ring-0 transition-all resize-none group-hover:bg-muted/30"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />
                  </div>

                  {photoDataUri && (
                    <div className="relative w-full max-w-sm mx-auto animate-in zoom-in-95 duration-200">
                      <img 
                        src={photoDataUri} 
                        alt="Question" 
                        className="rounded-xl border-4 border-white shadow-xl w-full object-cover aspect-video"
                      />
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        className="absolute -top-3 -right-3 rounded-full h-8 w-8 shadow-lg"
                        onClick={removePhoto}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row items-center gap-4">
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileChange}
                    />
                    <Button 
                      variant="outline" 
                      className="w-full md:w-auto rounded-xl h-12 gap-2 border-dashed border-2 border-primary/20 hover:border-primary/50 hover:bg-primary/5"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="w-5 h-5 text-primary" />
                      Upload Photo
                    </Button>
                    
                    <div className="flex-1" />

                    <Button 
                      onClick={handleSolve} 
                      disabled={isLoading}
                      className="w-full md:w-auto rounded-full px-8 py-6 h-auto text-lg font-bold shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 bg-primary hover:bg-primary/90"
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Solving...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          Solve Now
                          <Send className="w-5 h-5" />
                        </div>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {(isLoading || solution) && (
            <section className="animate-in fade-in slide-in-from-top-4 duration-700">
              <Card className={cn(
                "border-none shadow-2xl transition-all overflow-hidden",
                isLoading ? "bg-muted/20" : "bg-white"
              )}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-muted/30 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Pathshala AI Solution</CardTitle>
                      <CardDescription>Step-by-step guidance in {outputLanguage}</CardDescription>
                    </div>
                  </div>
                  {solution && !isLoading && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleCopy}
                      className="rounded-full hover:bg-muted h-10 w-10"
                    >
                      {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="p-8">
                  {isLoading ? (
                    <div className="space-y-4">
                      <div className="h-4 bg-primary/5 rounded w-3/4 animate-pulse" />
                      <div className="h-4 bg-primary/5 rounded w-1/2 animate-pulse" />
                      <div className="h-4 bg-primary/5 rounded w-2/3 animate-pulse" />
                      <div className="h-4 bg-primary/5 rounded w-4/5 animate-pulse" />
                      <div className="pt-8 flex flex-col items-center justify-center gap-4 text-primary/40">
                        <div className="w-12 h-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
                        <p className="font-medium">AI is thinking about the solution...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="prose prose-lg max-w-none prose-primary whitespace-pre-wrap leading-relaxed text-foreground/90 font-medium">
                      {solution}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}

          {!solution && !isLoading && (
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
              {[
                { icon: <ImageIcon />, title: "Photo Solve", desc: "Scan problems with your camera" },
                { icon: <Languages />, title: "3 Languages", desc: "Bangla, Hindi, and English support" },
                { icon: <Sparkles />, title: "Instant Solve", desc: "Get comprehensive answers in seconds" }
              ].map((feature, i) => (
                <div key={i} className="flex flex-col items-center text-center p-6 rounded-2xl bg-white shadow-sm border border-muted/40 space-y-3">
                  <div className="p-3 bg-primary/5 text-primary rounded-xl">
                    {React.cloneElement(feature.icon as React.ReactElement, { className: "w-6 h-6" })}
                  </div>
                  <h3 className="font-bold text-lg">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </section>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
