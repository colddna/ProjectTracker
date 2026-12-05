"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/tasks", label: "Tasks" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main">
      <ul className="nav-list">
        {links.map(({ href, label }) => {
          const isActive =
            pathname !== null &&
            (href === "/" ? pathname === "/" : pathname.startsWith(href));

          return (
            <li key={href}>
              <Link
                href={href}
                className={isActive ? "nav-link nav-link-active" : "nav-link"}
                aria-current={isActive ? "page" : undefined}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function SiteNav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

// Same links with no tab highlighted. Shown while the current URL is not yet
// known (e.g. on /tasks/[id], whose id is only available at request time).
export function SiteNavFallback() {
  return <NavLinks pathname={null} />;
}
