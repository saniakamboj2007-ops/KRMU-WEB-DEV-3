const { spawn } = require('child_process');
const path = require('path');

const mongodPath = 'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe';
const dbPath = path.join(__dirname, 'data', 'db');

console.log('[Runner] Starting local MongoDB instance...');
const mongoProc = spawn(mongodPath, ['--dbpath', dbPath, '--port', '27017', '--bind_ip', '127.0.0.1']);

let mongoReady = false;

mongoProc.stdout.on('data', (data) => {
  const msg = data.toString();
  if (msg.includes('Listening on') || msg.includes('Waiting for connections')) {
    if (!mongoReady) {
      mongoReady = true;
      console.log('[Runner] MongoDB is UP and listening! Now executing seed.js...');
      runSeed();
    }
  }
});

mongoProc.stderr.on('data', (d) => {
  // console.error('[mongod err]', d.toString());
});

function runSeed() {
  const seedProc = spawn('node', [path.join(__dirname, 'utils', 'seed.js')], {
    stdio: 'inherit',
    env: process.env,
  });

  seedProc.on('close', (code) => {
    console.log(`[Runner] seed.js exited with code ${code}. Stopping MongoDB process...`);
    mongoProc.kill();
    process.exit(code);
  });
}
