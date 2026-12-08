import { NewTripForm } from "./NewTripForm";

export default function NewTripPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-6 py-16">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">New trip</h1>
      <NewTripForm />
    </main>
  );
}
