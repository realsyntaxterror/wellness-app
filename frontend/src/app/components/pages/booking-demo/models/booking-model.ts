//konkrét foglalás
export interface BookingModel {
  id : number,
  clientId : number,
  note : string,
  status : string,
  createdAt : string,
  items : BookingItemModel[]
}
