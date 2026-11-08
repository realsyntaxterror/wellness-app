import {ChangeDetectorRef, Component, inject} from '@angular/core';
import {UserService} from "../../../services/user.service";

@Component({
  imports: [],
  selector: 'app-guest-demo',
  styleUrl: './guest-demo.component.scss',
  templateUrl: './guest-demo.component.html',
})
export class GuestDemoComponent {
  message : string = "";
  userService: UserService = inject(UserService)
  private cdr = inject(ChangeDetectorRef);

  saveGuestData(data : string) {
    this.userService.saveGuestData(data).subscribe()
  }

  getGuestData() {
    this.userService.getGuestData().subscribe({
        next: (response: { message: string }) => {
          this.message = response.message;
          this.cdr.detectChanges();
        }
      }
    )
  }

  protected whoAmI() {
    this.userService.whoAmI().subscribe({
      next: response => console.log('whoAmI response:', response),
      error: error => console.error('whoAmI failed:', error),
    })
  }
}
