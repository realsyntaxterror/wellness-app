import { CanActivateFn } from '@angular/router';
import {Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";
import {filter, map, take} from "rxjs";

export const roleGuard: CanActivateFn = (route) => {
  const userService = inject(UserService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as string[];

  return userService.sessionReady$.pipe(
    filter(ready => ready),
    take(1),
    map(() => {
      const user = userService.loggedInUser.value;
      return user.isLoggedIn() && allowedRoles.includes(user.role)
        ? true
        : router.createUrlTree(['']);
    })
  );
};
