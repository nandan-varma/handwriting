import { FileQuestion } from "lucide-react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { useDocumentTitle } from "@/lib/use-document-title";

export function NotFound() {
  useDocumentTitle("Page Not Found - Hand Written Text Generator");

  return (
    <main className="flex h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <FileQuestion className="size-12 text-muted-foreground opacity-50" />
      <h1 className="text-2xl font-bold">Page Not Found</h1>
      <p className="text-sm text-muted-foreground">
        The page you are looking for does not exist.
      </p>
      <Link to="/" className={buttonVariants({ variant: "outline" })}>
        Back to Generator
      </Link>
    </main>
  );
}
