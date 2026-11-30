import { setInterval } from 'node:timers';
import { AtomicFileWriter } from '../../src/infrastructure/persistence/atomic-file-writer.ts';

const [, , targetPath, seed] = process.argv;
if (!targetPath || !seed) {
  process.stderr.write('target path and seed are required\n');
  process.exit(2);
}

AtomicFileWriter.writeJson(targetPath, { seed: Number(seed), entries: [seed, 'durable'] }, { mode: 0o600 });
process.stdout.write('ACK\n');
setInterval(() => {}, 60_000);
