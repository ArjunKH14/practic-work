import { RateLimiterFactory } from '../../core/limiter/RateLimiterFactory.js'
import { RateLimitService } from '../../core/services/RateLimitService.js'
import { Logger } from '../../utils/Logger.js';
import { v4 as uuidv4 } from 'uuid';


/**
 * 
 * RateLimiterController Class
 * 
 * @description: Handles all incoming API requests to the rate limiter.
 * Generates a unique requestId for traceability,
 * applies rate limiting logic
 */

export class RateLimiterController {

  constructor(service) {
    this.service = service;
    this.takeToken = this.takeToken.bind(this);
  }

  async takeToken(req, res) {
    let executionId = res.locals?.uuid ?? uuidv4();
    Logger.info("RateLimiterController takeToken Called", {executionId})
    try {
      const { endpoint } = req.body;
      if (!endpoint) {
        Logger.error("Missing EndPoint field", {executionId})
        return res.status(400).json({ requestId: executionId, accepted: false, status: 400, "remaining": 0, message: 'Missing "endpoint" field' });
      }
      let [method, ...path] = endpoint.split(' ');
      path = path.join(' ').trim();
      Logger.debug("Request Details Called", { path, method: method, executionId })


      const result = this.service.checkRequest(method, path);
      Logger.success(`Request processed for takeToken`, { endpoint, result,executionId });
      return res.status(result.status).json({ requestId: executionId, ...result });
    } catch (err) {
      Logger.error(`takeToken() failed`, {executionId,...err});
      return res.status(500).json({ requestId: executionId, status: 500, accepted: false, "remaining": 0, message: err?.message });
    }
  }
  

  static routes() {
    const strategyType =
      process.env.RATE_LIMIT_STRATEGY ||
      'token-bucket';

    const limiter = RateLimiterFactory.create(strategyType);
    const service = new RateLimitService(limiter);
    const controller = new RateLimiterController(service);

    return [
      { method: 'post', path: '/v1/take', handler: controller.takeToken }
    ];

  }
}

