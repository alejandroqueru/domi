import type { AmenityIcon } from "@/lib/demo/properties";

type AmenityIconMarkProps = {
  icon: AmenityIcon;
};

export function AmenityIconMark({ icon }: AmenityIconMarkProps) {
  const paths: Record<AmenityIcon, string> = {
    security: "M12 3 4 6v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V6l-8-3Zm0 10.5V18m0-4.5 3.5-3.5M12 13.5 8.5 10",
    elevator: "M8 4h8v16H8V4Zm2 3h4M9 14l3-3 3 3M9 17l3 3 3-3",
    gym: "M6 9v6m12-6v6M4 11h2m12 0h2M9 8v8m6-8v8M11 12h2",
    pool: "M4 16c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0M4 19c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0M7 8c1 2 3 4 5 4s4-2 5-4",
    social: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 19c0-2.5 2-4.5 4.5-4.5h1C12 14.5 14 16.5 14 19M10 19c0-2.5 2-4.5 4.5-4.5h1C18 14.5 20 16.5 20 19",
    parking: "M7 4h7a4 4 0 0 1 0 8H10v8H7V4Zm3 3h3.5a1.5 1.5 0 0 1 0 3H10V7Z",
    furnished: "M4 10h16v7H4v-7Zm2-4h12v4H6V6Zm-2 11h16v2H4v-2Z",
    internet: "M5 12a7 7 0 0 1 14 0M8 12a4 4 0 0 1 8 0M12 12v.01M12 16v4",
    garden: "M12 21V11M8 21h8M7 11c0-3 2-6 5-7 3 1 5 4 5 7H7Z",
    ac: "M12 4v16M7 8l5 4 5-4M7 16l5-4 5 4",
    pet: "M7 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm5 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 14c0-2 1.8-3.5 4-3.5S16 12 16 14v5H8v-5Z",
    laundry: "M7 3h10v18H7V3Zm5 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
    view: "M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Zm9 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
    kitchen: "M5 4h2v8H5V4Zm4 0h2v16H9V4Zm8 0v7a3 3 0 0 1-3 3v6h-2V4h5Z",
    closet: "M6 3h12v18H6V3Zm6 0v18M9 8h.01M15 8h.01",
  };

  return (
    <svg viewBox="0 0 24 24" className="size-5 stroke-signature" fill="none" strokeWidth="1.8" aria-hidden>
      <path d={paths[icon]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
