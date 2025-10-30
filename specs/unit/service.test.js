import { expect } from 'chai';
import sinon from 'sinon';
import { RateLimitService } from '../../src/core/services/RateLimitService.js';

describe('RateLimitService', () => {
  let mockStrategy;
  let service;

  beforeEach(() => {
    mockStrategy = {
      take: sinon.stub(),
      getStatus: sinon.stub(),
    };
    service = new RateLimitService(mockStrategy);
  });

  it('should call strategy.take() on checkRequest()', () => {
    mockStrategy.take.returns({ accepted: true, remaining: 4 });
    const result = service.checkRequest('GET', '/api/test');

    expect(mockStrategy.take.calledOnce).to.be.true;
    expect(result).to.include({ accepted: true, status: 200 });
  });

  it('should return 429 when not accepted', () => {
    mockStrategy.take.returns({ accepted: false, remaining: 0 });
    const result = service.checkRequest('GET', '/api/test');
    expect(result.status).to.equal(429);
  });

  it('should call getStatus()', () => {
    mockStrategy.getStatus.returns({ snapshot: 'ok' });
    const result = service.getStatus();
    expect(mockStrategy.getStatus.calledOnce).to.be.true;
    expect(result).to.deep.equal({ snapshot: 'ok' });
  });
});

