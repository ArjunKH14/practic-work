import { Logger } from '../../utils/Logger.js';

export class RateLimitService {
  constructor(strategy) {
    this.strategy = strategy;
  }


  checkRequest(method, endpoint) {
    Logger.debug(`Checking request`, { method, endpoint });
    const result = this.strategy.take(method, endpoint);
    return {
      accepted: result.accepted,
      status: result.accepted ? 200 : 429,
      remaining: result.remaining,
      message: result.accepted ? 'OK' : result.message
    };
  }


  getStatus() {
    return this.strategy.getStatus();
  }
}