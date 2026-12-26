import {
  CREATE_INDEXES,
  CREATE_SNIPPET_TAGS_TABLE,
  CREATE_SNIPPETS_TABLE,
  CREATE_TAGS_TABLE,
} from '../schema';

export interface Migration {
  version: number;
  name: string;
  sql: string;
}

export const migration001Initial: Migration = {
  version: 1,
  name: 'initial_snippets_tags_schema',
  sql: [
    CREATE_SNIPPETS_TABLE,
    CREATE_TAGS_TABLE,
    CREATE_SNIPPET_TAGS_TABLE,
    CREATE_INDEXES,
  ].join('\n'),
};
