-- Script para resetear la base de datos en desarrollo
-- Ejecutar: mysql -u taskflow_user -p taskflow_db < scripts/reset-db.sql

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `tasks`;
DROP TABLE IF EXISTS `project_collaborators`;
DROP TABLE IF EXISTS `projects`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

