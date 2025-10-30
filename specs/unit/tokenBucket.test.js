import { expect } from 'chai/index.js';
import { TokenBucketLimiter } from '../../src/core/limiter/TokenBucketLimiter.js';


describe('TokenBucketLimiter (Unit)', () => {
  const config = {
    "/user/:id": {
      "GET": {
        "burst": 10,
        "sustain": 6
      },
      "PATCH": {
        "burst": 10,
        "sustain": 5
      }
    },
    "/userinfo": {
      "POST": {
        "burst": 300,
        "sustain": 100
      }
    },
    '/test': {
      GET: { burst: 5, sustain: 3 }
    }
  }

  let limiter;

  beforeEach(() => {
    limiter = new TokenBucketLimiter(config);
  });
  
  it('should initialize buckets per method', () => {
    const r1 = limiter.take('GET', '/user/:id');
    const r2 = limiter.take('PATCH', '/user/:id');
    expect(r1.accepted).to.be.true;
    expect(r2.accepted).to.be.true;
  });

  it('should allow requests until tokens are exhausted', () => {
    // 5 allowed, 6th should fail
    for (let i = 0; i < 5; i++) {
      const result = limiter.take('GET', '/test');
      expect(result.accepted).to.be.true;
    }

    const result = limiter.take('GET', '/test');
    expect(result.accepted).to.be.false;
  });

  it('should refill tokens over time', async () => {
    for (let i = 0; i < 5; i++) limiter.take('GET', '/user/:id');
    await new Promise(r => setTimeout(r, 1200)); // simulate time for refill
    const result = limiter.take('GET', '/user/:id');
    expect(result.accepted).to.be.true;
  });
  
  it("should fail if endpoint not configured", async () => {
    const r1 = limiter.take('PATCH', '/token');
     expect(r1.accepted).to.be.false;
     expect(r1.remaining).to.equal(0);
  })
});

