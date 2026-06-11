
"use client";

import { mockDiffs, mockBookings } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Check, X, History, FileText, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function ReviewWorkspace() {
  return (
    <div className="min-h-screen bg-[#0F0E16] flex flex-col">
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 glass sticky top-0 z-30">
        <div className="flex items-center gap-6">
           <Button variant="ghost" size="sm" className="text-muted-foreground gap-1" asChild>
              <Link href="/staff"><ChevronLeft className="w-4 h-4" /> Back to Queue</Link>
           </Button>
           <div className="h-4 w-px bg-white/10" />
           <div className="flex items-center gap-3">
              <h1 className="text-sm font-bold uppercase tracking-widest">Reviewing: Global Tech Summit 2025</h1>
              <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/40 text-[10px]">Awaiting Approval</Badge>
           </div>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="border-red-500/40 text-red-500 hover:bg-red-500/10 gap-2">
              <X className="w-4 h-4" /> Reject Changes
           </Button>
           <Button className="bg-green-600 hover:bg-green-500 text-white gap-2">
              <Check className="w-4 h-4" /> Approve & Sync
           </Button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
         {/* Sidebar Stats */}
         <aside className="lg:col-span-3 border-r border-white/10 p-6 bg-black/20 overflow-y-auto">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6">Change Summary</h3>
            <div className="space-y-4">
               <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-1">
                  <p className="text-xs text-muted-foreground">Total Modifications</p>
                  <p className="text-2xl font-black text-white">4 Items</p>
               </div>
               <div className="p-4 bg-green-500/10 rounded-xl border border-green-500/20 space-y-1">
                  <p className="text-xs text-green-500 font-bold uppercase tracking-widest">Budget Impact</p>
                  <p className="text-2xl font-black text-white">+$840.00</p>
               </div>
            </div>

            <div className="mt-12 space-y-6">
               <h4 className="text-xs font-bold uppercase text-muted-foreground">Audit Log</h4>
               <div className="space-y-6 relative pl-4 border-l border-white/10">
                  {[
                    { time: '2h ago', action: 'Client updated F&B', user: 'Sarah J.' },
                    { time: '5h ago', action: 'AI extracted agenda', user: 'Oscar AI' },
                    { time: '1d ago', action: 'Draft initialized', user: 'System' },
                  ].map((log, i) => (
                    <div key={i} className="relative">
                       <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-white/20 border-2 border-background"></div>
                       <p className="text-xs font-bold text-white">{log.action}</p>
                       <p className="text-[10px] text-muted-foreground">{log.user} • {log.time}</p>
                    </div>
                  ))}
               </div>
            </div>
         </aside>

         {/* Diff Workspace */}
         <div className="lg:col-span-9 bg-black/40 p-8 overflow-y-auto">
            <div className="max-w-5xl mx-auto space-y-10">
               <div className="flex items-center gap-3 p-4 bg-secondary/10 border border-secondary/20 rounded-xl">
                  <AlertCircle className="text-secondary w-5 h-5" />
                  <p className="text-sm text-secondary-foreground">Comparing <span className="font-bold">Latest Client Submission</span> vs <span className="font-bold">Current Contract</span></p>
               </div>

               <section className="space-y-4">
                  <div className="grid grid-cols-2 px-6 text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                     <span>Contracted (Original)</span>
                     <span>Client Workspace (New)</span>
                  </div>

                  <div className="space-y-px">
                     {mockDiffs.map((diff, i) => (
                       <div key={i} className="glass-dark border border-white/5 rounded-xl overflow-hidden group">
                          <div className="px-6 py-2 bg-white/5 border-b border-white/5 flex justify-between items-center">
                             <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{diff.field}</span>
                             <Badge className="text-[9px] bg-primary/20 text-primary uppercase">{diff.type}</Badge>
                          </div>
                          <div className="grid grid-cols-2 divide-x divide-white/5">
                             <div className="p-6 font-code text-sm">
                                {diff.oldValue ? (
                                   <div className="bg-red-500/10 text-red-400 p-3 rounded border border-red-500/20 line-through decoration-red-500/50">
                                      {diff.oldValue}
                                   </div>
                                ) : (
                                   <div className="text-muted-foreground italic opacity-30 px-3">--- Empty ---</div>
                                )}
                             </div>
                             <div className="p-6 font-code text-sm">
                                <div className="bg-green-500/10 text-green-400 p-3 rounded border border-green-500/20">
                                   {diff.newValue}
                                </div>
                             </div>
                          </div>
                       </div>
                     ))}
                  </div>
               </section>

               <div className="pt-12 flex justify-center border-t border-white/10">
                  <div className="text-center space-y-4">
                     <History className="w-12 h-12 text-muted-foreground/30 mx-auto" />
                     <p className="text-muted-foreground text-sm">No more changes to review for this section.</p>
                     <Button variant="link" className="text-primary font-bold">Scroll back to top</Button>
                  </div>
               </div>
            </div>
         </div>
      </main>
    </div>
  );
}
