import { commonEnv } from './environment.common';

export const environment = {
  ...commonEnv,
  name: 'qa',
} as const;
