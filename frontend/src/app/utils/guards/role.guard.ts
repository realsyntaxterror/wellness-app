import { CanActivateFn } from '@angular/router';
import {Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";
import {catchError, map, of} from "rxjs";

export const roleGuard: CanActivateFn = (route) => {
  const userService = inject(UserService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as string[];

  return userService.getUserInfo().pipe(
    catchError(() => of(userService.INITIAL_USER_STATE)),
    map((user) =>
      user.isLoggedIn() && allowedRoles.includes(user.role)
        ? true
        : router.createUrlTree(['/'])
    )
  );
};
