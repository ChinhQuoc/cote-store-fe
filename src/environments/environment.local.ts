import { commonEnv } from './environment.common';

export const environment = {
  ...commonEnv,
  name: 'local',
  showProductCreator: true,
} as const;
