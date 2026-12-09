import { rentBadgeTone, type RentCalendarBadge } from "@/lib/rent/rent-labels";

type StatusBadgeProps = {
  badge: RentCalendarBadge | string;
};

export function StatusBadge({ badge }: StatusBadgeProps) {
  const tone = rentBadgeTone(badge as RentCalendarBadge);

  return (
    <span
      className={[
        "rounded-full px-2.5 py-1 font-sans text-xs font-semibold",
        tone === "paid"
          ? "bg-[#e6f1e8] text-[#0e6b4e] dark:bg-[rgb(136_212_152/0.18)] dark:text-[#b8f25b]"
          : tone === "overdue"
            ? "bg-[#fde8e8] text-[#8b1e1e] dark:bg-[rgb(240_113_120/0.18)] dark:text-[#f07178]"
            : tone === "review"
              ? "bg-[#ffebd6] text-[#7d421d] dark:bg-[rgb(242_193_78/0.18)] dark:text-[#f2c14e]"
              : tone === "pending"
                ? "bg-[#fff4cc] text-[#7a5a00] dark:bg-[rgb(242_193_78/0.18)] dark:text-[#f2c14e]"
                : "bg-mist text-muted",
      ].join(" ")}
    >
      {badge}
    </span>
  );
}
