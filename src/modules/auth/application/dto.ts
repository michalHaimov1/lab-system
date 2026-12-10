/** What the rest of the app may know about a logged-in user (never the password hash). */
export interface AuthenticatedUserDto {
  id: string;
  username: string;
  displayName: string;
}
