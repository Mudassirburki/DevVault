import {
  CREATE_FILE_INDEXES,
  CREATE_FILES_TABLE,
  CREATE_SNIPPET_FILES_TABLE,
} from '../schema';
import type { Migration } from './001_initial';

export const migration002Files: Migration = {
  version: 2,
  name: 'files_and_snippet_files_schema',
  sql: [
    CREATE_FILES_TABLE,
    CREATE_SNIPPET_FILES_TABLE,
    CREATE_FILE_INDEXES,
  ].join('\n'),
};
