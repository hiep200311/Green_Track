module.exports = {
  apps: [
    // Development Environment
    {
      name: 'greentrack-api-dev',
      script: 'dist/apps/api/main.js',
      cwd: '/path/to/your/dev/deployment',
      instances: 1,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      error_file: './logs/api-dev-error.log',
      out_file: './logs/api-dev-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
    },
    
    // Production Environment
    {
      name: 'greentrack-api-prod',
      script: 'dist/apps/api/main.js',
      cwd: '/path/to/your/prod/deployment',
      instances: 2, // Use multiple instances for load balancing
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/api-prod-error.log',
      out_file: './logs/api-prod-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 4000,
    },
  ],
};
