describe('RateLimit API Integration', () => {
  let app;

  before(async () => {
    const appInstance = new App();
    app = appInstance.express || appInstance.app || appInstance;
  });

  describe('GET /', () => {
    it('responds with hello world', async () => {
      const res = await request(app).get('/health');
      expect(res.status).to.equal(200);
      expect(res.body).to.have.keys(['timestamp', 'status']);
    });
  });

  describe('POST /v1/take', () => {
    it('should accept a request and return OK when tokens available', async () => {
      const res = await request(app)
        .post('/v1/take')
        .send({ endpoint: 'POST /userinfo'});

      expect(res.status).to.equal(200);
      expect(res.body).to.have.keys(['message', 'remaining','accepted','status', 'requestId']);
    });

    it('should return 429 Too Many Requests after exceeding the limit', async () => {
      for (let i = 0; i < 20; i++) {
        await request(app)
          .post('/v1/take')
          .send({ endpoint: 'POST /user/:id'});
      }

      const res = await request(app)
        .post('/v1/take')
        .send({ endpoint: 'POST /user/:id'});

      expect(res.status).to.equal(429);
      expect(res.body.accepted).to.equal(false);
    });
  });
});

