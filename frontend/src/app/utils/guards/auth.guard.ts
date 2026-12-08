import {CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";
import {filter, map, take} from "rxjs";


export const authGuard: CanActivateFn = () => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.sessionReady$.pipe(
    filter(ready => ready),
    take(1),
    map(() => {
      const user = userService.loggedInUser.value;
       return user.isLoggedIn()
          ? true
          : router.createUrlTree(['/login'])
    })
  );
};
