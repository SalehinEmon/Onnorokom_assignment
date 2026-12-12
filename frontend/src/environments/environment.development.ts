import { AppEnvironment, readRuntimeApiUrl } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  // apiBaseUrl: readRuntimeApiUrl('http://localhost:5059'),
  apiBaseUrl: 'http://localhost:5059',
};
