
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { FileText, Database, Package, CheckCircle2, Loader2, X } from "lucide-react";
import { extractAgendaDetails, AiAgendaExtractionOutput } from "@/ai/flows/ai-agenda-extraction";
import { Badge } from "@/components/ui/badge";

export function AgendaExtractionPanel({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<number>(0);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [result, setResult] = useState<AiAgendaExtractionOutput | null>(null);

  const startExtraction = async () => {
    setStep(1);
    const progressSteps = [10, 25, 70, 100];
    
    for (const p of progressSteps) {
      setLoadingProgress(p);
      await new Promise(r => setTimeout(r, 800));
    }

    // Mock PDF data URI for demonstration
    const mockPdfUri = "data:application/pdf;base64,JVBERi0xLjQKJ...";
    try {
      const data = await extractAgendaDetails({ pdfDataUri: mockPdfUri });
      setResult(data);
      setStep(2);
    } catch (e) {
      console.error(e);
      setStep(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 glass flex items-center justify-center p-4 lg:p-12 overflow-hidden">
      <Button variant="ghost" size="icon" className="absolute top-4 right-4" onClick={onClose}>
        <X className="w-6 h-6" />
      </Button>

      {step === 0 && (
        <Card className="max-w-md w-full glass-dark text-center py-12">
          <CardContent className="space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <FileText className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">AI Agenda Extraction</h2>
              <p className="text-muted-foreground">Upload your PDF agenda and let Oscar map it to our service catalog instantly.</p>
            </div>
            <Button size="lg" className="w-full bg-primary hover:bg-primary/90" onClick={startExtraction}>
              Select PDF & Process
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <div className="max-w-md w-full space-y-8 text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
          <div className="space-y-4">
            <Progress value={loadingProgress} className="h-2" />
            <p className="text-sm font-medium animate-pulse">
              {loadingProgress < 25 && "Reading Document structure..."}
              {loadingProgress >= 25 && loadingProgress < 70 && "Extracting session details..."}
              {loadingProgress >= 70 && "Mapping to Menu Catalog..."}
            </p>
          </div>
        </div>
      )}

      {step === 2 && result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full h-full max-h-[85vh]">
          {/* Panel 1: Source Simulation */}
          <Card className="glass-dark flex flex-col h-full">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Source PDF Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0 flex items-center justify-center bg-black/40">
               <div className="p-8 space-y-4 opacity-50 select-none pointer-events-none">
                  <div className="h-4 w-48 bg-white/20 rounded"></div>
                  <div className="h-4 w-32 bg-white/10 rounded"></div>
                  <div className="space-y-2 pt-8">
                     <div className="h-2 w-full bg-white/5 rounded"></div>
                     <div className="h-2 w-full bg-white/5 rounded"></div>
                     <div className="h-2 w-3/4 bg-white/5 rounded"></div>
                  </div>
               </div>
            </CardContent>
          </Card>

          {/* Panel 2: Extracted Data */}
          <Card className="glass-dark flex flex-col h-full">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-secondary" /> Extracted Agenda
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="space-y-1">
                <h4 className="text-lg font-bold text-primary">{result.extractedDetails.eventName}</h4>
                <p className="text-xs text-muted-foreground">{result.extractedDetails.eventDate} • {result.extractedDetails.eventTime} • {result.extractedDetails.duration}</p>
              </div>
              <div className="space-y-3">
                {result.extractedDetails.agendaItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white/5 rounded-lg border border-white/5">
                    <span className="text-[10px] font-mono text-secondary">{item.time}</span>
                    <h5 className="text-sm font-semibold">{item.title}</h5>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Panel 3: Mapped Catalog */}
          <Card className="glass-dark flex flex-col h-full border-primary/20">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-sm flex items-center gap-2">
                <Package className="w-4 h-4 text-green-400" /> Mapped Catalog Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
              {result.suggestedCatalogItems.map((item, idx) => (
                <div key={idx} className="p-4 bg-primary/5 rounded-lg border border-primary/20 relative group overflow-hidden">
                   <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                   </div>
                   <Badge variant="outline" className="mb-2 border-primary/40 text-primary text-[10px]">{item.category}</Badge>
                   <h5 className="text-sm font-bold text-white mb-1">{item.suggestedItem}</h5>
                   <p className="text-xs text-muted-foreground italic">"{item.justification}"</p>
                </div>
              ))}
              <Button className="w-full mt-4 bg-green-600 hover:bg-green-500 text-white">
                Add Selected to Planning
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
