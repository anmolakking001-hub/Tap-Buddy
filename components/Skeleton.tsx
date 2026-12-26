export default function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex w-full flex-col gap-4" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton h-24 rounded-3xl" />)}
    </div>
  );
}
