import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-600 mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold font-display text-gray-900">404</h1>
        <p className="text-lg text-gray-600">Page not found</p>
        <Link href="/">
          <Button variant="default" size="lg" className="mt-4">
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
