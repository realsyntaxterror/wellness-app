import {ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";
import {map} from "rxjs";

export const authGuard: CanActivateFn = (route : ActivatedRouteSnapshot, state : RouterStateSnapshot) => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.getUserInfo().pipe(
    map((user) => {
      if (user) {
        return true;
      }
      return router.createUrlTree(['']);
    }),
  );
};
