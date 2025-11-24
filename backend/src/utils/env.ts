/**
 * Environment variable utilities
 */

/**
 * Gets required environment variable or throws error
 */
export function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

/**
 * Gets environment variable with default value
 */
export function getEnvWithDefault(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

/**
 * Gets required numeric environment variable or throws error
 */
export function getEnvNumber(key: string): number {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  const num = parseInt(value, 10);
  if (isNaN(num)) {
    throw new Error(`Invalid numeric value for environment variable: ${key}`);
  }
  return num;
}

/**
 * Gets numeric environment variable with default value
 */
export function getEnvNumberWithDefault(
  key: string,
  defaultValue: number
): number {
  const value = process.env[key];
  if (!value) {
    return defaultValue;
  }
  const num = parseInt(value, 10);
  if (isNaN(num)) {
    return defaultValue;
  }
  return num;
}

/**
 * Gets boolean environment variable
 */
export function getEnvBoolean(
  key: string,
  defaultValue: boolean = false
): boolean {
  const value = process.env[key];
  if (!value) {
    return defaultValue;
  }
  return value.toLowerCase() === "true" || value === "1";
}

/**
 * Gets current NODE_ENV value
 */
export function getNodeEnv(): string {
  return process.env.NODE_ENV || "development";
}

/**
 * Checks if current environment is development
 */
export function isDevelopment(): boolean {
  return getNodeEnv() === "development";
}

/**
 * Checks if current environment is production
 */
export function isProduction(): boolean {
  return getNodeEnv() === "production";
}

/**
 * Checks if current environment is test
 */
export function isTest(): boolean {
  return getNodeEnv() === "test";
}
