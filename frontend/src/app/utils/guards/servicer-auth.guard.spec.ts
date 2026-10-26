import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';
import { servicerAuthGuard } from './servicer-auth.guard';

describe('servicerAuthGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => servicerAuthGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
