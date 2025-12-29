import { useState } from "react";
import { useAnalyzeUrl } from "@/hooks/use-scans";
import { Navigation, MobileNav } from "@/components/Navigation";
import { ScanResultCard } from "@/components/ScanResultCard";
import { Search, Shield, Zap, Globe, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function Scanner() {
  const [url, setUrl] = useState("");
  const { mutate: analyze, isPending, data: result, error } = useAnalyzeUrl();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    // Basic frontend validation
    try {
      new URL(url);
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL including http:// or https://",
        variant: "destructive",
      });
      return;
    }

    analyze(url, {
      onError: (err) => {
        toast({
          title: "Scan Failed",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/30">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 pt-24 pb-24 md:pb-12 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20 mb-2">
            <Zap className="w-3 h-3 fill-current" /> AI-Powered Threat Detection
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight text-glow">
            Is that link <span className="text-primary">safe?</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Instantly analyze URLs for phishing, malware, and social engineering attacks using advanced AI heuristics.
          </p>
        </motion.div>

        {/* Input Section */}
        <div className="max-w-2xl mx-auto mb-16 relative z-10">
          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-card rounded-xl border border-border p-2 shadow-2xl">
              <div className="pl-4 pr-2 text-muted-foreground">
                <Globe className="w-5 h-5" />
              </div>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste a URL to scan (e.g., https://suspicious-link.com)"
                className="flex-1 bg-transparent border-0 focus-visible:ring-0 text-base md:text-lg h-12 placeholder:text-muted-foreground/50 font-mono"
                disabled={isPending}
              />
              <Button 
                size="lg" 
                type="submit"
                disabled={isPending || !url}
                className="h-12 px-8 rounded-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_0_20px_rgba(var(--primary),0.5)] transition-all duration-300"
              >
                {isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Scanning...
                  </div>
                ) : (
                  "Scan Now"
                )}
              </Button>
            </div>
          </form>

          {/* Quick Stats / Trust Indicators */}
          <div className="mt-8 flex justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <span>Real-time Analysis</span>
            </div>
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-primary" />
              <span>Deep Inspection</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-primary" />
              <span>Zero-day Detection</span>
            </div>
          </div>
        </div>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {isPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12"
            >
              <div className="relative w-24 h-24 mb-6">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-primary animate-pulse" />
                </div>
              </div>
              <h3 className="text-xl font-display font-bold text-foreground">Analyzing Target...</h3>
              <p className="text-muted-foreground mt-2">Checking heuristics, domain reputation, and content patterns.</p>
            </motion.div>
          )}

          {result && !isPending && (
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold font-display">Analysis Result</h2>
                <Button variant="ghost" size="sm" onClick={() => setUrl("")} className="text-muted-foreground hover:text-foreground">
                  Clear
                </Button>
              </div>
              <ScanResultCard scan={result} isLatest={true} />
            </div>
          )}

          {error && !isPending && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto p-6 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/5 text-center"
            >
              <AlertTriangle className="w-10 h-10 text-[var(--danger)] mx-auto mb-4" />
              <h3 className="text-lg font-bold text-[var(--danger)] mb-2">Analysis Failed</h3>
              <p className="text-muted-foreground">{error.message}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <MobileNav />
    </div>
  );
}
