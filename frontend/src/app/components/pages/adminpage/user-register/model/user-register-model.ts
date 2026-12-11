import {DayOffModel} from "./day-off-model";
import {AvailabilityWindowModel} from "./availability-window-model";

export interface UserRegisterModel {
  firstName : string;
  lastName : string;
  email : string;
  phoneNumber : string;
  password : string;
  userType : string;
  serviceIds : number[];
  dayOffs : DayOffModel[];
  availabilityWindows: AvailabilityWindowModel[]
}
