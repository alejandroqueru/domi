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
          ? "bg-[#e6f1e8] text-signature"
          : tone === "overdue"
            ? "bg-[#fde8e8] text-[#8b1e1e]"
            : tone === "review"
              ? "bg-[#ffebd6] text-[#7d421d]"
              : tone === "pending"
                ? "bg-[#fff4cc] text-[#7a5a00]"
                : "bg-mist text-muted",
      ].join(" ")}
    >
      {badge}
    </span>
  );
}
