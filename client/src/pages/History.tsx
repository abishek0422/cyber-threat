import { useScanHistory } from "@/hooks/use-scans";
import { Navigation, MobileNav } from "@/components/Navigation";
import { ScanResultCard } from "@/components/ScanResultCard";
import { motion } from "framer-motion";
import { History as HistoryIcon, ShieldX, Filter } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function History() {
  const { data: scans, isLoading, error } = useScanHistory();
  const [filter, setFilter] = useState<"ALL" | "SAFE" | "MALICIOUS" | "SUSPICIOUS">("ALL");

  const filteredScans = scans?.filter(s => 
    filter === "ALL" ? true : s.prediction === filter
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 pt-24 pb-24 md:pb-12 max-w-5xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight flex items-center gap-3">
              <HistoryIcon className="w-8 h-8 text-primary" />
              Scan History
            </h1>
            <p className="text-muted-foreground mt-2">
              Recent threats and analyses processed by the system.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex p-1 bg-secondary/50 rounded-lg border border-white/5 backdrop-blur-sm">
            {(["ALL", "SAFE", "SUSPICIOUS", "MALICIOUS"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-all duration-200",
                  filter === f 
                    ? "bg-background shadow-sm text-foreground" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-card/50 border border-border animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 text-muted-foreground">
            <ShieldX className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Failed to load history data.</p>
          </div>
        ) : filteredScans?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground bg-card/30 rounded-3xl border border-dashed border-border">
            <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground mb-2">No scans found</h3>
            <p>Adjust your filters or start scanning URLs to populate your history.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredScans?.map((scan, index) => (
              <motion.div
                key={scan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ScanResultCard scan={scan} />
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <MobileNav />
    </div>
  );
}
