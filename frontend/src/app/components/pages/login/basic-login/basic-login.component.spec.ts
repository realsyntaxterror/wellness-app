import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BasicLoginComponent } from './basic-login.component';
import {UserService} from '../../../../services/user.service';
import {ActivatedRoute, convertToParamMap, Router} from '@angular/router';
import {of} from 'rxjs';
import {NgForm} from '@angular/forms';

describe('BasicLoginComponent', () => {
  let component: BasicLoginComponent;
  let fixture: ComponentFixture<BasicLoginComponent>;
  let users: jasmine.SpyObj<UserService>;
  let router: jasmine.SpyObj<Router>;
  const route = {snapshot: {queryParamMap: convertToParamMap({})}};

  beforeEach(async () => {
    users = jasmine.createSpyObj('UserService',['basicLogin','googleLogin']);
    router = jasmine.createSpyObj('Router',['navigateByUrl']);
    route.snapshot.queryParamMap = convertToParamMap({});
    await TestBed.configureTestingModule({
      imports: [BasicLoginComponent],
      providers: [{provide:UserService,useValue:users},{provide:Router,useValue:router},{provide:ActivatedRoute,useValue:route}]
    })
      .compileComponents();

    fixture = TestBed.createComponent(BasicLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('resumes Google linking after successful password authentication on the recovery page', () => {
    route.snapshot.queryParamMap=convertToParamMap({reason:'google_link_required'});
    users.basicLogin.and.returnValue(of({isLoggedIn:()=>true} as any));
    component.basicLogin({value:{email:'admin@example.com',password:'test-password'}} as NgForm);
    expect(users.googleLogin).toHaveBeenCalledTimes(1);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('keeps ordinary password login navigation unchanged', () => {
    users.basicLogin.and.returnValue(of({isLoggedIn:()=>true} as any));
    component.basicLogin({value:{}} as NgForm);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/home');
    expect(users.googleLogin).not.toHaveBeenCalled();
  });
});
