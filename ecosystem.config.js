module.exports = {
  apps: [
    {
      name: 'onebe-news',
      script: './backend/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      // Restart strategy
      max_memory_restart: '1G',
      autorestart: true,
      watch: false,
      
      // Error & output logging
      error_file: './logs/error.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Grace period
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 3000,
      
      // Cluster settings
      ignore_watch: ['node_modules', 'database', 'logs'],
      
      // Graceful shutdown
      shutdown_with_message: true
    }
  ],
  
  // Deploy configuration (optional)
  deploy: {
    production: {
      user: 'root',
      host: 'your_server_ip',
      ref: 'origin/main',
      repo: 'git@github.com:your_username/onebe-news.git',
      path: '/var/www/onebe-news',
      'post-deploy': 'npm install && npm start'
    }
  }
};
