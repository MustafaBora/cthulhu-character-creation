// Node 22+. Run from the repository root with: node run-neon.cjs
// Only the child process receives database credentials. Local Docker settings stay intact.
const { readFileSync } = require('node:fs');
const { parseEnv } = require('node:util');
const { spawnSync } = require('node:child_process');
const env = parseEnv(readFileSync('.env', 'utf8'));
let db;
try { db = new URL(env.DATABASE_URL); }
catch { throw new Error('Missing or invalid DATABASE_URL. Run neon env pull.'); }
if (!['postgres:', 'postgresql:'].includes(db.protocol) ||
    !db.hostname.endsWith('.neon.tech') || !db.username || !db.password ||
    !/^\/[\w-]+$/.test(db.pathname) || !env.APP_JWT_SECRET) {
  throw new Error('Check the Neon connection and APP_JWT_SECRET in .env.');
}
const windows = process.platform === 'win32';
const result = spawnSync(windows ? 'cmd.exe' : 'mvn',
  windows ? ['/d', '/c', 'mvn.cmd spring-boot:run'] : ['spring-boot:run'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      APP_JWT_SECRET: env.APP_JWT_SECRET,
      SPRING_DATASOURCE_URL: 'jdbc:postgresql://' + db.host + db.pathname +
        '?sslmode=verify-full&sslfactory=org.postgresql.ssl.DefaultJavaSSLFactory&channelBinding=require',
      SPRING_DATASOURCE_USERNAME: decodeURIComponent(db.username),
      SPRING_DATASOURCE_PASSWORD: decodeURIComponent(db.password),
      SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE: '4',
      SPRING_DATASOURCE_HIKARI_MINIMUMIDLE: '0',
      SERVER_ADDRESS: '127.0.0.1',
      PORT: process.env.PORT || '100'
    }
  });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

