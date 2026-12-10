import React from "react";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: "sm" | "md" | "lg" | "xl" | "full";
}

const ROUNDED_MAP = {
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};

export const Skeleton: React.FC<SkeletonProps> = ({
  rounded = "lg",
  className = "",
  ...props
}) => {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer ${ROUNDED_MAP[rounded]} ${className}`}
      {...props}
    />
  );
};

export const HeroSkeleton: React.FC = () => (
  <div className="relative w-full min-h-[68vh] sm:min-h-[82vh] overflow-hidden bg-[var(--bg-surface)]">
    <div className="my-container flex min-h-[68vh] sm:min-h-[82vh] flex-col justify-end pb-10 pt-20 sm:pb-16 sm:pt-28 gap-5">
      <div className="flex gap-2">
        <Skeleton className="h-6 w-20" rounded="full" />
        <Skeleton className="h-6 w-16" rounded="full" />
      </div>
      <Skeleton className="h-12 w-3/4 max-w-xl" rounded="xl" />
      <Skeleton className="h-5 w-full max-w-2xl" />
      <Skeleton className="h-5 w-2/3 max-w-xl" />
      <div className="flex gap-3 pt-2">
        <Skeleton className="h-12 w-40" rounded="xl" />
        <Skeleton className="h-12 w-36" rounded="xl" />
      </div>
    </div>
  </div>
);

export const CardSkeleton: React.FC = () => (
  <div className="w-[15.5rem] sm:w-[20rem] lg:w-[24rem] shrink-0 flex flex-col gap-2">
    <Skeleton className="aspect-video w-full" rounded="xl" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-1/2" />
  </div>
);

export const CarouselSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <section className="py-6">
    <div className="my-container">
      <Skeleton className="mb-5 h-7 w-56" rounded="lg" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: count }).map((_, idx) => (
          <CardSkeleton key={idx} />
        ))}
      </div>
    </div>
  </section>
);

export const DetailsSkeleton: React.FC = () => (
  <div className="min-h-screen bg-[var(--bg-canvas)]">
    <div className="my-container py-12 flex flex-col md:flex-row gap-8">
      <Skeleton className="w-64 sm:w-72 aspect-[2/3] shrink-0" rounded="xl" />
      <div className="flex-1 flex flex-col gap-4 pt-4">
        <Skeleton className="h-10 w-3/4" rounded="xl" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20" rounded="full" />
          <Skeleton className="h-6 w-24" rounded="full" />
          <Skeleton className="h-6 w-16" rounded="full" />
        </div>
        <Skeleton className="h-24 w-full max-w-2xl" rounded="xl" />
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-11 w-40" rounded="xl" />
          <Skeleton className="h-11 w-36" rounded="xl" />
        </div>
      </div>
    </div>
  </div>
);
