import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const highlights = ["Flights", "Stays", "Things to do", "Spending"];

export default function Home() {
  return (
    <main className="relative isolate flex flex-1 flex-col overflow-hidden bg-[oklch(0.14_0.05_295)] font-display text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 size-[140vmax] -translate-1/2 motion-safe:animate-orbit">
          <div className="size-full rounded-full bg-[conic-gradient(from_90deg,#ff3cac,#784ba0,#2b86c5,#00f5a0,#fffb7d,#ff8a3c,#ff3cac)] opacity-70 blur-[64px] motion-safe:animate-trip" />
        </div>
        <div className="absolute -top-[10vh] -left-[20vw] size-[70vmax] rounded-full bg-[radial-gradient(circle,#ff3cac_0%,transparent_65%)] opacity-60 mix-blend-screen motion-safe:animate-drift" />
        <div className="absolute -right-[25vw] -bottom-[15vh] size-[75vmax] rounded-full bg-[radial-gradient(circle,#00f5a0_0%,transparent_65%)] opacity-40 mix-blend-screen motion-safe:animate-drift motion-safe:[animation-delay:-8s] motion-safe:[animation-direction:alternate-reverse]" />
        <div className="absolute inset-0 bg-[repeating-radial-gradient(circle_at_50%_55%,transparent_0_38px,rgb(255_255_255/0.07)_39px_40px)] [mask-image:radial-gradient(circle_at_50%_55%,black,transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(20_8_40/0.35),rgb(20_8_40/0.85)_80%)]" />
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-16 sm:px-10">
        <p className="text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">
          Trip Planner
        </p>

        <h1 className="max-w-[13ch] text-[clamp(2.6rem,9vw,4.5rem)] leading-[1.02] font-extrabold tracking-[-0.04em] text-balance">
          Every trip,{" "}
          <span className="bg-[linear-gradient(90deg,#ff3cac,#fffb7d,#00f5a0,#2b86c5,#ff3cac)] bg-[length:200%_auto] bg-clip-text text-transparent motion-safe:animate-shimmer">
            all in one place.
          </span>
        </h1>

        <p className="max-w-[35rem] text-[clamp(1.06rem,1.5vw,1.25rem)] leading-[1.55] text-pretty text-white/80">
          Flights, stays, plans and spending, each shown in the local time of
          where it happens. Ask about your trip, anytime.
        </p>

        <ul className="flex flex-wrap gap-2">
          {highlights.map((item) => (
            <li
              key={item}
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm text-white/90 backdrop-blur-md"
            >
              {item}
            </li>
          ))}
        </ul>

        <Link
          href="/trips"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-14 w-full rounded-full bg-white px-8 text-base text-[oklch(0.2_0.08_295)] shadow-[0_0_40px_rgb(255_60_172/0.45)] hover:bg-white/90 sm:w-fit",
          )}
        >
          Start planning
          <ArrowRight data-icon="inline-end" />
        </Link>
      </div>
    </main>
  );
}
