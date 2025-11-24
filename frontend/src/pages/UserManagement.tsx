import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@store/authStore";
import {
  getUsers,
  updateUserRole,
  type GetUsersParams,
} from "@services/userService";
import type { User } from "../types";
import toast from "react-hot-toast";
import { FiSearch, FiUser, FiShield, FiUserCheck } from "react-icons/fi";
import { Pagination } from "@components/ui/Pagination";
import { PAGINATION } from "@constants";

const ROLE_LABELS: Record<"SUPERADMIN" | "ADMIN" | "USER", string> = {
  SUPERADMIN: "Super Administrador",
  ADMIN: "Administrador",
  USER: "Usuario",
};

const ROLE_COLORS: Record<"SUPERADMIN" | "ADMIN" | "USER", string> = {
  SUPERADMIN: "bg-purple-100 text-purple-800 border-purple-300",
  ADMIN: "bg-blue-100 text-blue-800 border-blue-300",
  USER: "bg-gray-100 text-gray-800 border-gray-300",
};

export default function UserManagementPage() {
  const { user: currentUser } = useAuthStore();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    "SUPERADMIN" | "ADMIN" | "USER" | "all"
  >("all");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const {
    data: usersData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["users", page, search, roleFilter],
    queryFn: () => {
      const params: GetUsersParams = {
        page,
        limit: PAGINATION.DEFAULT_LIMIT,
      };
      if (search.trim()) {
        params.search = search.trim();
      }
      if (roleFilter !== "all") {
        params.role = roleFilter;
      }
      return getUsers(params);
    },
    enabled: !!currentUser,
  });

  // Mutación para actualizar rol
  const updateRoleMutation = useMutation({
    mutationFn: ({
      userId,
      role,
    }: {
      userId: string;
      role: "SUPERADMIN" | "ADMIN" | "USER";
    }) => updateUserRole(userId, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Rol actualizado exitosamente");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al actualizar el rol");
    },
  });

  const handleRoleChange = (
    user: User,
    newRole: "SUPERADMIN" | "ADMIN" | "USER"
  ) => {
    if (user.id === currentUser?.id) {
      toast.error("No puedes cambiar tu propio rol");
      return;
    }

    if (user.role === newRole) {
      return;
    }

    if (
      window.confirm(
        `¿Estás seguro de que deseas cambiar el rol de ${user.name} a ${ROLE_LABELS[newRole]}?`
      )
    ) {
      updateRoleMutation.mutate({ userId: user.id, role: newRole });
    }
  };

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="spinner h-8 w-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="rounded-xl border border-[#D7D7D6] bg-white p-12 text-center">
            <p className="mb-4 text-sm text-red-600">
              Error al cargar los usuarios
            </p>
          </div>
        </div>
      </div>
    );
  }

  const users = usersData?.data || [];
  const total = usersData?.total || 0;
  const totalPages = usersData?.totalPages || 0;

  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Gestión de Usuarios
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Administra los roles de los usuarios del sistema
          </p>
        </div>

        {/* Filtros */}
        <div className="card mb-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            {/* Búsqueda */}
            <div className="flex-1">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por nombre o email..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="input w-full pl-10"
                />
              </div>
            </div>

            {/* Filtro por rol */}
            <div className="sm:w-48">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value as typeof roleFilter);
                  setPage(1);
                }}
                className="input w-full"
              >
                <option value="all">Todos los roles</option>
                <option value="SUPERADMIN">Super Administrador</option>
                <option value="ADMIN">Administrador</option>
                <option value="USER">Usuario</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tabla de usuarios */}
        <div className="card">
          {users.length === 0 ? (
            <div className="py-12 text-center">
              <FiUser className="mx-auto mb-4 h-12 w-12 text-gray-400" />
              <p className="text-gray-600">No se encontraron usuarios</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#D7D7D6]">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Usuario
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Rol Actual
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Cambiar Rol
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Fecha de Registro
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-[#D7D7D6] transition-colors hover:bg-gray-50"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-100">
                              <FiUser className="h-5 w-5 text-primary-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {user.name}
                              </p>
                              {user.id === currentUser?.id && (
                                <p className="text-xs text-gray-500">(Tú)</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-gray-700">{user.email}</p>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${ROLE_COLORS[(user.role || "USER") as keyof typeof ROLE_COLORS]}`}
                          >
                            {user.role === "SUPERADMIN" && (
                              <FiShield className="mr-1 h-3 w-3" />
                            )}
                            {user.role === "ADMIN" && (
                              <FiUserCheck className="mr-1 h-3 w-3" />
                            )}
                            {
                              ROLE_LABELS[
                                (user.role ||
                                  "USER") as keyof typeof ROLE_LABELS
                              ]
                            }
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          {user.id === currentUser?.id ? (
                            <span className="text-xs text-gray-500">
                              No disponible
                            </span>
                          ) : (
                            <select
                              value={user.role || "USER"}
                              onChange={(e) =>
                                handleRoleChange(
                                  user,
                                  e.target.value as
                                    | "SUPERADMIN"
                                    | "ADMIN"
                                    | "USER"
                                )
                              }
                              disabled={updateRoleMutation.isPending}
                              className="input min-w-[140px] px-2 py-1.5 text-sm"
                            >
                              <option value="USER">Usuario</option>
                              <option value="ADMIN">Administrador</option>
                              <option value="SUPERADMIN">
                                Super Administrador
                              </option>
                            </select>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-gray-600">
                            {new Date(user.createdAt).toLocaleDateString(
                              "es-ES",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginación */}
              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    totalItems={total}
                    itemsPerPage={PAGINATION.DEFAULT_LIMIT}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
