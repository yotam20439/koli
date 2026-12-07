import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/content";

/** The mark: the brand dot "speaking" — two sound waves flowing toward the wordmark (RTL). */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 32) / 30}
      viewBox="8 -2 30 32"
      overflow="visible"
      style={{ overflow: "visible" }}
      fill="none"
      aria-hidden
      className="logo-mark"
    >
      <circle cx="26" cy="14" r="7" fill="var(--brand)" />
      <path d="M16.99 7.69 A11 11 0 0 0 16.99 20.31" stroke="var(--brand)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12.9 4.82 A16 16 0 0 0 12.9 23.18" stroke="var(--brand)" strokeWidth="2.6" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label={PRODUCT_NAME}>
      <LogoMark />
      <span className="logo-word">{PRODUCT_NAME}</span>
    </Link>
  );
}
