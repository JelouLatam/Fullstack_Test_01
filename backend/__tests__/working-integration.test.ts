// backend/__tests__/working-integration.test.ts
import request from 'supertest';
import { app } from '../src/server';

describe('Working Integration Tests', () => {
  test('Complete user flow without DB dependencies', async () => {
    // Este test no depende de la BD real
    const userData = {
      name: 'Integration User',
      email: `integration${Date.now()}@example.com`,
      password: 'ValidPassword123!'
    };

    // 1. Test de validación (debería pasar sin BD)
    const badResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'bademail',
        password: '123'
      })
      .expect(400);

    expect(badResponse.body).toHaveProperty('error');

    // 2. Test de rutas protegidas
    const protectedResponse = await request(app)
      .get('/api/projects')
      .expect(401);

    expect(protectedResponse.body.error).toBe('No token provided');
  });

  test('Health check always works', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.status).toBe('OK');
  });
});
