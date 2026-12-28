module.exports = {
  apps: [
    {
      name: 'organic-bandi-api',
      script: 'index.js',
      cwd: '/var/www/organic-bandi/server',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
    },
  ],
};
