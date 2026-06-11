
"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Bot, Ticket, Send, User, ChevronRight } from "lucide-react";
import { askOscar } from "@/ai/flows/oscar-help-bot";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { mockTickets } from "@/lib/mock-data";

export function UnifiedSidepanel() {
  const [oscarInput, setOscarInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'oscar', text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAskOscar = async () => {
    if (!oscarInput.trim()) return;
    const userMsg = oscarInput;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setOscarInput("");
    setIsLoading(true);

    try {
      const response = await askOscar({ question: userMsg });
      setChatHistory(prev => [...prev, { role: 'oscar', text: response.answer }]);
    } catch (e) {
      setChatHistory(prev => [...prev, { role: 'oscar', text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl bg-primary text-white border-none hover:scale-105 transition-transform">
          <MessageSquare className="w-6 h-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 glass border-l border-white/10">
        <Tabs defaultValue="oscar" className="h-full flex flex-col">
          <SheetHeader className="p-4 border-b border-white/10 bg-black/20">
            <div className="flex items-center justify-between mb-4">
               <SheetTitle className="text-primary font-bold tracking-tight">Support Hub</SheetTitle>
               <Badge variant="secondary" className="bg-secondary/20 text-secondary">Active</Badge>
            </div>
            <TabsList className="grid grid-cols-3 bg-black/40 h-11">
              <TabsTrigger value="oscar" className="gap-2 data-[state=active]:bg-primary"><Bot className="w-4 h-4" /> Oscar</TabsTrigger>
              <TabsTrigger value="chat" className="gap-2 data-[state=active]:bg-primary"><User className="w-4 h-4" /> Chat</TabsTrigger>
              <TabsTrigger value="tickets" className="gap-2 data-[state=active]:bg-primary"><Ticket className="w-4 h-4" /> Tickets</TabsTrigger>
            </TabsList>
          </SheetHeader>

          <TabsContent value="oscar" className="flex-1 flex flex-col m-0 p-4">
            <ScrollArea className="flex-1 pr-4">
               <div className="space-y-4">
                 <div className="bg-primary/10 border border-primary/20 p-4 rounded-2xl rounded-tl-none">
                    <p className="text-xs font-bold text-primary mb-1 uppercase tracking-widest">Oscar Bot</p>
                    <p className="text-sm">Hi, I'm Oscar. Ask me anything about ConfServ Elite policies, F&B cutoffs, or AV procedures.</p>
                 </div>
                 {chatHistory.map((msg, i) => (
                   <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[85%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-secondary rounded-tr-none' : 'bg-primary/10 border border-primary/20 rounded-tl-none'}`}>
                        <p className="text-sm">{msg.text}</p>
                      </div>
                   </div>
                 ))}
                 {isLoading && (
                   <div className="flex items-center gap-2 text-muted-foreground text-xs animate-pulse">
                      <Bot className="w-4 h-4" /> Oscar is thinking...
                   </div>
                 )}
               </div>
            </ScrollArea>
            <div className="mt-4 flex gap-2 pt-4 border-t border-white/10">
              <Input 
                placeholder="Ask Oscar..." 
                className="bg-black/20 border-white/10"
                value={oscarInput}
                onChange={(e) => setOscarInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskOscar()}
              />
              <Button size="icon" className="bg-primary" onClick={handleAskOscar}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="chat" className="flex-1 flex flex-col m-0 p-6 items-center justify-center text-center space-y-4">
             <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center">
                <User className="w-8 h-8 text-secondary" />
             </div>
             <div className="space-y-2">
                <h3 className="font-bold">Live Coordinator Chat</h3>
                <p className="text-sm text-muted-foreground">Connecting you to an expert. Typical wait time is &lt; 2 minutes.</p>
             </div>
             <Button className="bg-secondary hover:bg-secondary/90">Start Session</Button>
          </TabsContent>

          <TabsContent value="tickets" className="flex-1 m-0 p-4 space-y-4">
             {mockTickets.map(ticket => (
                <div key={ticket.id} className="p-4 rounded-xl glass-dark border border-white/5 hover:border-primary/40 transition-colors cursor-pointer group">
                   <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">{ticket.id}</span>
                      <Badge variant={ticket.priority === 'high' ? 'destructive' : 'secondary'} className="text-[10px]">
                        {ticket.priority}
                      </Badge>
                   </div>
                   <h4 className="text-sm font-semibold group-hover:text-primary transition-colors">{ticket.subject}</h4>
                   <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-muted-foreground">Status: {ticket.status}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                   </div>
                </div>
             ))}
             <Button variant="outline" className="w-full border-dashed border-white/20 mt-4">Create New Ticket</Button>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
