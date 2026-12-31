import { commonEnv } from './environment.common';

export const environment = {
  ...commonEnv,
  name: 'prod',
  production: true,
} as const;
