export const LOGIN_PATH = "/login";
export const HOME_PATH = "/";

export type AccessDecision =
  | { kind: "allow" }
  | { kind: "redirect"; to: typeof LOGIN_PATH | typeof HOME_PATH };

/**
 * Who may see which page. Every page requires login, except the login page itself,
 * which a logged-in user does not need (they are sent home instead).
 */
export function decideAccess(pathname: string, isLoggedIn: boolean): AccessDecision {
  const isLoginPage = pathname === LOGIN_PATH;

  if (isLoginPage) return isLoggedIn ? { kind: "redirect", to: HOME_PATH } : { kind: "allow" };
  return isLoggedIn ? { kind: "allow" } : { kind: "redirect", to: LOGIN_PATH };
}
