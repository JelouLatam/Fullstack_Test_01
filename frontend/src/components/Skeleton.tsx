interface SkeletonProps {
  className?: string;
  lines?: number;
}

export const Skeleton = ({ className = "", lines = 1 }: SkeletonProps) => {
  if (lines === 1) {
    return (
      <div
        className={`animate-pulse bg-gray-200 rounded ${className}`}
        aria-label="Cargando..."
      />
    );
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`animate-pulse bg-gray-200 rounded ${className}`}
          aria-label="Cargando..."
        />
      ))}
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="card">
    <Skeleton className="h-6 w-3/4 mb-4" />
    <Skeleton className="h-4 w-full mb-2" />
    <Skeleton className="h-4 w-5/6" />
  </div>
);

export const StatCardSkeleton = () => (
  <div className="card">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <Skeleton className="h-4 w-24 mb-2" />
        <Skeleton className="h-8 w-16" />
      </div>
      <Skeleton className="w-12 h-12 rounded-lg" />
    </div>
  </div>
);

