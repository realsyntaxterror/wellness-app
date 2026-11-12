import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuestDemoComponent } from './guest-demo.component';

describe('GuestDemoComponent', () => {
  let component: GuestDemoComponent;
  let fixture: ComponentFixture<GuestDemoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuestDemoComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(GuestDemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
