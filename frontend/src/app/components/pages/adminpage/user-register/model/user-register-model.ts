import {DayOff} from "./day-off";
import {AvailabilityWindow} from "./availability-window";

export interface UserRegisterModel {
  firstName : string;
  lastName : string;
  email : string;
  phoneNumber : string;
  password : string;
  userType : string;
  serviceIds : number[];
  dayOffs : DayOff[];
  availabilityWindows: AvailabilityWindow[]
}
