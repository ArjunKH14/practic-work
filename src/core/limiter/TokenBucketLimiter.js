import { ConfigLoader } from '../../config/ConfigLoader.js';
import { RateLimiterStrategy } from './RateLimiterStrategy.js';
import { Logger } from '../../utils/Logger.js';


export class TokenBucketLimiter extends RateLimiterStrategy {
    constructor(configLimits=undefined) {
        super();
        this.buckets = new Map();
        
        // Fetch EndPoints Config Details
        const limits =  configLimits ?? ConfigLoader.get('rateLimitsPerEndpoint');
        
        
        // Setup Token Bucket for each endpoint and each method
        for (const [endpoint, methods] of Object.entries(limits)) {
            for (const [method, config] of Object.entries(methods)) {
                const refillRatePerSec = config.sustain / 60;  // Refill Rate Per sec
                const key = `${method.toUpperCase()} ${endpoint}`;
                this.buckets.set(key, {
                    tokens: config.burst,
                    burst: config.burst,
                    lastRefill: Date.now(),
                    refillRatePerSec
                });

            }
            Logger.debug(`[Core] TokenBucketLimiter created`, {
                endpoints: endpoint,
                methods
            })
        }

    }

    take(method, endpoint) {
        const key = `${method.toUpperCase()} ${endpoint}`;
        const bucket = this.buckets.get(key);
        if (!bucket) {
            return { accepted: false, remaining: 0, message: `No rate limit defined for ${key}` };
        }
        
        //Calculate Refill rate as soon as possible which is based on millisecs
        const now = Date.now();
        const elapsedMs = now - bucket.lastRefill;
        const refillPerMs = bucket.refillRatePerSec / 1000;
    
        // Based on last called ms which is elapsedMs * refillPerMs
        const refillTokens = elapsedMs * refillPerMs;
        if (refillTokens > 0) {
            //If Token can be refilled to , min of burst or refilled token
            bucket.tokens = Math.min(bucket.burst, bucket.tokens + refillTokens);
            bucket.lastRefill = now;
        }

        if (bucket.tokens >= 1) {
            bucket.tokens -= 1;
            Logger.debug(`Token granted`, { method, endpoint, remaining: bucket.tokens });
            return { accepted: true, remaining: Math.floor(bucket.tokens) };
        }
        
        // If token doesnt exist then ratelimit not exceeded
         Logger.warn(`Rate limit exceeded`, { method, endpoint });
        return { accepted: false, remaining: Math.floor(bucket.tokens) };
    }
}
