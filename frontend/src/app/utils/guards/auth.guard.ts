import {CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";
import {catchError, map, of} from "rxjs";


export const authGuard: CanActivateFn = () => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.getUserInfo().pipe(
    catchError(() => {
      userService.loggedInUser.next(userService.INITIAL_USER_STATE);
      return of(userService.INITIAL_USER_STATE);
    }),
    map((user) =>
      user.isLoggedIn()
        ? true
        : router.createUrlTree(['/login'])
    )
  );
};
