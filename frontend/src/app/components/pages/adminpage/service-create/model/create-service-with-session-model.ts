import {ScheduleModel} from "./schedule-model";
import {ExtraordinarySessionModel} from "./extraordinary-session-model";

export interface CreateServiceWithSessionModel {
  name: string;
  description: string;
  price: number;
  minParticipants: number;
  maxParticipants: number;
  schedule: ScheduleModel;
  extraOrdinarySession: ExtraordinarySessionModel;
}
