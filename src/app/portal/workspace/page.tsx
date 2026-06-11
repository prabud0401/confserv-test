
"use client";

import { useState } from "react";
import { PulsingDot } from "@/components/shared/PulsingDot";
import { UnifiedSidepanel } from "@/components/communication/UnifiedSidepanel";
import { AgendaExtractionPanel } from "@/components/ai/AgendaExtractionPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { menuCatalog } from "@/lib/mock-data";
import { Utensils, Beer, Monitor, Layout, FileText, ChevronLeft, ChevronRight, Search, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function PlanningWorkspace() {
  const [activeStep, setActiveStep] = useState("food");
  const [showAiPanel, setShowAiPanel] = useState(false);
  const steps = [
    { id: 'food', label: 'Food', icon: Utensils },
    { id: 'beverage', label: 'Beverage', icon: Beer },
    { id: 'av', label: 'AV', icon: Monitor },
    { id: 'setup', label: 'Setup', icon: Layout },
    { id: 'notes', label: 'Review', icon: FileText },
  ];

  const filteredCatalog = menuCatalog.filter(item => item.category.toLowerCase() === (activeStep === 'notes' ? 'food' : activeStep));

  return (
    <div className="min-h-screen bg-[#0F0E16] flex flex-col">
      {/* Workspace Header */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 glass sticky top-0 z-30">
        <div className="flex items-center gap-6">
           <Button variant="ghost" size="sm" className="text-muted-foreground gap-1" asChild>
              <a href="/portal"><ChevronLeft className="w-4 h-4" /> Back to Dashboard</a>
           </Button>
           <h1 className="text-lg font-bold">Planning Workspace</h1>
        </div>
        <div className="flex items-center gap-8">
           <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-tighter">Budget Utilization</span>
              <span className="text-sm font-mono text-white">$12,450 / $15,000</span>
           </div>
           <PulsingDot />
           <Button variant="outline" className="border-primary/40 text-primary hover:bg-primary/10">Publish Final Version</Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Stepper Navigation */}
        <aside className="w-72 border-r border-white/10 bg-black/40 flex flex-col">
           <div className="p-6">
              <Button 
                onClick={() => setShowAiPanel(true)}
                className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 py-6 mb-8 group"
              >
                <FileText className="mr-2 group-hover:scale-110 transition-transform" /> AI Extract Agenda
              </Button>
              
              <nav className="space-y-1">
                {steps.map((step) => {
                  const Icon = step.icon;
                  const isActive = activeStep === step.id;
                  return (
                    <button
                      key={step.id}
                      onClick={() => setActiveStep(step.id)}
                      className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all ${isActive ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:bg-white/5 hover:text-white'}`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-bold tracking-tight">{step.label}</span>
                      {isActive && <ChevronRight className="ml-auto w-4 h-4" />}
                    </button>
                  );
                })}
              </nav>
           </div>
           
           <div className="mt-auto p-6 bg-black/40 border-t border-white/10">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
                 <span>Items Added</span>
                 <span>4</span>
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between text-sm"><span className="text-muted-foreground">F&B Total</span><span>$4,200</span></div>
                 <div className="flex justify-between text-sm"><span className="text-muted-foreground">AV Total</span><span>$8,250</span></div>
              </div>
           </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-black/10 p-8">
           <div className="max-w-4xl mx-auto space-y-8">
              <div className="flex justify-between items-center">
                 <h2 className="text-3xl font-black tracking-tighter capitalize">{activeStep} Catalog</h2>
                 <div className="flex gap-4">
                    <div className="relative w-64">
                       <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                       <Input placeholder="Search catalog..." className="pl-10 bg-white/5 border-white/10" />
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {filteredCatalog.map((item) => (
                   <Card key={item.id} className="glass-dark border-white/5 hover:border-primary/40 transition-all cursor-pointer group">
                      <CardHeader className="flex flex-row justify-between items-start pb-2">
                         <div className="space-y-1">
                            <Badge variant="secondary" className="bg-white/10 text-[10px]">{item.category}</Badge>
                            <CardTitle className="text-lg font-bold">{item.name}</CardTitle>
                         </div>
                         <div className="text-primary font-mono font-bold">${item.price}</div>
                      </CardHeader>
                      <CardContent>
                         <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{item.description}</p>
                         <Button className="w-full bg-white/5 hover:bg-primary border border-white/10 hover:border-none transition-all group">
                            <Plus className="mr-2 group-hover:rotate-90 transition-transform" /> Add to Plan
                         </Button>
                      </CardContent>
                   </Card>
                 ))}
              </div>
           </div>
        </main>
      </div>

      {showAiPanel && <AgendaExtractionPanel onClose={() => setShowAiPanel(false)} />}
      <UnifiedSidepanel />
    </div>
  );
}
