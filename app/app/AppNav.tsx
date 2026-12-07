"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/app", label: "כתיבת פוסט" },
  { href: "/app/calendar", label: "לוח חודשי" },
  { href: "/app/drafts", label: "טיוטות" },
  { href: "/app/page-posts", label: "העמוד שלי" },
  { href: "/app/profile", label: "הפרופיל שלי" },
];

export function AppNav() {
  const path = usePathname();
  return (
    <nav className="nav app-nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={path === l.href ? "active" : ""}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
