import fs from 'fs';
import path from 'path';

export class Logger {
  static #env = process.env.NODE_ENV || 'development';
  static #logFilePath = path.resolve('logs/app.log');


  static #levels = {
    error: 0,
    warn: 1,
    info: 2,
    success: 3,
    debug: 4,
  };

  static #currentLevel =
    process.env.LOG_LEVEL?.toLowerCase() ||
    (Logger.#env === 'production' ? 'info' : 'info');

  static #shouldLog(level) {
    const current = Logger.#levels[Logger.#currentLevel];
    const incoming = Logger.#levels[level];
    return incoming <= current;
  }


  static #ensureLogFile() {
    const logDir = path.dirname(Logger.#logFilePath);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  static #formatData(data) {
    if (typeof data === 'string') return data;
    if (data instanceof Error) {
      return `${data.name}: ${data.message}\n${data.stack}`;
    }
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  }

  static #writeToFile(level, message, data = undefined) {
    Logger.#ensureLogFile();
    const timestamp = new Date().toISOString();
    let logLine = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    if (data !== undefined) {
      logLine += `\n${Logger.#formatData(data)}`;

    }
    logLine += '\n';

    // Log to console only in local/dev
    if (Logger.#env === 'local' || Logger.#env === 'development') {
      console.log(logLine);
    }
    fs.appendFileSync(Logger.#logFilePath, logLine, 'utf8');
  }

  static #log(level, message, data = undefined) {

    if (!Logger.#shouldLog(level)) return;
    // Always log to file
    Logger.#writeToFile(level, message, data);


  }

  static info(message, data = undefined) {
    Logger.#log('info', message, data);
  }


  static debug(message, data = undefined) {
    Logger.#log('debug', message, data);
  }

  static warn(message, data = undefined) {
    Logger.#log('warn', message,  data);
  }

  static error(message, data = undefined) {
    Logger.#log('error', message, data);
  }

  static success(message, data = undefined) {
    Logger.#log('success', message, data);
  }
}

import { v4 as uuidv4 } from 'uuid';

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export const attachUUID = asyncHandler(async (req, res, next) => {
  const uuid = uuidv4();
  res.locals.uuid = uuid;
  next();
});



