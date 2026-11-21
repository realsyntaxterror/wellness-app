import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '../../../../services/user.service';
import { ServiceModifyComponent } from './service-modify.component';

describe('ServiceModifyComponent', () => {
  let component: ServiceModifyComponent;
  let fixture: ComponentFixture<ServiceModifyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceModifyComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '1' } } },
        },
        {
          provide: UserService,
          useValue: {
            loggedInUser: {
              getValue: () => ({
                id: 1,
                role: 'ADMIN',
                isAdmin: () => true,
                isServicer: () => false,
              }),
            },
          },
        },
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(ServiceModifyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
