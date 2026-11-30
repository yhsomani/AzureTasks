import { startAcceptanceServer } from '../acceptance/harness/acceptance-server.js';

const port = 41_731;
const server = await startAcceptanceServer({
  authMode: 'disabled',
  port,
  startTimeoutMs: 45_000,
  envOverrides: {
    ENABLE_MOCK_AUTH: 'false',
    STRICT_PORT: 'true',
    WRITES_PAUSED: 'false',
    GITHUB_OFFLINE: 'true',
    SCHEDULER_AUTO_START: 'false',
    AUTO_CLOSE: 'false',
  },
});

let stopping = false;

async function stop(): Promise<void> {
  if (stopping) return;
  stopping = true;
  await server.stop();
  process.exit(0);
}

process.once('SIGINT', () => void stop());
process.once('SIGTERM', () => void stop());

process.stdout.write(`Isolated Playwright server ready at ${server.baseUrl}\n`);
setInterval(() => undefined, 60_000).unref();
