import Image from "next/image";
import { APP_NAME } from "@/lib/app-name";

type FiduWordmarkProps = {
  variant: "light" | "dark";
  className?: string;
};

const SOURCES = {
  light: { src: "/figma/login/fidu-wordmark-light.svg", width: 94, height: 36 },
  dark: { src: "/figma/crear-cuenta/fidu-wordmark-dark.svg", width: 87, height: 32 },
} as const;

export function FiduWordmark({ variant, className }: FiduWordmarkProps) {
  const source = SOURCES[variant];

  return (
    <Image
      src={source.src}
      alt={APP_NAME}
      width={source.width}
      height={source.height}
      className={className}
      priority
    />
  );
}
