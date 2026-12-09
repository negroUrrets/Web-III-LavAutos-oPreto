const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { loadConfig } = require('../config');

const mode = process.argv[2] || 'setup';
const dbName = process.argv[3] || process.env.DB_NAME_TEST || 'DataBaseLavaderoTest';
const config = loadConfig();
const scriptPath = path.resolve(
  __dirname,
  '..',
  '..',
  'databaseLavadero',
  'script db',
  'DataBaseLavadero.sql',
);

if (dbName === config.db.name || dbName.toLowerCase() === 'databaselavadero') {
  console.error('No se permite preparar ni eliminar la base de produccion.');
  process.exit(1);
}

function sqlcmdArgs() {
  const args = ['-C', '-I', '-b', '-f', '65001'];

  if (config.db.instance) {
    args.push('-S', `${config.db.server}\\${config.db.instance}`);
  } else {
    args.push('-S', `${config.db.server}${config.db.port ? `,${config.db.port}` : ''}`);
  }

  if (config.db.authType === 'ntlm') {
    args.push('-E');
  } else {
    args.push('-U', config.db.user, '-P', config.db.password);
  }

  return args;
}

function run(args) {
  const result = spawnSync('sqlcmd', args, { stdio: 'inherit' });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function dropDatabase() {
  const sql = `IF DB_ID(N'${dbName}') IS NOT NULL BEGIN ALTER DATABASE [${dbName}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${dbName}]; END`;
  run([...sqlcmdArgs(), '-Q', sql]);
}

function setup() {
  dropDatabase();

  const script = fs
    .readFileSync(scriptPath, 'utf8')
    .replaceAll('DataBaseLavadero', dbName);
  const tempPath = path.join(os.tmpdir(), `${dbName}-${Date.now()}.sql`);

  fs.writeFileSync(tempPath, script, 'utf8');
  try {
    run([...sqlcmdArgs(), '-i', tempPath]);
  } finally {
    fs.rmSync(tempPath, { force: true });
  }

  console.log(`Base ${dbName} preparada.`);
}

function teardown() {
  dropDatabase();
  console.log(`Base ${dbName} eliminada.`);
}

if (mode === 'setup') {
  setup();
} else if (mode === 'teardown') {
  teardown();
} else {
  console.error('Uso: node scripts/testDb.js setup|teardown [nombreBase]');
  process.exit(1);
}
