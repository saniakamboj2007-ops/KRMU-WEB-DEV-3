const { spawn } = require('child_process');
const net = require('net');
const path = require('path');

const mongodPath = 'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe';
const dbPath = path.join(__dirname, 'data', 'db');

function checkMongoRunning(port = 27017) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, '127.0.0.1');
  });
}

async function main() {
  const isRunning = await checkMongoRunning();
  let mongoProc = null;

  if (!isRunning) {
    console.log('[DevRunner] MongoDB is not running. Launching local mongod process...');
    mongoProc = spawn(mongodPath, ['--dbpath', dbPath, '--port', '27017', '--bind_ip', '127.0.0.1']);

    mongoProc.stdout.on('data', (d) => {
      const msg = d.toString();
      if (msg.includes('Listening on') || msg.includes('Waiting for connections')) {
        console.log('[DevRunner] MongoDB started successfully on 127.0.0.1:27017.');
      }
    });

    mongoProc.stderr.on('data', (d) => {
      // quiet stderr
    });

    // Wait 2 seconds for mongo to initialize
    await new Promise((r) => setTimeout(r, 2000));
  } else {
    console.log('[DevRunner] MongoDB is already running on port 27017.');
  }

  console.log('[DevRunner] Starting Express API Server...');
  const serverProc = spawn('node', [path.join(__dirname, 'server.js')], {
    stdio: 'inherit',
    env: process.env,
  });

  const cleanup = () => {
    console.log('\n[DevRunner] Shutting down Express server and MongoDB...');
    try {
      serverProc.kill();
    } catch (e) {}
    if (mongoProc) {
      try {
        mongoProc.kill();
      } catch (e) {}
    }
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  serverProc.on('close', (code) => {
    console.log(`[DevRunner] Express server exited with code ${code}`);
    cleanup();
  });
}

main();
