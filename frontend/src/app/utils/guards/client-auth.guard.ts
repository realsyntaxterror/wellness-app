import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { UserService } from '../../services/user.service';

export const clientAuthGuard: CanActivateFn = () => {
  const userService = inject(UserService);
  const router = inject(Router);
  const user = userService.loggedInUser.getValue();

  return user.isLoggedIn() && (user.role === 'CLIENT' || user.isUser())
    ? true
    : router.createUrlTree([
        user.isAdmin() || user.isServicer() ? '/dashboard' : '/home',
      ]);
};
