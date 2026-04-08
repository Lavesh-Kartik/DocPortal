#!/bin/bash

# =====================================================
# EC2 Initial Setup Script — Run ONCE on a fresh instance
# Usage: sudo ./setup-ec2.sh
# =====================================================

set -e

echo "============================================="
echo "  Secure Doc Portal — EC2 Setup"
echo "============================================="

echo "[1/5] Updating system packages..."
apt-get update -y && apt-get upgrade -y

echo "[2/5] Installing Java 17 (OpenJDK)..."
apt-get install -y openjdk-17-jdk

echo "[3/5] Installing Nginx..."
apt-get install -y nginx

echo "[4/5] Configuring Spring Boot as a systemd service..."
cp secure-doc-portal.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable secure-doc-portal

echo "[5/5] Configuring Nginx reverse proxy..."
# Copy nginx config
cp nginx.conf /etc/nginx/sites-available/secure-doc-portal

# Create frontend directory
mkdir -p /var/www/html/secure-doc-portal

# Copy React build files
if [ -d "dist" ]; then
    cp -r dist/* /var/www/html/secure-doc-portal/
    chown -R www-data:www-data /var/www/html/secure-doc-portal
    echo "  ✓ Frontend files deployed"
else
    echo "  ⚠ No dist/ folder found — deploy frontend separately"
fi

# Enable the site
ln -sf /etc/nginx/sites-available/secure-doc-portal /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test and restart Nginx
nginx -t
systemctl restart nginx

echo ""
echo "============================================="
echo "  ✅ Setup completed!"
echo "  → Start backend: sudo systemctl start secure-doc-portal"
echo "  → Check status:  sudo systemctl status secure-doc-portal"
echo "  → View logs:     sudo journalctl -u secure-doc-portal -f"
echo "============================================="
