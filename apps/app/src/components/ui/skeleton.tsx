type SkeletonProps = {
  className?: string;
};

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <span
      className={["block animate-pulse rounded-md bg-[#d9e5dd]", className].filter(Boolean).join(" ")}
      aria-hidden
    />
  );
}
