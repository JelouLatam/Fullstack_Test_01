// backend/__tests__/auth-basic.test.ts - CORREGIDO
import request from 'supertest';
import { app } from '../src/server';

describe('Auth API - Basic Tests', () => {
  test('POST /api/auth/register with invalid data should return 400', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'invalid-email',
        password: '123'
      })
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Email, password and name are required');
  });

  test('POST /api/auth/login with no data should return 400', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({})
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Email and password are required');
  });

  test('GET /api/auth/profile without token should return 401', async () => {
    const response = await request(app)
      .get('/api/auth/profile')
      .expect(401);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('No token provided');
  });
});
