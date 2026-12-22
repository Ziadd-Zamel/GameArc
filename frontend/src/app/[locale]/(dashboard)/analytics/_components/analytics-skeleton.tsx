import { TableLoadingState } from "@/components/shared/table/table-states";
import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder while an analytics page loads: header, tiles, then a chart or a table */
export default function AnalyticsSkeleton({ variant = "overview" }: { variant?: "overview" | "table" }) {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="flex flex-col gap-4 rounded-xl bg-surface-raised p-3 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-40 bg-surface-neutral" />
          <Skeleton className="h-4 w-56 bg-surface-neutral" />
        </div>
        <Skeleton className="h-10 w-full bg-surface-neutral sm:w-96" />
      </div>
      {variant === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-2xl bg-surface-raised p-4">
                <Skeleton className="h-4 w-20 bg-surface-neutral" />
                <Skeleton className="h-7 w-24 bg-surface-neutral" />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4 rounded-2xl bg-surface-raised p-4">
            <Skeleton className="h-10 w-full bg-surface-neutral" />
            <Skeleton className="h-56 w-full bg-surface-neutral" />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Skeleton className="h-72 w-full rounded-2xl bg-surface-raised" />
            <Skeleton className="h-72 w-full rounded-2xl bg-surface-raised" />
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-10 w-full bg-surface-raised sm:w-70" />
            <Skeleton className="h-10 w-full bg-surface-raised sm:w-45" />
          </div>
          <TableLoadingState rows={8} />
        </>
      )}
    </div>
  );
}
