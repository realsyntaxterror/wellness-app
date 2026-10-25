import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BasicLoginComponent } from './basic-login.component';

describe('BasicLoginComponent', () => {
  let component: BasicLoginComponent;
  let fixture: ComponentFixture<BasicLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BasicLoginComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(BasicLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
