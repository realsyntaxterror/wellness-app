import {ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";
import {catchError, map, of} from "rxjs";

export const authGuard: CanActivateFn = () => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.getUserInfo().pipe(map(user => user.isLoggedIn() ? true : router.createUrlTree(['/login'])));
};
