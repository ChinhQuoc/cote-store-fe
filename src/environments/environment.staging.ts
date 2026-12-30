import { commonEnv } from './environment.common';

export const environment = {
  ...commonEnv,
  name: 'staging',
} as const;
