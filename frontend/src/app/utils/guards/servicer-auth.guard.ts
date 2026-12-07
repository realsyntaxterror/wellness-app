import {CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";
import {map} from 'rxjs';

export const servicerAuthGuard: CanActivateFn = (route, state) => {
  const userService = inject(UserService);
  const router = inject(Router);

  return userService.getUserInfo().pipe(map(user => user.isLoggedIn() && user.isServicer() ? true : router.createUrlTree(['/home'])));
};
