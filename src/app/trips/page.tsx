import { Suspense } from "react";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/db";
import { trips } from "@/lib/schema";

async function TripsTable() {
  const rows = await db.select().from(trips).orderBy(desc(trips.startDate));
  if (!rows.length) return <p className="text-muted-foreground">No trips yet.</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Start</TableHead>
          <TableHead>End</TableHead>
          <TableHead>Currency</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((trip) => (
          <TableRow key={trip.id} className="relative">
            <TableCell className="font-medium">
              <Link href={`/trips/${trip.id}`} className="after:absolute after:inset-0">
                {trip.name}
              </Link>
            </TableCell>
            <TableCell>{trip.startDate}</TableCell>
            <TableCell>{trip.endDate}</TableCell>
            <TableCell>{trip.mainCurrency}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function TripsPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <h1 className="text-3xl font-extrabold tracking-tight">Your trips</h1>
      <div>
        <Link href="/trips/new" className={buttonVariants({ size: "lg" })}>
          <Plus data-icon="inline-start" />
          Add trip
        </Link>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Loading trips…</p>}>
        <TripsTable />
      </Suspense>
    </main>
  );
}
