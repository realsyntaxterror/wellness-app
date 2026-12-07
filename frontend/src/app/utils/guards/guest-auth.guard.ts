import {inject} from '@angular/core';
import {CanActivateFn, Router} from '@angular/router';
import {map} from 'rxjs';
import {UserService} from '../../services/user.service';

export const guestAuthGuard: CanActivateFn = (route) => {
  const users = inject(UserService);
  const router = inject(Router);
  return users.getUserInfo().pipe(map(user => {
    if (route.queryParamMap.get('reason') === 'google_link_required') return true;
    return user.isLoggedIn() ? router.createUrlTree(['/home']) : true;
  }));
};
