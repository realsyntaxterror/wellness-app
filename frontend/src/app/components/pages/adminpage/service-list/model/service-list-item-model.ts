import {ServicerOptionModel} from "./servicer-option-model";

export interface ServiceListItemModel {
  id?: number;
  name: string;
  description: string;
  price: number;
  minParticipants: number;
  maxParticipants: number;
  servicer: ServicerOptionModel;
}
