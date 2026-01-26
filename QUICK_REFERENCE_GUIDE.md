# Outsolvi Quick Reference Guide

**Last Updated:** January 26, 2026

This is a quick reference for common tasks, commands, and configurations for the Outsolvi system.

---

## Quick Links

- **Production URL:** https://app.outsolvi.com
- **Admin Panel:** https://adminpanel.outsolvi.com/admin-login
- **GitHub Repo:** https://github.com/outsolvidev-sys/backend
- **Latest Tag:** `resend-forgot-password-jan26`

---

## EC2 Server Access

### Connection
```bash
# Connect via AWS Console Browser-based Instance Connect
# User: ssm-user
# Region: Your AWS region
```

### Important Paths
```bash
/var/www/BACKEND              # Main backend code
/var/www/BACKEND/.env.development  # Environment variables
/var/www/BACKEND/backend.log  # Server logs
/var/www/BACKEND_backup_*.tar.gz  # Backups
```

---

## Common Commands

### Backend Management

**Check if backend is running:**
```bash
ps aux | grep node
```

**Start backend:**
```bash
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Stop backend:**
```bash
pkill -f "node server.js"
```

**View logs (live):**
```bash
tail -f /var/www/BACKEND/backend.log
```

**View last 50 log lines:**
```bash
tail -n 50 /var/www/BACKEND/backend.log
```

### Database Operations

**Query users:**
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User');User.findAll({attributes:['id','name','email','role']}).then(users=>{console.log(JSON.stringify(users,null,2));process.exit(0);});"
```

**Create database table (if missing):**
```bash
cd /var/www/BACKEND
node -e "const Model = require('./Models/YourModel'); Model.sync().then(() => {console.log('Table created'); process.exit(0);});"
```

**Count records:**
```bash
cd /var/www/BACKEND
node -e "const Model=require('./Models/User');Model.count().then(count=>{console.log('Total users:',count);process.exit(0);});"
```

### Backup & Restore

**Create backup:**
```bash
cd /var/www
sudo tar -czf BACKEND_backup_$(date +%Y%m%d_%H%M%S).tar.gz BACKEND/
```

**List backups:**
```bash
ls -lh /var/www/BACKEND_backup_*.tar.gz
```

**Restore from backup:**
```bash
cd /var/www
sudo tar -xzf BACKEND_backup_YYYYMMDD_HHMMSS.tar.gz
```

### File Operations (Require sudo)

**Edit file:**
```bash
sudo nano /var/www/BACKEND/file.js
```

**Create file:**
```bash
sudo bash -c "cat > /var/www/BACKEND/file.js" << 'EOF'
content here
EOF
```

**View file:**
```bash
cat /var/www/BACKEND/file.js
```

**Check file permissions:**
```bash
ls -la /var/www/BACKEND/
```

---

## Environment Variables

### Development (.env.development)
```bash
NODE_ENV=development
PORT=5000
DB_HOST=mysql-38ec5c79-sears4059-8933.i.aivencloud.com
DB_USER=avnadmin
DB_PASS=AVNS_8H0i5_Dk-PU2fIRoX8E
DB_NAME=cascade
DB_DIALECT=mysql
JWT_SECRET=dev_secret_key
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
BASE_URL=https://app.outsolvi.com
FRONTEND_URL=https://app.outsolvi.com
```

### Production (.env.prodcution)
```bash
NODE_ENV=production
PORT=5000
DB_HOST=mysql-38ec5c79-sears4059-8933.i.aivencloud.com
DB_USER=avnadmin
DB_PASS=AVNS_8H0i5_Dk-PU2fIRoX8E
DB_NAME=cascade
DB_DIALECT=mysql
JWT_SECRET=dev_secret_key
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
BASE_URL=https://app.outsolvi.com
FRONTEND_URL=https://app.outsolvi.com
```

**Add environment variable:**
```bash
sudo bash -c "echo 'NEW_VAR=value' >> /var/www/BACKEND/.env.development"
```

---

## Database Schema

### Users Table
```sql
- id (PK)
- name
- email (UNIQUE)
- password_hash
- role (admin/manager/member)
- is_verified
- address_line, city, state, country, zip_code
- gender
- last_login
- created_at, updated_at
```

### Groups Table
```sql
- id (PK)
- name
- manager_name
- manager_email
- owner_id (FK → users)
- status (active/inactive)
- created_at, updated_at
```

### EmailTracker Table
```sql
- id (PK)
- userId (FK → users)
- trackingId (UUID, UNIQUE)
- emailSubject
- recipientEmail
- recipientName
- sentFrom
- sentDate
- created_at, updated_at
```

### EmailEvent Table
```sql
- id (PK)
- trackerId (FK → email_trackers)
- type (opened/clicked)
- ip
- userAgent
- location
- device
- linkUrl
- createdAt
```

---

## API Endpoints

### Authentication
```
POST   /api/auth/register              # Create account
POST   /api/auth/login                 # Login
GET    /api/auth/verify-email/:token   # Verify email
POST   /api/auth/resend-verification   # Resend verification
POST   /api/auth/forgot-password       # Request password reset
POST   /api/auth/reset-password        # Reset password
GET    /api/auth/profile               # Get user profile (Auth)
```

### Groups
```
POST   /api/groups                     # Create group (Auth)
GET    /api/groups                     # Get user's groups (Auth)
GET    /api/groups/list                # Get all groups (Admin)
DELETE /api/groups/:id                 # Delete group (Auth, Owner)
```

### Email Tracking
```
POST   /api/email-tracker              # Create tracker (Auth)
GET    /api/email-tracker              # List trackers (Auth)
GET    /api/email-tracker/:id          # Get tracker details (Auth)
GET    /api/email-tracker/pixel/:id    # Track open (No Auth)
GET    /api/email-tracker/link/:id     # Track click (No Auth)
GET    /api/email-tracker/stats        # Get statistics (Auth)
GET    /api/email-tracker/export       # Export data (Auth)
```

### Users
```
GET    /api/users                      # List all users (Admin)
GET    /api/users/:id                  # Get user (Auth)
PUT    /api/users/:id                  # Update user (Auth)
DELETE /api/users/:id                  # Delete user (Admin)
```

### Invites
```
POST   /api/invite                     # Send invitation (Auth)
GET    /api/invite/accept/:token       # Accept invite (No Auth)
GET    /api/invite/pending             # List pending (Auth)
```

---

## Testing API Endpoints

### Using cURL

**Register user:**
```bash
curl -X POST https://app.outsolvi.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST https://app.outsolvi.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Get profile (with JWT):**
```bash
curl -X GET https://app.outsolvi.com/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Create email tracker:**
```bash
curl -X POST https://app.outsolvi.com/api/email-tracker \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"emailSubject":"Test Email","recipientEmail":"recipient@example.com"}'
```

---

## Email Tracking Implementation

### Tracking Pixel HTML
```html
<img src="https://app.outsolvi.com/api/email-tracker/pixel/{TRACKING_ID}"
     width="1" height="1" style="display:none" alt="" />
```

### Tracked Link HTML
```html
<a href="https://app.outsolvi.com/api/email-tracker/link/{TRACKING_ID}?url=https://example.com">
  Click Here
</a>
```

---

## Git Operations

### View status
```bash
cd c:\Users\Yashal\Downloads\Outsolvi\GitHub Jan242026\backend-git
git status
```

### View recent commits
```bash
git log --oneline -10
```

### Create tag
```bash
git tag -a tagname -m "Description"
git push origin tagname
```

### View tags
```bash
git tag -l
```

### Pull latest changes
```bash
git pull origin main
```

### Push changes
```bash
git add .
git commit -m "Message"
git push origin main
```

---

## Troubleshooting

### Backend won't start

**Check logs:**
```bash
tail -n 100 /var/www/BACKEND/backend.log
```

**Common issues:**
- Port 5000 already in use → Kill existing process
- Environment variables not loaded → Check .env file exists
- Database connection failed → Check DB credentials, SSL cert
- Missing dependencies → Run `npm install`

### Database connection errors

**Check database config:**
```bash
cat /var/www/BACKEND/Config/db.js
```

**Verify environment variables:**
```bash
cat /var/www/BACKEND/.env.development | grep DB_
```

**Test connection:**
```bash
cd /var/www/BACKEND
node -e "const {connectDB}=require('./Config/db');connectDB().then(()=>process.exit(0));"
```

### Email not sending

**Check Resend config:**
```bash
cat /var/www/BACKEND/.env.development | grep RESEND
```

**Test email utility:**
```bash
cd /var/www/BACKEND
node -e "const sendEmail=require('./utils/sendEmail');sendEmail('test@example.com','Test','<p>Test</p>').then(()=>process.exit(0));"
```

### JWT token errors

**Check JWT secret:**
```bash
cat /var/www/BACKEND/.env.development | grep JWT_SECRET
```

**Generate test token:**
```bash
cd /var/www/BACKEND
node tests/generate-token.js
```

---

## Security Checklist

- [ ] Change JWT_SECRET in production
- [ ] Use strong passwords (8+ characters)
- [ ] Enable HTTPS only
- [ ] Keep .env files out of Git (.gitignore)
- [ ] Regular backups
- [ ] Update dependencies regularly
- [ ] Monitor logs for suspicious activity
- [ ] Implement rate limiting
- [ ] Use prepared statements (Sequelize handles this)
- [ ] Validate all user inputs

---

## Deployment Checklist

### Before Deploying

- [ ] Test locally
- [ ] Create backup of current production
- [ ] Update environment variables if needed
- [ ] Run database migrations if schema changed
- [ ] Test API endpoints
- [ ] Check all dependencies installed

### Deployment Steps

1. Backup current code:
   ```bash
   cd /var/www
   sudo tar -czf BACKEND_backup_$(date +%Y%m%d_%H%M%S).tar.gz BACKEND/
   ```

2. Stop backend:
   ```bash
   pkill -f "node server.js"
   ```

3. Pull latest code or upload files:
   ```bash
   cd /var/www/BACKEND
   sudo git pull origin main
   # OR upload files via scp/rsync
   ```

4. Install dependencies:
   ```bash
   sudo npm install
   ```

5. Run migrations (if needed):
   ```bash
   node scripts/migrate.js
   ```

6. Start backend:
   ```bash
   NODE_ENV=development nohup node server.js > backend.log 2>&1 &
   ```

7. Verify:
   ```bash
   ps aux | grep node
   tail -f backend.log
   curl http://localhost:5000/api/auth/profile
   ```

### After Deployment

- [ ] Test login
- [ ] Test email sending
- [ ] Test email tracking
- [ ] Check logs for errors
- [ ] Monitor for 5-10 minutes

---

## Monitoring

### Check server health
```bash
# CPU and memory usage
top

# Disk space
df -h

# Backend process
ps aux | grep node

# Network connections
netstat -tulpn | grep :5000
```

### Check database
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User');User.count().then(c=>console.log('Users:',c)).then(()=>process.exit(0));"
```

---

## Important Notes

1. **Filename Typo:** Environment file is `.env.prodcution` (missing 'i' in production)
2. **Database Config:** `db.js` has hardcoded credentials (line 87) - should use env vars
3. **CA Certificate:** Hardcoded Windows path in db.js - update for EC2
4. **Always use sudo:** File operations in /var/www require sudo
5. **NODE_ENV:** Currently using 'development' in production
6. **Restart required:** Changes to .env or code require backend restart

---

## Support Resources

### Documentation Files
- `OUTSOLVI_ARCHITECTURE_DOCUMENTATION.md` - Complete architecture guide
- `SYSTEM_DIAGRAMS.md` - Visual Mermaid diagrams
- `QUICK_REFERENCE_GUIDE.md` - This file

### External Resources
- Node.js Docs: https://nodejs.org/docs
- Express Docs: https://expressjs.com
- Sequelize Docs: https://sequelize.org/docs
- Resend Docs: https://resend.com/docs
- React Docs: https://react.dev

---

**Last Updated:** January 26, 2026
**Version:** 1.0
