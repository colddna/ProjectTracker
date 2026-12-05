"use client"; // usePathname only works in Client Components.

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/tasks", label: "Tasks" },
  { href: "/about", label: "About" },
];

// A link is active on its own page and on pages nested under it,
// so "Tasks" stays active on /tasks/2. "/" only matches exactly.
function isActive(pathname: string | null, href: string) {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main">
      <ul className="nav-list">
        {links.map(({ href, label }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={active ? "nav-link nav-link-active" : "nav-link"}
                aria-current={active ? "page" : undefined}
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

export default function Nav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

// Same links with nothing active, shown inside <Suspense> while the pathname
// isn't known yet (e.g. /tasks/[id], whose id is only known at request time).
export function NavFallback() {
  return <NavLinks pathname={null} />;
}
