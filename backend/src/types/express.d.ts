declare global {
  namespace Express {
    interface Request {
      /** Id del usuario autenticado; lo rellena el middleware `authenticate`. */
      userId?: number;
    }
  }
}
export {};
