// backend/__tests__/routes.test.ts - CORREGIDO
import request from 'supertest';
import { app } from '../src/server';

describe('Protected Routes', () => {
  test('GET /api/projects without auth should return 401', async () => {
    const response = await request(app)
      .get('/api/projects')
      .expect(401);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('No token provided');
  });

  test('GET /api/dashboard/stats without auth should return 401', async () => {
    const response = await request(app)
      .get('/api/dashboard/stats')
      .expect(401);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('No token provided');
  });

  test('POST /api/projects without auth should return 401', async () => {
    const response = await request(app)
      .post('/api/projects')
      .send({ name: 'Test Project' })
      .expect(401);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('No token provided');
  });
});
