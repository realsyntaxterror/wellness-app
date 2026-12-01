import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserService } from '../../../../services/user.service';
import { MyreservationsListComponent } from './myreservations-list.component';

describe('MyreservationsListComponent', () => {
  let component: MyreservationsListComponent;
  let fixture: ComponentFixture<MyreservationsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyreservationsListComponent],
      providers: [{
        provide: UserService,
        useValue: {
          loggedInUser: {
            getValue: () => ({
              id: 1,
              role: 'CLIENT',
              firstName: 'Anna',
              lastName: 'Kovács',
              email: 'anna@example.com',
              isAdmin: () => false,
              isServicer: () => false,
              isUser: () => false,
              isLoggedIn: () => true,
            }),
          },
        },
      }],
    })
      .compileComponents();

    fixture = TestBed.createComponent(MyreservationsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
