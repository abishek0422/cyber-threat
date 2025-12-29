import { motion } from "framer-motion";
import { CheckCircle, AlertTriangle, XCircle, ThumbsUp, ThumbsDown, Globe, Search, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Scan } from "@shared/schema";
import { useSubmitFeedback } from "@/hooks/use-scans";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ScanResultCardProps {
  scan: Scan;
  isLatest?: boolean;
}

export function ScanResultCard({ scan, isLatest = false }: ScanResultCardProps) {
  const { mutate: submitFeedback, isPending: isSubmittingFeedback } = useSubmitFeedback();
  const [feedbackSent, setFeedbackSent] = useState(false);

  const isSafe = scan.prediction === "SAFE";
  const isSuspicious = scan.prediction === "SUSPICIOUS";
  const isMalicious = scan.prediction === "MALICIOUS";

  const StatusIcon = isSafe ? CheckCircle : isSuspicious ? AlertTriangle : XCircle;
  const statusColor = isSafe ? "text-[var(--success)]" : isSuspicious ? "text-[var(--warning)]" : "text-[var(--danger)]";
  const bgGradient = isSafe 
    ? "from-[var(--success)]/10 to-transparent" 
    : isSuspicious 
      ? "from-[var(--warning)]/10 to-transparent" 
      : "from-[var(--danger)]/10 to-transparent";
  
  const borderColor = isSafe ? "border-[var(--success)]/20" : isSuspicious ? "border-[var(--warning)]/20" : "border-[var(--danger)]/20";

  const handleFeedback = (isCorrect: boolean) => {
    submitFeedback(
      { scanId: scan.id, isCorrect },
      {
        onSuccess: () => setFeedbackSent(true),
      }
    );
  };

  const container = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 20 } }
  };

  return (
    <motion.div
      variants={container}
      initial={isLatest ? "hidden" : undefined}
      animate={isLatest ? "show" : undefined}
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-card p-6 shadow-xl transition-all hover:shadow-2xl hover:border-primary/20",
        borderColor,
        isLatest ? "shadow-2xl ring-1 ring-primary/20" : ""
      )}
    >
      {/* Background Gradient Mesh */}
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none", bgGradient)} />
      
      {/* Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex gap-4">
          <div className={cn("p-3 rounded-xl bg-background/50 backdrop-blur-sm border border-white/5", statusColor)}>
            <StatusIcon className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className={cn("text-2xl font-display font-bold tracking-tight", statusColor)}>
                {scan.prediction}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-background/50 text-muted-foreground border border-white/5">
                {scan.confidence}% CONFIDENCE
              </span>
            </div>
            <p className="text-muted-foreground font-mono text-sm break-all max-w-md">
              {scan.url}
            </p>
          </div>
        </div>

        {/* Feedback Actions */}
        {!feedbackSent ? (
          <div className="flex items-center gap-2 bg-background/30 p-1.5 rounded-lg backdrop-blur-sm border border-white/5 self-start">
            <span className="text-xs text-muted-foreground font-medium px-2">Accurate?</span>
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-8 w-8 hover:bg-[var(--success)]/20 hover:text-[var(--success)]"
              onClick={() => handleFeedback(true)}
              disabled={isSubmittingFeedback}
            >
              <ThumbsUp className="w-4 h-4" />
            </Button>
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-8 w-8 hover:bg-[var(--danger)]/20 hover:text-[var(--danger)]"
              onClick={() => handleFeedback(false)}
              disabled={isSubmittingFeedback}
            >
              <ThumbsDown className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="text-xs text-[var(--success)] font-medium bg-[var(--success)]/10 px-3 py-1.5 rounded-full border border-[var(--success)]/20 self-start">
            Feedback Submitted
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="relative z-10 mt-6 p-4 rounded-xl bg-background/40 border border-white/5 backdrop-blur-sm">
        <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <Search className="w-4 h-4 text-primary" /> Analysis Report
        </h4>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {scan.explanation}
        </p>
      </div>

      {/* Features Grid */}
      <div className="relative z-10 mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
        {/* We can cast features to any record for display since jsonb is loose */}
        {Object.entries(scan.features as Record<string, any>).slice(0, 3).map(([key, value]) => (
          <div key={key} className="flex items-center gap-2 p-2 rounded-lg bg-background/20 border border-white/5">
            <ShieldCheck className="w-3 h-3 text-primary/70" />
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <span className="text-xs font-mono text-foreground font-medium truncate max-w-[100px]">
                {String(value)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
