import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground p-4">
      <div className="bg-card w-full max-w-md border border-border rounded-2xl p-8 shadow-2xl text-center">
        <div className="w-16 h-16 bg-[var(--danger)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-[var(--danger)]" />
        </div>
        
        <h1 className="text-4xl font-display font-bold mb-2">404</h1>
        <h2 className="text-xl font-semibold mb-4 text-muted-foreground">Page Not Found</h2>
        
        <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
          The requested resource could not be located on this server. It may have been moved or deleted.
        </p>
        
        <Link href="/" className="inline-flex items-center justify-center w-full px-6 py-3 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200">
          Return to Scanner
        </Link>
      </div>
    </div>
  );
}
