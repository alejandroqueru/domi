import { cn } from "@/lib/utils";

const HOUSE_PATH =
  "M30.5836 2.0117C32.8827 -0.670568 35.9482 -0.670568 38.6304 2.0117L62.3877 24.6194C65.4531 27.6849 63.9204 31.5167 59.7054 31.8999H58.1727V48.3767C58.1727 59.1058 50.5091 63.7039 32.8827 63.7039C15.6395 63.7039 6.44319 59.4889 6.06 49.143L5.67682 34.199H3.76092C-0.0709004 34.199 -1.22045 30.3671 1.46183 27.3017L30.5836 2.0117ZM26.7518 29.6008C26.7518 25.769 29.0509 23.4699 32.8827 23.4699C36.7145 23.4699 39.0136 25.769 39.0136 29.6008V38.7971C39.0136 42.6289 36.7145 44.928 32.8827 44.928C29.0509 44.928 26.7518 42.6289 26.7518 38.7971V29.6008ZM45.5277 26.1521C45.5277 23.0867 47.0604 21.1708 50.1259 21.1708C53.1913 21.1708 54.7241 23.0867 54.7241 26.1521V34.5821C54.7241 37.6476 53.1913 39.5635 50.1259 39.5635C47.0604 39.5635 45.5277 37.6476 45.5277 34.5821V26.1521Z";

export function HouseMark({ className, color = "currentColor" }: { className?: string | undefined; color?: string | undefined }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d={HOUSE_PATH} fillRule="evenodd" clipRule="evenodd" fill={color} />
    </svg>
  );
}

export function HouseOutline({ className }: { className?: string | undefined }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d={HOUSE_PATH.split("Z")[0] + "Z"} stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}

export function Logo({ className }: { className?: string | undefined }) {
  return (
    <span className={cn("flex items-center gap-gutter-xs", className)}>
      <HouseMark className="size-9" />
      <span className="font-title text-headline-md tracking-tight">fidu.</span>
    </span>
  );
}
