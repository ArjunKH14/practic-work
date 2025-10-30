import { TokenBucketLimiter } from './TokenBucketLimiter.js';

/**
 * 
 * Abstract RateLimiter Factory Pattern which can be extensible for future rateLimiters
 */
export class RateLimiterFactory {
    static create(strategyType = 'token-bucket') {
        switch (strategyType) {
            case 'token-bucket':
            default:
                return new TokenBucketLimiter();
        }
    }
}