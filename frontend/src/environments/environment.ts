import {EnvironmentInterface} from './environment.interface';

export const environment: EnvironmentInterface = {
  production: false,
  name: 'local',
  serverUrl: 'http://localhost:8080',
  webSocketServerUrl: 'ws://localhost:8080',
  webSocketServerEndpoint: '/ws',
};
