import {CreateBookingItemModel} from "./create-booking-item-model";

export interface CreateGuestBookingModel {
  email : string,
  firstName : string,
  lastName : string,
  phoneNumber : string,
  note : string,
  items : CreateBookingItemModel[]
}
