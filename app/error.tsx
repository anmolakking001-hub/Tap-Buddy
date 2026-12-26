'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="page items-center justify-center text-center">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <button type="button" onClick={reset} className="neu-press mt-6 rounded-2xl px-6 py-3 font-semibold">
        Try again
      </button>
    </main>
  );
}
