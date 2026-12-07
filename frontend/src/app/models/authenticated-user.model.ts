export interface AuthenticatedUserModel {
  id: number;
  role: string;
  firstName: string;
  lastName: string;
  email: string;

  isAdmin(): boolean;
  isServicer(): boolean;
  isClient(): boolean;
  isLoggedIn(): boolean;
}
