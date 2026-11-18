import {FormControl, FormGroup} from "@angular/forms";
import {BookingFormModel} from "./model/booking-form-model";
import {CreateGuestBookingModel} from "../models/create-guest-booking-model";
import {CreateBookingItemModel} from "../models/create-booking-item-model";

export class BookingForm extends FormGroup<BookingFormModel> {

  constructor() {
    super({
      email: new FormControl<string>('', { nonNullable: true }),
      firstName: new FormControl<string>('', { nonNullable: true }),
      lastName: new FormControl<string>('', { nonNullable: true }),
      phoneNumber: new FormControl<string>('', { nonNullable: true }),
      note: new FormControl<string>('', {}),
      items: new FormControl<CreateBookingItemModel[]>([], { nonNullable: true }),
      })
  }

  public mapFormValueIntoBookingObject() : CreateGuestBookingModel {
    return {
      email: this.value.email!.trim(),
      firstName: this.value.firstName!.trim(),
      lastName: this.value.lastName!.trim(),
      phoneNumber: this.value.phoneNumber!.trim(),
      note: this.value.note!.trim(),
      items: this.value.items!,
    }
  }
}
