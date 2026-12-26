import type { SQLiteDatabase } from 'expo-sqlite';

import { migration001Initial, type Migration } from './001_initial';

const MIGRATIONS: readonly Migration[] = [migration001Initial];

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      await db.withExclusiveTransactionAsync(async (txn) => {
        await txn.execAsync(migration.sql);
        await txn.execAsync(`PRAGMA user_version = ${migration.version};`);
      });
    }
  }
}
