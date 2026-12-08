import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FormActions({ pending, submitLabel, cancelHref }: { pending: boolean; submitLabel: string; cancelHref: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button type="submit" size="lg" disabled={pending} className="h-11 sm:w-fit">
        {pending ? "Saving…" : submitLabel}
      </Button>
      <Link href={cancelHref} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 sm:w-fit")}>
        Cancel
      </Link>
    </div>
  );
}
