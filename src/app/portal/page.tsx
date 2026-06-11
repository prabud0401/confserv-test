
"use client";

import { UnifiedSidepanel } from "@/components/communication/UnifiedSidepanel";
import { mockBookings } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Calendar, MapPin, ChevronRight, AlertTriangle, ExternalLink } from "lucide-react";
import Link from "next/link";

export default function PortalDashboard() {
  const activeBooking = mockBookings[0];

  return (
    <div className="min-h-screen bg-[#0F0E16]">
      {/* Top Navbar */}
      <nav className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-black/20 sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-4">
           <h2 className="text-xl font-bold tracking-tight">ConfServ <span className="text-primary">Elite</span></h2>
           <div className="h-4 w-px bg-white/10 hidden md:block" />
           <span className="text-muted-foreground text-sm font-medium hidden md:block">Nexus Innovation Summit</span>
        </div>
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Connected</span>
           </div>
           <Button variant="outline" size="sm" className="bg-white/5 border-white/10">Log Out</Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-8 space-y-8">
        {/* Deadline Monitor Banner */}
        <section className="relative group">
           <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent rounded-2xl -z-10 group-hover:from-amber-500/20 transition-all"></div>
           <Card className="glass border-amber-500/20 overflow-hidden">
              <CardContent className="p-0 flex flex-col md:flex-row items-center">
                 <div className="bg-amber-500/20 p-8 flex items-center justify-center">
                    <AlertTriangle className="w-12 h-12 text-amber-500" />
                 </div>
                 <div className="flex-1 p-6 space-y-1">
                    <h3 className="text-xl font-bold text-amber-100">Critical Cutoff Approaching</h3>
                    <p className="text-muted-foreground text-sm">Your final F&B and AV selections must be locked in within <span className="text-amber-500 font-bold">48 hours</span> to avoid late processing fees.</p>
                 </div>
                 <div className="p-6">
                    <Link href="/portal/workspace">
                      <Button className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-8">Complete Planning Now</Button>
                    </Link>
                 </div>
              </CardContent>
           </Card>
        </section>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Booking Summary */}
           <Card className="lg:col-span-2 glass-dark border-white/5">
              <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
                 <div>
                    <CardTitle className="text-xl font-bold">Event Summary</CardTitle>
                    <p className="text-sm text-muted-foreground">Detailed overview of your upcoming reservation.</p>
                 </div>
                 <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-md px-4 py-1">
                    {activeBooking.status}
                 </Badge>
              </CardHeader>
              <CardContent className="pt-8">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-3">
                       <div className="flex items-center gap-2 text-primary">
                          <Calendar className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-widest">Date</span>
                       </div>
                       <p className="text-lg font-semibold">{activeBooking.date}</p>
                    </div>
                    <div className="space-y-3">
                       <div className="flex items-center gap-2 text-primary">
                          <MapPin className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-widest">Venue</span>
                       </div>
                       <p className="text-lg font-semibold">{activeBooking.location}</p>
                    </div>
                    <div className="space-y-3">
                       <div className="flex items-center gap-2 text-primary">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-widest">Final Cutoff</span>
                       </div>
                       <p className="text-lg font-semibold text-amber-500">{activeBooking.cutoffDate}</p>
                    </div>
                 </div>

                 <div className="mt-12 pt-8 border-t border-white/5 flex flex-wrap gap-4">
                    <Button variant="secondary" className="gap-2">
                       <ExternalLink className="w-4 h-4" /> Download Contract
                    </Button>
                    <Button variant="outline" className="bg-white/5 border-white/10 gap-2">
                       View Floorplans
                    </Button>
                 </div>
              </CardContent>
           </Card>

           {/* Quick Actions / Planning Progress */}
           <Card className="glass-dark border-white/5 h-full">
              <CardHeader>
                 <CardTitle className="text-lg font-bold">Planning Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                 {[
                   { label: 'Food & Beverage', progress: 85, color: 'bg-primary' },
                   { label: 'AV & Production', progress: 30, color: 'bg-secondary' },
                   { label: 'Venue Layout', progress: 100, color: 'bg-green-500' },
                 ].map((item, i) => (
                   <div key={i} className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                         <span className="text-muted-foreground">{item.label}</span>
                         <span className="text-white">{item.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                         <div className={`h-full ${item.color} rounded-full transition-all duration-1000`} style={{ width: `${item.progress}%` }}></div>
                      </div>
                   </div>
                 ))}
                 
                 <div className="pt-6">
                    <Link href="/portal/workspace">
                       <Button className="w-full bg-primary py-6 text-lg group">
                          Enter Workspace <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                       </Button>
                    </Link>
                 </div>
              </CardContent>
           </Card>
        </div>
      </main>

      <UnifiedSidepanel />
    </div>
  );
}
