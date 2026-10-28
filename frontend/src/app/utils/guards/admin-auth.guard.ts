import {CanActivateFn, Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";

export const adminAuthGuard: CanActivateFn = (route, state) => {
  const userService = inject(UserService);
  const router = inject(Router);

  const user = userService.loggedInUser.getValue();

  console.log(user);
  return user && user.isLoggedIn() && user.isAdmin()
    ? true
    : router.createUrlTree(['']);
};
