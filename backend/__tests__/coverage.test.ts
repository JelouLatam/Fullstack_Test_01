// backend/__tests__/coverage.test.ts
import request from 'supertest';
import { app } from '../src/server';

describe('Coverage Tests', () => {
  test('Auth endpoints coverage', async () => {
    // Register validation
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@test.com' }) // Missing required fields
      .expect(400);

    // Login validation  
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({}) // Empty data
      .expect(400);

    // Profile without auth
    const profileResponse = await request(app)
      .get('/api/auth/profile')
      .expect(401);

    expect(registerResponse.body).toHaveProperty('error');
    expect(loginResponse.body).toHaveProperty('error');
    expect(profileResponse.body).toHaveProperty('error');
  });

  test('Projects endpoints coverage', async () => {
    // All projects endpoints should require auth
    const responses = await Promise.all([
      request(app).get('/api/projects').expect(401),
      request(app).post('/api/projects').send({ name: 'Test' }).expect(401),
    ]);

    responses.forEach(response => {
      expect(response.body).toHaveProperty('error', 'No token provided');
    });
  });

  test('Dashboard endpoints coverage', async () => {
    const response = await request(app)
      .get('/api/dashboard/stats')
      .expect(401);

    expect(response.body).toHaveProperty('error', 'No token provided');
  });
});
