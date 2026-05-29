// backend/__tests__/setup/mockDatabase.ts
import { TestDataSource } from '../../src/config/testDatabase';

// Mock de AppDataSource para que use TestDataSource en tests
jest.mock('../../src/config/database', () => {
  return {
    AppDataSource: {
      initialize: jest.fn().mockResolvedValue(null),
      isInitialized: true,
      manager: TestDataSource.manager,
      getRepository: (entity: any) => TestDataSource.getRepository(entity),
      createQueryRunner: () => TestDataSource.createQueryRunner(),
      destroy: jest.fn().mockResolvedValue(null),
    }
  };
});
