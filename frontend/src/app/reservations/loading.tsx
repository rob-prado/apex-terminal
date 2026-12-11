export default function ReservationsLoading() {
  return (
    <div className="min-h-screen bg-obsidian">
      <div className="border-b border-titanium bg-hangar/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="h-5 w-36 animate-pulse rounded bg-titanium" />
          <div className="flex items-center gap-3">
            <div className="h-7 w-16 animate-pulse rounded bg-titanium" />
            <div className="h-7 w-24 animate-pulse rounded bg-titanium" />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 space-y-2">
          <div className="h-7 w-40 animate-pulse rounded bg-titanium" />
          <div className="h-4 w-72 animate-pulse rounded bg-titanium/70" />
        </div>

        <div className="mb-6 h-20 animate-pulse rounded-xl border border-titanium bg-hangar" />

        <div className="space-y-3 rounded-xl border border-titanium bg-hangar p-5">
          <div className="h-10 animate-pulse rounded bg-obsidian/70" />
          <div className="h-12 animate-pulse rounded bg-obsidian/50" />
          <div className="h-12 animate-pulse rounded bg-obsidian/50" />
          <div className="h-12 animate-pulse rounded bg-obsidian/50" />
        </div>
      </main>
    </div>
  );
}
