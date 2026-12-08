import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findTripDay } from "@/lib/tripDay";
import { NewActivityForm } from "./NewActivityForm";

async function NewActivity({ params }: Pick<PageProps<"/trips/[id]/days/[date]/activities/new">, "params">) {
  const { id, date } = await params;
  const trip = await findTripDay(id, date);
  if (!trip) notFound();
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">New activity</h1>
      <p className="text-muted-foreground">
        {trip.name} · {date}
      </p>
      <NewActivityForm tripId={id} date={date} />
    </>
  );
}

export default function NewActivityPage({ params }: PageProps<"/trips/[id]/days/[date]/activities/new">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-6 py-16">
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <NewActivity params={params} />
      </Suspense>
    </main>
  );
}
