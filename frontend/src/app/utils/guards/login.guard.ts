import {CanActivateFn, Router} from '@angular/router';
import {UserService} from "../../services/user.service";
import {inject} from "@angular/core";
import {filter, map, take} from "rxjs";

export const loginGuard: CanActivateFn = (route, state) => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.sessionReady$.pipe(
    filter(ready => ready),
    take(1),
    map(()=> {
      const user = userService.loggedInUser.value;
      return user.isLoggedIn() ? router.createUrlTree(['/home']) : true;
    })
  )

};
