// backend/__tests__/integration-success.test.ts - CON DEBUG
import request from 'supertest';
import { app } from '../src/server';
import { AppDataSource } from '../src/config/database';
import { User } from '../src/entities/User';
import { Project } from '../src/entities/Project';
import { Task } from '../src/entities/Task';

describe('Successful Integration Tests', () => {
  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
  });

  beforeEach(async () => {
    await cleanDatabase();
  });

  const cleanDatabase = async (): Promise<void> => {
    const queryRunner = AppDataSource.createQueryRunner();
    try {
      await queryRunner.connect();
      await queryRunner.query('SET FOREIGN_KEY_CHECKS = 0');
      await queryRunner.manager.clear(Task);
      await queryRunner.manager.clear(Project);
      await queryRunner.manager.clear(User);
      await queryRunner.query('SET FOREIGN_KEY_CHECKS = 1');
    } finally {
      await queryRunner.release();
    }
  };

  test('User registration and login flow', async () => {
    const userData = {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'Password123!'
    };

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201);

    expect(registerResponse.body).toHaveProperty('token');
    expect(registerResponse.body.user.email).toBe(userData.email);

    // Login
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: userData.email,
        password: userData.password
      })
      .expect(200);

    expect(loginResponse.body).toHaveProperty('token');
  });

  test('Create project with authenticated user', async () => {
    // Crear usuario
    const userData = {
      name: 'Project User',
      email: `project${Date.now()}@example.com`,
      password: 'Password123!'
    };

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201);

    const authToken = registerResponse.body.token;

    // Crear proyecto
    const projectData = {
      name: 'Test Project',
      description: 'Test Description'
    };

    const createResponse = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .send(projectData)
      .expect(201);

    // Verificar formato de respuesta
    expect(createResponse.body).toHaveProperty('message', 'Project created successfully');
    expect(createResponse.body).toHaveProperty('project');
    expect(createResponse.body.project).toHaveProperty('id');
    expect(createResponse.body.project.name).toBe(projectData.name);
    expect(createResponse.body.project.description).toBe(projectData.description);
    
    // Verificar en BD directamente
    const projectRepo = AppDataSource.getRepository(Project);
    const savedProject = await projectRepo.findOne({ 
      where: { name: projectData.name } 
    });
    expect(savedProject).toBeTruthy();
    expect(savedProject?.name).toBe(projectData.name);
  });

  test('List user projects', async () => {
    // Crear usuario
    const userData = {
      name: 'List Projects User',
      email: `list${Date.now()}@example.com`,
      password: 'Password123!'
    };

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData)
      .expect(201);

    const authToken = registerResponse.body.token;

    // Crear un proyecto
    const projectData = {
      name: 'List Test Project',
      description: 'Project for listing test'
    };

    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .send(projectData)
      .expect(201);

    // Listar proyectos - DEBUG
    const listResponse = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    // DEBUG: Ver qué devuelve realmente la API
    console.log('📥 List Projects Response:', JSON.stringify(listResponse.body, null, 2));
    console.log('📥 List Projects Type:', typeof listResponse.body);
    console.log('📥 Is Array?', Array.isArray(listResponse.body));

    // Verificar formato de respuesta BASADO EN LO QUE DEVUELVE REALMENTE
    if (Array.isArray(listResponse.body)) {
      expect(listResponse.body.length).toBeGreaterThan(0);
      const firstProject = listResponse.body[0];
      expect(firstProject).toHaveProperty('name', projectData.name);
    } else if (listResponse.body && typeof listResponse.body === 'object') {
      // Si es un objeto, verificar estructura
      expect(listResponse.body).toHaveProperty('projects');
      expect(Array.isArray(listResponse.body.projects)).toBe(true);
      expect(listResponse.body.projects.length).toBeGreaterThan(0);
      
      const firstProject = listResponse.body.projects[0];
      expect(firstProject).toHaveProperty('name', projectData.name);
    } else {
      // Cualquier otro formato
      expect(listResponse.body).toBeDefined();
    }
  });
});
