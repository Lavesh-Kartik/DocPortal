#!/bin/bash

# =====================================================
# Deploy Script — Builds & deploys to EC2
# Usage: ./deploy.sh
# =====================================================

set -e

# ======= CONFIGURE THESE =======
EC2_USER="ubuntu"
EC2_HOST="3.110.181.125"       # ← Replace with your EC2 public IP
PEM_KEY="key/doc-portal-key.pem"      # ← Replace with your .pem key file path
# ================================

echo "============================================="
echo "  Secure Doc Portal — Full Deployment"
echo "============================================="

# Step 1: Build Backend
echo ""
echo "[1/5] Building Backend (Spring Boot)..."
cd ../backend
./mvnw clean package -DskipTests -q
echo "  ✓ Backend JAR built: target/demo-0.0.1-SNAPSHOT.jar"

# Step 2: Build Frontend
echo ""
echo "[2/5] Building Frontend (React)..."
cd ../frontend
npm install --silent
npm run build
echo "  ✓ Frontend built: dist/"
cd ../deploy

# Step 3: Upload to EC2
echo ""
echo "[3/5] Uploading to EC2 ($EC2_HOST)..."

# Create app directory on EC2
ssh -i "$PEM_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "mkdir -p ~/secure-doc-portal"

# Upload backend JAR
scp -i "$PEM_KEY" ../backend/target/demo-0.0.1-SNAPSHOT.jar "$EC2_USER@$EC2_HOST:~/secure-doc-portal/app.jar"
echo "  ✓ Backend JAR uploaded"

# Upload frontend build
scp -i "$PEM_KEY" -r ../frontend/dist "$EC2_USER@$EC2_HOST:~/secure-doc-portal/"
echo "  ✓ Frontend build uploaded"

# Upload environment file
scp -i "$PEM_KEY" ../backend/.env "$EC2_USER@$EC2_HOST:~/secure-doc-portal/.env"
echo "  ✓ Environment file uploaded"

# Upload deploy configs
scp -i "$PEM_KEY" setup-ec2.sh secure-doc-portal.service nginx.conf "$EC2_USER@$EC2_HOST:~/secure-doc-portal/"
echo "  ✓ Config files uploaded"

# Step 4: Run setup on EC2
echo ""
echo "[4/5] Running setup on EC2..."
ssh -i "$PEM_KEY" "$EC2_USER@$EC2_HOST" "cd ~/secure-doc-portal && chmod +x setup-ec2.sh && sudo ./setup-ec2.sh"

# Step 5: Start/restart the backend service
echo ""
echo "[5/5] Starting backend service..."
ssh -i "$PEM_KEY" "$EC2_USER@$EC2_HOST" "sudo systemctl restart secure-doc-portal"

echo ""
echo "============================================="
echo "  ✅ Deployment Complete!"
echo ""
echo "  🌐 Frontend: http://$EC2_HOST"
echo "  🔌 API:      http://$EC2_HOST/api"
echo ""
echo "  📋 Check backend logs:"
echo "     ssh -i $PEM_KEY $EC2_USER@$EC2_HOST"
echo "     sudo journalctl -u secure-doc-portal -f"
echo "============================================="
