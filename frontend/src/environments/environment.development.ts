import { AppEnvironment, readRuntimeApiUrl } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  // apiBaseUrl: readRuntimeApiUrl('http://localhost:8080'),
  apiBaseUrl: 'http://localhost:8080',
};
