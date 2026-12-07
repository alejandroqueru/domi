import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
});

vi.mock("next/image", () => ({
  default: (props: { src: string; alt: string; width?: number; height?: number; className?: string }) => {
    const { src, alt, width, height, className } = props;

    return createElement("img", { src, alt, width, height, className });
  },
}));

vi.mock("next/link", () => ({
  default: (props: { href: string; children: ReactNode; className?: string }) => {
    const { href, children, className } = props;

    return createElement("a", { href, className }, children);
  },
}));
