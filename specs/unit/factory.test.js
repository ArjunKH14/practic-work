import { expect } from 'chai';
import sinon from 'sinon';

import { RateLimiterFactory } from '../../src/core/limiter/RateLimiterFactory.js';
import { TokenBucketLimiter } from '../../src/core/limiter/TokenBucketLimiter.js';
import { ConfigLoader } from '../../src/config/ConfigLoader.js'

describe('RateLimiterFactory', () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    const fakeConfig = {
      '/user': { GET: { burst: 10, sustain: 5 } }
    };

    sandbox.stub(ConfigLoader, 'get').withArgs('rateLimitsPerEndpoint').returns(fakeConfig);
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('should create a TokenBucketLimiter instance when "token-bucket" strategy is passed', () => {
  
    const limiter = RateLimiterFactory.create('token-bucket');
    expect(limiter).to.be.instanceOf(TokenBucketLimiter);
  });

  it('should default to TokenBucketLimiter when no strategy is provided', () => {
    const limiter = RateLimiterFactory.create();
    expect(limiter).to.be.instanceOf(TokenBucketLimiter);
  });

  it('should still return TokenBucketLimiter for unknown strategy (fallback)', () => {
    const limiter = RateLimiterFactory.create('unknown-strategy');
    expect(limiter).to.be.instanceOf(TokenBucketLimiter);
  });
  });
