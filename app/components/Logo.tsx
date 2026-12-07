import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/content";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo">
      <span className="logo-dot" aria-hidden />
      {PRODUCT_NAME}
    </Link>
  );
}
