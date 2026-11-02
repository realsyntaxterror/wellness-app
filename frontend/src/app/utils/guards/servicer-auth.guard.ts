import {CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";

export const servicerAuthGuard: CanActivateFn = (route, state) => {
  const userService = inject(UserService);
  const router = inject(Router);

  const user = userService.loggedInUser.getValue();

  return user && user.isLoggedIn() && user.isServicer()
    ? true
    : router.createUrlTree(['/home']);
};
