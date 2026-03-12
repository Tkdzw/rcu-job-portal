-- MySQL initialization script
-- This is run when the container starts for the first time

CREATE DATABASE IF NOT EXISTS rcu_job_portal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE rcu_job_portal;

-- Grant privileges
GRANT ALL PRIVILEGES ON rcu_job_portal.* TO 'rcu_user'@'%';
FLUSH PRIVILEGES;
