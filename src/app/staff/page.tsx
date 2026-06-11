
"use client";

import { mockBookings } from "@/lib/mock-data";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, User, MoreHorizontal, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function StaffDashboard() {
  return (
    <div className="min-h-screen bg-[#0F0E16]">
       <nav className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-black/40">
        <div className="flex items-center gap-4">
           <h2 className="text-xl font-bold tracking-tight">Coordinator <span className="text-primary">Studio</span></h2>
        </div>
        <div className="flex items-center gap-4">
           <div className="flex flex-col items-end mr-4">
              <span className="text-xs font-bold">Oscar Management</span>
              <span className="text-[10px] text-muted-foreground">Admin Mode</span>
           </div>
           <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/40">
              <User className="text-primary w-5 h-5" />
           </div>
        </div>
      </nav>

      <main className="p-8 space-y-8 max-w-7xl mx-auto">
         <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
            <div>
               <h1 className="text-3xl font-black tracking-tighter">Booking Queue</h1>
               <p className="text-muted-foreground">Manage client portals and review incoming workspace changes.</p>
            </div>
            <div className="flex gap-2">
               <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Search bookings..." className="pl-10 bg-white/5 border-white/10" />
               </div>
               <Button variant="outline" className="gap-2 bg-white/5 border-white/10">
                  <Filter className="w-4 h-4" /> Filters
               </Button>
               <Button className="bg-primary">New Invitation</Button>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: 'Pending Review', value: '12', color: 'text-amber-500' },
              { label: 'Active Portals', value: '45', color: 'text-primary' },
              { label: 'Unassigned', value: '3', color: 'text-red-500' },
              { label: 'Finalized Today', value: '8', color: 'text-green-500' },
            ].map((stat, i) => (
              <Card key={i} className="glass-dark border-white/5">
                 <CardContent className="pt-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
                    <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
                 </CardContent>
              </Card>
            ))}
         </div>

         <Card className="glass border-white/5 overflow-hidden">
            <Table>
               <TableHeader className="bg-white/5">
                  <TableRow className="border-white/5">
                     <TableHead className="font-bold text-xs uppercase tracking-widest">ID</TableHead>
                     <TableHead className="font-bold text-xs uppercase tracking-widest">Event Name</TableHead>
                     <TableHead className="font-bold text-xs uppercase tracking-widest">Client</TableHead>
                     <TableHead className="font-bold text-xs uppercase tracking-widest">Status</TableHead>
                     <TableHead className="font-bold text-xs uppercase tracking-widest">Cutoff</TableHead>
                     <TableHead className="text-right font-bold text-xs uppercase tracking-widest">Actions</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {mockBookings.map((booking) => (
                    <TableRow key={booking.id} className="border-white/5 hover:bg-white/5 transition-colors">
                       <TableCell className="font-mono text-xs text-muted-foreground">{booking.id}</TableCell>
                       <TableCell className="font-bold">{booking.eventName}</TableCell>
                       <TableCell className="text-sm text-muted-foreground">{booking.clientName}</TableCell>
                       <TableCell>
                          <Badge variant="outline" className={`${booking.status === 'Review' ? 'bg-amber-500/10 text-amber-500 border-amber-500/40' : 'bg-primary/10 text-primary border-primary/40'}`}>
                             {booking.status}
                          </Badge>
                       </TableCell>
                       <TableCell className="text-sm">{booking.cutoffDate}</TableCell>
                       <TableCell className="text-right">
                          <Link href={`/staff/review/${booking.id}`}>
                             <Button variant="ghost" size="sm" className="hover:bg-primary hover:text-white group">
                                Review Changes <ArrowUpRight className="ml-2 w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" />
                             </Button>
                          </Link>
                          <Button variant="ghost" size="icon">
                             <MoreHorizontal className="w-4 h-4" />
                          </Button>
                       </TableCell>
                    </TableRow>
                  ))}
               </TableBody>
            </Table>
         </Card>
      </main>
    </div>
  );
}
