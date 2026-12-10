/**
 * Whether a navigation link points at the current page or one of its sub-pages
 * ("/repairs" is active on "/repairs/42"). Home is active only on "/" itself.
 */
export function isActivePath(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
