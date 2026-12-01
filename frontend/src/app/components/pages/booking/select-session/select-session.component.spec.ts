import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { SelectSessionComponent } from './select-session.component';

describe('SelectSessionComponent', () => {
  let component: SelectSessionComponent;
  let fixture: ComponentFixture<SelectSessionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectSessionComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ serviceId: '1' }),
              queryParamMap: convertToParamMap({ serviceIds: '1,4' }),
            },
          },
        },
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(SelectSessionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
