const { spawn } = require('child_process');
const net = require('net');
const path = require('path');

const mongodPath = 'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe';
const dbPath = path.join(__dirname, 'data', 'db');

console.log('Testing mongod launch...');
const proc = spawn(mongodPath, ['--dbpath', dbPath, '--port', '27017', '--bind_ip', '127.0.0.1']);

proc.stdout.on('data', (d) => {
  const msg = d.toString();
  console.log('[mongod stdout]', msg.slice(0, 200));
  if (msg.includes('Waiting for connections') || msg.includes('waiting for connections')) {
    console.log('SUCCESS: mongod is waiting for connections!');
    proc.kill();
    process.exit(0);
  }
});

proc.stderr.on('data', (d) => {
  console.error('[mongod stderr]', d.toString());
});

proc.on('error', (err) => {
  console.error('[mongod error]', err);
  process.exit(1);
});

proc.on('close', (code) => {
  console.log('[mongod closed with code]', code);
  process.exit(code);
});
