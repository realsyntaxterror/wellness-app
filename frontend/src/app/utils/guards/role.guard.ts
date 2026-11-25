import { CanActivateFn } from '@angular/router';
import {Router} from '@angular/router';
import {inject} from "@angular/core";
import {UserService} from "../../services/user.service";

export const roleGuard: CanActivateFn = (route, state) => {
  const userService = inject(UserService);
  const router = inject(Router);
  const user = userService.loggedInUser.getValue();

  if (!user?.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  const allowedRoles = route.data['roles'] as string[];

  //ha role admin akkor adja vissza a user.isAdmin()-t, ha nem akkor
  // adja vissza a "ha a role servicer akkor adja vissza a user.isServicer()-t, ha nem akkor false-ot"-ot
  const allowed = allowedRoles.some(role =>
    role === 'admin' ? user.isAdmin() :
      role === 'servicer' ? user.isServicer() :
        false
  );

  return allowed ? true : router.createUrlTree(['/home']);
};
