import fs from 'fs';
import path from 'path';

const LOG_DIR = path.resolve(__dirname, '../../logs');
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

export function log(level: string, message: string, data?: any) {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] ${level.toUpperCase()}: ${message} ${data ? JSON.stringify(data) : ''}\n`;
  fs.appendFile(path.join(LOG_DIR, `${new Date().toISOString().slice(0,10)}.log`), line, (err) => {
    if (err) console.error('Logger error:', err);
  });
}