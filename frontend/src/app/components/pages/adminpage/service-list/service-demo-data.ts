import { ServiceModel } from '../../../../models/service';

export type DemoServicer = {
  id: number;
  name: string;
  email: string;
};

export type DemoService = ServiceModel & {
  id: number;
  servicerId: number;
  servicerName: string;
};

export const DEMO_SERVICERS: DemoServicer[] = [
  { id: 101, name: 'Péter Nagy', email: 'peter.nagy@example.com' },
  { id: 102, name: 'Eszter Tóth', email: 'eszter.toth@example.com' },
  { id: 103, name: 'Márk Szabó', email: 'mark.szabo@example.com' },
];

export const DEMO_SERVICES: DemoService[] = [
  {
    id: 1,
    servicerId: 101,
    servicerName: 'Péter Nagy',
    name: 'Frissítő masszázs',
    description: 'Teljes testet átmozgató, frissítő masszázs.',
    price: 12000,
    minParticipants: 1,
    maxParticipants: 1,
  },
  {
    id: 2,
    servicerId: 102,
    servicerName: 'Eszter Tóth',
    name: 'Jóga kezdőknek',
    description: 'Bevezető jógaóra kezdők számára.',
    price: 4500,
    minParticipants: 3,
    maxParticipants: 12,
  },
  {
    id: 3,
    servicerId: 103,
    servicerName: 'Márk Szabó',
    name: 'Szaunaprogram',
    description: 'Vezetett szaunaprogram illóolajokkal.',
    price: 6000,
    minParticipants: 2,
    maxParticipants: 8,
  },
  {
    id: 4,
    servicerId: 101,
    servicerName: 'Péter Nagy',
    name: 'Aromaterápiás masszázs',
    description: 'Relaxáló masszázs válogatott illóolajokkal.',
    price: 15000,
    minParticipants: 1,
    maxParticipants: 1,
  },
];
