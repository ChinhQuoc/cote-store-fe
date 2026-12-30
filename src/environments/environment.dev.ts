import { commonEnv } from './environment.common';

export const environment = {
  ...commonEnv,
  name: 'dev',
} as const;
