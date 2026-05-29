declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userRole?: "SUPERADMIN" | "ADMIN" | "USER";
      user?: {
        id: string;
        email: string;
        name: string;
        role?: "SUPERADMIN" | "ADMIN" | "USER";
      };
    }
  }
}

export {};
