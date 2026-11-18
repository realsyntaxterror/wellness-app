import {CreateBookingItemModel} from "./create-booking-item-model";

export interface CreateUserBookingModel {
  note : string,
  items : CreateBookingItemModel[]
}
