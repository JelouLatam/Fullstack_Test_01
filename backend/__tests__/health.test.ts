// backend/__tests__/health.test.ts
import request from 'supertest';
import { app } from '../src/server';

describe('Health Check API', () => {
  test('GET /health should return server status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body).toHaveProperty('status', 'OK');
    expect(response.body).toHaveProperty('message', 'Server is running');
    expect(response.body).toHaveProperty('timestamp');
  });
});
