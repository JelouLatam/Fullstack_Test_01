import { AppDataSource } from "../config/database";
import { User } from "../models/User";
import { Errors } from "../utils/errors";
import { USER_ROLE } from "../config/constants";
import type { UserRole } from "../config/constants";

export interface UpdateUserRoleData {
  userId: string;
  role: UserRole;
}

export interface UserListFilters {
  search?: string;
  role?: UserRole;
}

export interface PaginatedUsers {
  data: Array<Omit<User, "password">>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const getUsers = async (
  page: number = 1,
  limit: number = 10,
  filters?: UserListFilters
): Promise<PaginatedUsers> => {
  const userRepository = AppDataSource.getRepository(User);

  const queryBuilder = userRepository
    .createQueryBuilder("user")
    .select([
      "user.id",
      "user.email",
      "user.name",
      "user.role",
      "user.createdAt",
      "user.updatedAt",
      "user.twoFactorEnabled",
      "user.aiUsageCount",
    ]);

  if (filters?.search) {
    const sanitizedSearch = filters.search.trim().slice(0, 100);
    if (sanitizedSearch.length > 0) {
      queryBuilder.andWhere(
        "(user.name LIKE :search OR user.email LIKE :search)",
        { search: `%${sanitizedSearch}%` }
      );
    }
  }

  if (filters?.role) {
    queryBuilder.andWhere("user.role = :role", { role: filters.role });
  }

  queryBuilder.orderBy("user.createdAt", "DESC");

  const skipValue = (page - 1) * limit;
  const [data, total] = await queryBuilder
    .skip(skipValue)
    .take(limit)
    .getManyAndCount();

  const usersWithoutPassword = data.map(
    ({ password: _password, ...user }) => user
  );

  return {
    data: usersWithoutPassword,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

/**
 * Obtiene un usuario por ID (sin password)
 */
export const getUserById = async (
  userId: string
): Promise<Omit<User, "password">> => {
  const userRepository = AppDataSource.getRepository(User);

  const user = await userRepository.findOne({
    where: { id: userId },
    select: [
      "id",
      "email",
      "name",
      "role",
      "createdAt",
      "updatedAt",
      "twoFactorEnabled",
      "aiUsageCount",
    ],
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  return user;
};

export const updateUserRole = async (
  userId: string,
  newRole: UserRole,
  currentUserId: string
): Promise<Omit<User, "password">> => {
  const userRepository = AppDataSource.getRepository(User);

  const user = await userRepository.findOne({
    where: { id: userId },
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  if (userId === currentUserId) {
    throw Errors.BAD_REQUEST("No puedes cambiar tu propio rol");
  }

  if (!Object.values(USER_ROLE).includes(newRole)) {
    throw Errors.BAD_REQUEST("Rol inválido");
  }

  user.role = newRole;
  await userRepository.save(user);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _password, ...userWithoutPassword } = user;

  return userWithoutPassword;
};
