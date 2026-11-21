import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserRegisterComponent } from './user-register.component';
import { ServiceService } from '../../../../services/service.service';
import { UserService } from '../../../../services/user.service';

describe('UserRegisterComponent', () => {
  let component: UserRegisterComponent;
  let fixture: ComponentFixture<UserRegisterComponent>;
  const serviceService = jasmine.createSpyObj<ServiceService>('ServiceService', ['listServices']);
  const userService = {
    loggedInUser: {
      getValue: () => ({ role: 'ADMIN' }),
    },
  };

  beforeEach(async () => {
    serviceService.listServices.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [UserRegisterComponent],
      providers: [
        { provide: ServiceService, useValue: serviceService },
        { provide: UserService, useValue: userService },
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(UserRegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
