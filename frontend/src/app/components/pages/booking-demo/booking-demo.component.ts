import {Component, OnInit, inject} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {CreateGuestBookingModel} from "./models/create-guest-booking-model";
import {BookingForm} from "./form/booking-form";
import {UserService} from "../../../services/user.service";
import {CreateBookingItemModel} from "./models/create-booking-item-model";

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-booking-demo',
  styleUrl: './booking-demo.component.scss',
  templateUrl: './booking-demo.component.html',
})
export class BookingDemoComponent implements OnInit{

  userService: UserService = inject(UserService);

  readonly bookingForm : BookingForm = new BookingForm();

  NgOnInit() {
    this.userService.
  }

  readonly availableSessions: (CreateBookingItemModel & { label: string })[] = [
    { serviceSessionId: 1, preferredServicerId: 1, label: 'Morning yoga' },
    { serviceSessionId: 2, preferredServicerId: 1, label: 'Evening meditation' },
    { serviceSessionId: 3, preferredServicerId: 2, label: 'Weekend pilates' },
  ];

  updateSelectedSession(event: Event): void {
    const selectedId = Number((event.target as HTMLSelectElement).value);
    const selectedSession = this.availableSessions.find(
      session => session.serviceSessionId === selectedId,
    );

    this.bookingForm.controls.items.setValue(
      selectedSession
        ? [{
            serviceSessionId: selectedSession.serviceSessionId,
            preferredServicerId: selectedSession.preferredServicerId,
          }]
        : [],
    );
  }

  submitForm() {
    const createGuestBooking : CreateGuestBookingModel = this.bookingForm.mapFormValueIntoBookingObject();
    this.userService.submitBookingForm(createGuestBooking).subscribe();
  }
}
