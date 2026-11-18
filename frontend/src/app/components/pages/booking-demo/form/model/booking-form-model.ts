import {AbstractControl, FormControl} from "@angular/forms";
import {CreateBookingItemModel} from "../../models/create-booking-item-model";

export interface BookingFormModel {
  [key: string]: AbstractControl;
  email: FormControl<string>,
  firstName: FormControl<string>,
  lastName: FormControl<string>,
  phoneNumber: FormControl<string>,
  note: FormControl<string | null>,
  items: FormControl<CreateBookingItemModel[]>,
}
