
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";

export default function IdentityGate() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
    }, 1200);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push('/portal');
    }, 1500);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0F0E16] relative overflow-hidden">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full"></div>

      <div className="z-10 w-full max-w-md px-6">
        <div className="text-center mb-12 space-y-2">
           <h1 className="text-4xl font-black tracking-tighter text-white">
             ConfServ <span className="text-primary">Elite</span>
           </h1>
           <p className="text-muted-foreground text-sm uppercase tracking-[0.3em]">Corporate Event Gateway</p>
        </div>

        <Card className="glass border-white/10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] overflow-hidden">
          <CardHeader className="text-center bg-white/5 py-8 border-b border-white/5">
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="text-primary w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold">Identity Verification</CardTitle>
            <CardDescription className="text-muted-foreground mt-2 px-6">
              {step === 'email' 
                ? "Enter your corporate email to access your secure event portal." 
                : "A 6-digit code has been sent to your email address."}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-8 pb-6 px-8">
            {step === 'email' ? (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Input 
                    type="email" 
                    placeholder="name@company.com" 
                    className="h-12 bg-black/40 border-white/10 focus:ring-primary focus:border-primary text-center text-lg"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-white text-md font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" /> : "Request Access Code"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <div className="flex gap-2 justify-center">
                   {[...Array(6)].map((_, i) => (
                      <Input 
                        key={i}
                        type="text" 
                        maxLength={1} 
                        className="w-10 h-12 text-center text-2xl font-bold bg-black/40 border-white/10 focus:border-primary"
                        onChange={(e) => {
                          if (e.target.value.length === 1 && i < 5) {
                            (e.target.nextElementSibling as HTMLInputElement)?.focus();
                          }
                          setOtp(prev => prev + e.target.value);
                        }}
                      />
                   ))}
                </div>
                <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-white text-md font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" /> : "Verify Identity"}
                </Button>
              </form>
            )}
          </CardContent>

          <CardFooter className="justify-center border-t border-white/5 bg-white/5 py-4">
            <p className="text-xs text-muted-foreground">
              {step === 'email' 
                ? "Secure login with enterprise-grade encryption." 
                : "Didn't receive the code? Resend in 54s"}
            </p>
          </CardFooter>
        </Card>

        <div className="mt-8 flex justify-center gap-6">
           <Button variant="link" className="text-muted-foreground text-xs hover:text-white transition-colors" onClick={() => router.push('/staff')}>Coordinator Access</Button>
           <Button variant="link" className="text-muted-foreground text-xs hover:text-white transition-colors">Help Center</Button>
        </div>
      </div>
    </main>
  );
}
