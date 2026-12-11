import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

export function setup() {
  const testDbUrl = 'file:./test.db';
  process.env.DATABASE_URL = testDbUrl;

  const testDbPath = resolve(process.cwd(), 'prisma/test.db');
  rmSync(testDbPath, { force: true });
  rmSync(`${testDbPath}-journal`, { force: true });

  execSync('npx prisma migrate deploy && npx prisma db seed', {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: testDbUrl,
    },
  });
}

export function teardown() {
  const testDbPath = resolve(process.cwd(), 'prisma/test.db');
  rmSync(testDbPath, { force: true });
  rmSync(`${testDbPath}-journal`, { force: true });
}
