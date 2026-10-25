export interface AuthenticatedUserDetailsModel {
  id: number;
  role: string;
  firstName: string;
  lastName: string;
  email: string;

  isAdmin(): boolean;
  isServicer(): boolean;
  isUser(): boolean;
  isLoggedIn(): boolean;
}
