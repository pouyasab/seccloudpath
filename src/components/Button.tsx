import Link from "next/link";
import type { ComponentProps } from "react";
import { clsx } from "clsx";

type ButtonVariant = "primary" | "outline" | "light";

export const buttonBase =
  "inline-flex min-h-12 items-center justify-center rounded px-6 py-3 text-base font-semibold transition-colors duration-150";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-navy text-white hover:bg-blue",
  outline: "border-2 border-navy text-navy hover:bg-navy hover:text-white",
  light: "bg-white text-navy hover:bg-sky"
};

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return (
    <Link className={clsx(buttonBase, buttonVariants[variant], className)} {...props} />
  );
}
