
#!/bin/bash

# ==========================================
# TURF UMPIRE - APACHE SYNC & DEPLOYMENT
# ==========================================

set -e

PROJECT_DIR="/home/jothiswaranoh5717/htdocs/turf-umpire"
SOURCE_CONF="$PROJECT_DIR/deployment/turf.conf"
APACHE_CONF="/etc/apache2/sites-available/turf.conf"

echo "======================================"
echo "      TURF UMPIRE APACHE SYNC"
echo "======================================"

# Check root permissions
if [ "$EUID" -ne 0 ]; then
    echo "Please run using sudo:"
    echo "sudo ./sync.sh"
    exit 1
fi

# Check configuration file
if [ ! -f "$SOURCE_CONF" ]; then
    echo "ERROR: turf.conf not found!"
    exit 1
fi

# Copy configuration
echo "[1/5] Copying turf.conf..."
cp "$SOURCE_CONF" "$APACHE_CONF"

# Enable required Apache modules
echo "[2/5] Enabling Apache modules..."
a2enmod rewrite
a2enmod deflate
a2enmod expires

# Enable website
echo "[3/5] Enabling Turf Umpire site..."
a2ensite turf.conf

# Validate Apache configuration
echo "[4/5] Testing Apache configuration..."
apache2ctl configtest

# Reload Apache
echo "[5/5] Reloading Apache..."
sudo service apache2 restart

echo "======================================"
echo "      DEPLOYMENT SUCCESSFUL!"
echo "======================================"
echo "Website: https://turfumpire.selfmade.games"
echo "Config:  $APACHE_CONF"
echo "======================================"
