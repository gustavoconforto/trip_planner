import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findTripDay } from "@/lib/tripDay";
import { NewFlightForm } from "./NewFlightForm";

async function NewFlight({ params }: Pick<PageProps<"/trips/[id]/days/[date]/flights/new">, "params">) {
  const { id, date } = await params;
  const trip = await findTripDay(id, date);
  if (!trip) notFound();
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">New flight</h1>
      <p className="text-muted-foreground">
        {trip.name} · {date}
      </p>
      <NewFlightForm tripId={id} date={date} />
    </>
  );
}

export default function NewFlightPage({ params }: PageProps<"/trips/[id]/days/[date]/flights/new">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-6 py-16">
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <NewFlight params={params} />
      </Suspense>
    </main>
  );
}
