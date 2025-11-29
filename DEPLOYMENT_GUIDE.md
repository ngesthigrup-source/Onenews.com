#!/bin/bash
# Production Deployment Guide for ONEBE NEWS
# Step-by-step instructions to deploy your application

echo "🚀 ONEBE NEWS Production Deployment Guide"
echo "=========================================="
echo ""

echo "Step 1: Update Environment Variables"
echo "------------------------------------"
echo "❌ BEFORE DEPLOYING, edit backend/.env with:"
echo "   - Change NODE_ENV to: production"
echo "   - Set ADMIN_PASSWORD to a STRONG password"
echo "   - Set ADMIN_SECRET to a random 32+ character string"
echo "   - Set ADMIN_EXPORT_TOKEN to a random 32+ character string"
echo "   - Add STRIPE_PUBLIC_KEY and STRIPE_SECRET_KEY"
echo ""
echo "Generate random secrets (on Linux/Mac):"
echo "   openssl rand -base64 32"
echo ""

echo "Step 2: Seed the Database"
echo "------------------------"
echo "Run: cd backend && node seed.js"
echo "This creates initial data (articles, categories, etc.)"
echo ""

echo "Step 3: Install PM2 Globally (for process management)"
echo "-----------------------------------------------------"
echo "Run: npm install -g pm2"
echo ""

echo "Step 4: Start Application with PM2"
echo "-----------------------------------"
echo "Run: pm2 start ecosystem.config.js --env production"
echo ""

echo "Step 5: Set up Nginx Reverse Proxy"
echo "-----------------------------------"
echo "Create /etc/nginx/sites-available/onebe-news:"
echo ""
cat << 'EOF'
server {
    listen 80;
    server_name your_domain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your_domain.com;
    
    # SSL Certificates (use Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/your_domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your_domain.com/privkey.pem;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    
    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    
    # Proxy to Node.js backend
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
echo ""

echo "Step 6: Enable SSL with Let's Encrypt"
echo "-------------------------------------"
echo "Run: sudo certbot certonly --nginx -d your_domain.com"
echo ""

echo "Step 7: Enable Nginx Site"
echo "-------------------------"
echo "Run: sudo ln -s /etc/nginx/sites-available/onebe-news /etc/nginx/sites-enabled/"
echo "Run: sudo systemctl restart nginx"
echo ""

echo "Step 8: Set up Database Backups (Cron Job)"
echo "-------------------------------------------"
echo "Edit crontab: crontab -e"
echo "Add: 0 2 * * * /home/zain/Videos/onebe.code/scripts/backup_sqlite.sh"
echo "This backs up database daily at 2 AM"
echo ""

echo "Step 9: Monitor Application"
echo "----------------------------"
echo "View logs: pm2 logs onebe-news"
echo "Monitor status: pm2 monit"
echo "Save PM2 to restart on reboot: pm2 startup && pm2 save"
echo ""

echo "Useful PM2 Commands:"
echo "-------------------"
echo "  pm2 status                 - Show app status"
echo "  pm2 logs onebe-news        - View real-time logs"
echo "  pm2 restart onebe-news     - Restart application"
echo "  pm2 stop onebe-news        - Stop application"
echo "  pm2 delete onebe-news      - Remove from PM2"
echo ""

echo "✅ Deployment checklist complete!"
