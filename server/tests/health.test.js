/**
 * Health Check Endpoint Tests
 */
const request = require('supertest');
const { app } = require('../server');

describe('Health Check Endpoint', () => {
  test('GET /api/health should return status OK', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body.status).toBe('OK');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('database');
    expect(response.body).toHaveProperty('version');
  });

  test('GET / should return API information', async () => {
    const response = await request(app)
      .get('/')
      .expect(200);

    expect(response.body.message).toBe('Welcome to KrishiChain API');
    expect(response.body.status).toBe('Running');
    expect(response.body).toHaveProperty('endpoints');
  });
});

describe('Rate Limiting', () => {
  test('Should return 429 after too many requests', async () => {
    // Make multiple requests to trigger rate limit
    const requests = Array(105).fill(null);
    
    for (let i = 0; i < requests.length; i++) {
      const response = await request(app).get('/api/health');
      
      if (i >= 100) {
        expect(response.status).toBe(429);
        expect(response.body.message).toContain('Too many requests');
      }
    }
  });
});
