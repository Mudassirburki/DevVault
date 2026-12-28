import {
  CREATE_AI_EXPLANATIONS_INDEXES,
  CREATE_AI_EXPLANATIONS_TABLE,
} from '../schema';
import type { Migration } from './001_initial';

export const migration003AIExplanations: Migration = {
  version: 3,
  name: 'ai_explanations_schema',
  sql: [CREATE_AI_EXPLANATIONS_TABLE, CREATE_AI_EXPLANATIONS_INDEXES].join('\n'),
};
