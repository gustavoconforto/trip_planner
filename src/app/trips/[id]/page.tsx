import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, BedDouble, Plane, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { db } from "@/lib/db";
import { trips } from "@/lib/schema";
import { tripDays } from "@/lib/tripDays";

const dayActions = [
  ["activities", "Add activity", Plus],
  ["flights", "Add flight", Plane],
  ["lodgings", "Add accommodation", BedDouble],
] as const;

const formatDay = (date: string) =>
  new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

async function Trip({ params }: Pick<PageProps<"/trips/[id]">, "params">) {
  const { id } = await params;
  const [trip] = await db.select().from(trips).where(eq(trips.id, id));
  if (!trip) notFound();
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">{trip.name}</h1>
      <p className="text-muted-foreground">
        {trip.startDate} – {trip.endDate}
      </p>
      <ol className="flex flex-col gap-4">
        {tripDays(trip.startDate, trip.endDate).map((day, i) => (
          <li key={day}>
            <Card>
              <CardHeader>
                <CardTitle>Day {i + 1}</CardTitle>
                <CardDescription>{formatDay(day)}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-start gap-4 text-muted-foreground">
                Nothing planned yet.
                <div className="flex flex-wrap gap-2">
                  {dayActions.map(([path, label, Icon]) => (
                    <Link key={path} href={`/trips/${trip.id}/days/${day}/${path}/new`} className={buttonVariants({ variant: "outline", size: "lg" })}>
                      <Icon data-icon="inline-start" />
                      {label}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function TripPage({ params }: PageProps<"/trips/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <div>
        <Link href="/trips" className={buttonVariants({ variant: "ghost" })}>
          <ArrowLeft data-icon="inline-start" />
          All trips
        </Link>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Loading trip…</p>}>
        <Trip params={params} />
      </Suspense>
    </main>
  );
}
