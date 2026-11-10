import {EnvironmentInterface} from './environment.interface';

export const environment: EnvironmentInterface = {
  production: true,
  name: 'prod',

  serverUrl: 'https://13.50.152.153:8080',
  webSocketServerUrl: 'wss://khandan.progmasters.hu',
  webSocketServerEndpoint: '/ws',
};
