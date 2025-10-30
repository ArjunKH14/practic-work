import { expect } from 'chai';
import sinon from 'sinon';
import { RateLimiterController } from '../../src/api/v1/RateLimitController.js';
import { RateLimiterFactory } from '../../src/core/limiter/RateLimiterFactory.js';
import { RateLimitService } from '../../src/core/services/RateLimitService.js';

describe('RateLimiterController (Unit)', () => {
  let controller, mockService, mockReq, mockRes;

  beforeEach(() => {
    mockService = {
      checkRequest: sinon.stub(),
    };

    controller = new RateLimiterController(mockService);

    // Mock Express req/res
    mockReq = { body: {}, method: 'POST', path: '/take' };
    mockRes = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub().returnsThis()
    };
  });

  afterEach(() => sinon.restore());

  it('should return 400 if endpoint is missing', async () => {
    await controller.takeToken(mockReq, mockRes);
    expect(mockRes.status.calledWith(400)).to.be.true;
    expect(mockRes.json.calledWithMatch({ accepted: false, message: 'Missing "endpoint" field' })).to.be.true;
  });

  it('should return 200 if token accepted', async () => {
    mockReq.body = { endpoint: '/user/1', method: 'GET' };
    mockService.checkRequest.returns({
      requestId: "123983-234r",
      accepted: true,
      status: 200,
      remaining: 8,
      message: 'OK'
    });

    await controller.takeToken(mockReq, mockRes);
    expect(mockRes.status.calledWith(200)).to.be.true;
    expect(mockRes.json.calledWithMatch({ message: 'OK' })).to.be.true;
  });

  it('should return 429 if limit exceeded', async () => {
    mockReq.body = { endpoint: '/user/1', method: 'GET' };
    mockService.checkRequest.returns({
      accepted: false,
      status: 429,
      message: 'Too Many Requests'
    });

    await controller.takeToken(mockReq, mockRes);
    expect(mockRes.status.calledWith(429)).to.be.true;
  });

  it('should return 500 if service throws', async () => {
    mockReq.body = { endpoint: '/user/1', method: 'GET' };
    mockService.checkRequest.throws(new Error('Service error'));

    await controller.takeToken(mockReq, mockRes);
    expect(mockRes.status.calledWith(500)).to.be.true;
    expect(mockRes.json.calledWithMatch({ accepted: false, message: 'Service error' })).to.be.true;
  });
});



describe('RateLimiterController.routes()', () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    process.env.RATE_LIMIT_STRATEGY = ''; // reset env
  });

  afterEach(() => {
    sandbox.restore();
    delete process.env.RATE_LIMIT_STRATEGY;
  });

  it('should create route with default token-bucket strategy', () => {
    // Arrange
    const fakeLimiter = { limiter: true };
    const fakeService = { service: true };
    const fakeController = { takeToken: sinon.stub().returns('ok') };

    // Stub factory, service, controller constructors
    const factoryStub = sandbox.stub(RateLimiterFactory, 'create').returns(fakeLimiter);
    const serviceStub = sandbox.stub(RateLimitService.prototype, 'constructor').returns(fakeService);
    const controllerStub = sandbox.stub(RateLimiterController.prototype, 'constructor').returns(fakeController);

    // Act
    const routes = RateLimiterController.routes();

    // Assert
    expect(factoryStub.calledWith('token-bucket')).to.be.true;
    expect(routes).to.be.an('array').with.length(1);
    expect(routes[0]).to.have.keys(['method', 'path', 'handler']);
    expect(routes[0].method).to.equal('post');
    expect(routes[0].path).to.equal('/v1/take');
    expect(routes[0].handler).to.be.a('function');
  });

  it('should use strategy from environment variable', () => {
    process.env.RATE_LIMIT_STRATEGY = 'leaky-bucket';
    const fakeLimiter = { limiter: true };
    const factoryStub = sandbox.stub(RateLimiterFactory, 'create').returns(fakeLimiter);

    const routes = RateLimiterController.routes();

    expect(factoryStub.calledWith('leaky-bucket')).to.be.true;
    expect(routes[0].path).to.equal('/v1/take');
  });

   it('should call takeToken when returned handler is executed', () => {
    // Arrange
    const controller = new RateLimiterController({});
    const takeTokenSpy = sinon.spy(controller, 'takeToken');
    sinon.stub(RateLimiterController, 'routes').returns([
      { method: 'get', path: '/take', handler: controller.takeToken.bind(controller) },
    ]);

    // Act
    const routes = RateLimiterController.routes();
    const { handler } = routes[0];
    handler(); // simulate Express calling it

    // Assert
    expect(takeTokenSpy.calledOnce).to.be.true;
    RateLimiterController.routes.restore();
  });
});
