# Troubleshooting Guide for Humans 🔧

**When things go wrong, start here.**

This guide is written in simple English to help anyone fix common problems without needing to be a developer.

---

## Table of Contents

1. [Website is Down](#website-is-down)
2. [Users Can't Login](#users-cant-login)
3. [Emails Not Sending](#emails-not-sending)
4. [Email Tracking Not Working](#email-tracking-not-working)
5. [Database Errors](#database-errors)
6. [Slow Performance](#slow-performance)
7. [How to Read Error Messages](#how-to-read-error-messages)
8. [Emergency Contacts](#emergency-contacts)

---

## Website is Down

**Symptoms:**
- Users see "Cannot connect" or "Server error"
- Website doesn't load at all
- API returns no response

### Step 1: Check if backend is running

```bash
# Connect to EC2 server
# Then type:
ps aux | grep node
```

**What you should see:**
```
root      1234  ... node server.js
```

If you see NOTHING or "grep node" only, the backend is NOT running.

### Step 2: Restart the backend

```bash
# Go to backend folder
cd /var/www/BACKEND

# Start the server
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Wait 5 seconds**, then check again:
```bash
ps aux | grep node
```

### Step 3: Check the logs

```bash
tail -f /var/www/BACKEND/backend.log
```

**What to look for:**
- ✅ Good: "Server running in development mode on port 5000"
- ✅ Good: "MySQL Connected: development Mode"
- ❌ Bad: "Error:", "Cannot connect", "ECONNREFUSED"

### Step 4: Test the website

Open browser and go to: `https://app.outsolvi.com`

If still not working, read the error in logs and jump to relevant section below.

---

## Users Can't Login

**Symptoms:**
- "Invalid credentials" error even with correct password
- "Email not verified" message
- Login button does nothing

### Check 1: Is the email verified?

```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.findOne({where:{email:'USER_EMAIL_HERE'}}).then(u=>console.log('Verified:',u.is_verified)).then(()=>process.exit(0));"
```

**Replace `USER_EMAIL_HERE` with the actual email.**

**Result:**
- If shows `Verified: false` → User needs to verify email
- If shows `Verified: true` → Password might be wrong

### Check 2: Manually verify a user

If email verification is stuck:

```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.update({is_verified:true},{where:{email:'USER_EMAIL_HERE'}}).then(()=>console.log('Done')).then(()=>process.exit(0));"
```

### Check 3: Check if user exists

```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.findAll({attributes:['id','name','email','is_verified']}).then(users=>console.log(JSON.stringify(users,null,2))).then(()=>process.exit(0));"
```

This shows ALL users in the system.

---

## Emails Not Sending

**Symptoms:**
- No verification emails arriving
- No password reset emails
- No invitation emails

### Check 1: Are Resend credentials correct?

```bash
cat /var/www/BACKEND/.env.development | grep RESEND
```

**Should show:**
```
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
```

If these are missing or wrong, add them:

```bash
sudo nano /var/www/BACKEND/.env.development
```

Add these lines:
```
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
```

Save with `Ctrl+X`, then `Y`, then `Enter`.

**IMPORTANT:** Restart backend after changing .env file!

```bash
pkill -f "node server.js"
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

### Check 2: Test email sending

```bash
cd /var/www/BACKEND
node -e "const sendEmail=require('./utils/sendEmail'); sendEmail('YOUR_EMAIL@example.com','Test Email','<h1>This is a test</h1>').then(r=>console.log('Success:',r)).catch(e=>console.log('Error:',e)).then(()=>process.exit(0));"
```

**Replace `YOUR_EMAIL@example.com` with your real email.**

Check your inbox. If email arrives = working. If not = check error message.

### Common Email Errors

**Error: "Missing API key"**
- **Problem:** RESEND_API_KEY not set
- **Fix:** Add it to .env.development (see Check 1)

**Error: "Invalid from address"**
- **Problem:** RESEND_FROM_EMAIL is wrong
- **Fix:** Must be `onboarding@outsolvi.com` exactly

**Error: "Rate limit exceeded"**
- **Problem:** Too many emails sent
- **Fix:** Wait 1 hour, or contact Resend support

---

## Email Tracking Not Working

**Symptoms:**
- Email opens not being recorded
- Link clicks not being tracked
- Statistics showing zero

### Check 1: Is tracking pixel correct?

The tracking pixel should look like this:

```html
<img src="https://app.outsolvi.com/api/email-tracker/pixel/SOME-UUID-HERE"
     width="1" height="1" style="display:none" />
```

**Common mistakes:**
- ❌ `http://` instead of `https://`
- ❌ `localhost:5000` instead of `app.outsolvi.com`
- ❌ Missing the UUID tracking ID
- ❌ Pixel not embedded in email HTML

### Check 2: Test tracking pixel manually

1. Create a tracker in the app
2. Copy the pixel URL
3. Open it in browser: `https://app.outsolvi.com/api/email-tracker/pixel/{UUID}`

**What should happen:**
- Browser shows a tiny invisible image
- No error message
- A new event appears in the database

### Check 3: Check if events are being recorded

```bash
cd /var/www/BACKEND
node -e "const EmailEvent=require('./Models/EmailEvent'); EmailEvent.findAll({limit:10,order:[['createdAt','DESC']]}).then(events=>console.log(JSON.stringify(events,null,2))).then(()=>process.exit(0));"
```

This shows the last 10 tracking events.

If empty = no events are being recorded.

### Check 4: Check backend logs

```bash
tail -n 100 /var/www/BACKEND/backend.log | grep -i "pixel\|tracker\|event"
```

Look for errors related to tracking.

---

## Database Errors

**Symptoms:**
- "Cannot connect to database"
- "Table doesn't exist"
- "Sequelize error"

### Check 1: Is database accessible?

```bash
cd /var/www/BACKEND
node -e "const {sequelize}=require('./Config/db'); sequelize.authenticate().then(()=>console.log('Database connected')).catch(e=>console.log('Error:',e.message)).then(()=>process.exit(0));"
```

**Good result:**
```
Database connected
```

**Bad result:**
```
Error: connect ETIMEDOUT
```

### Check 2: Are database credentials correct?

```bash
cat /var/www/BACKEND/.env.development | grep DB_
```

**Should show:**
```
DB_HOST=mysql-38ec5c79-sears4059-8933.i.aivencloud.com
DB_USER=avnadmin
DB_PASS=AVNS_8H0i5_Dk-PU2fIRoX8E
DB_NAME=cascade
DB_DIALECT=mysql
```

If different, update the .env file.

### Check 3: Table doesn't exist error

If you see "Table 'cascade.table_name' doesn't exist":

```bash
cd /var/www/BACKEND
node -e "const Model=require('./Models/TableName'); Model.sync().then(()=>console.log('Table created')).then(()=>process.exit(0));"
```

**Replace `TableName` with the actual model name** (User, Group, EmailTracker, etc.)

### Check 4: SSL Certificate issues

If error says "SSL":

```bash
ls -la /var/www/BACKEND/ca.pem
```

If file doesn't exist, you need to upload it to the server.

---

## Slow Performance

**Symptoms:**
- Website loads very slowly
- API takes 5+ seconds to respond
- Timeout errors

### Check 1: Database connection pool

The database might be overloaded.

**Restart backend:**
```bash
pkill -f "node server.js"
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

### Check 2: Server resources

```bash
# Check CPU and memory
top
```

Press `q` to quit.

**What to look for:**
- CPU over 90% = server struggling
- Memory over 90% = out of RAM

**Quick fix:**
Restart the server (from AWS Console).

### Check 3: Large database

```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.count().then(c=>console.log('Users:',c)); const EmailEvent=require('./Models/EmailEvent'); EmailEvent.count().then(c=>console.log('Events:',c)).then(()=>process.exit(0));"
```

If events > 100,000, database might be slow.

**Solution:** Archive old events (talk to developer).

---

## How to Read Error Messages

### Understanding Log Files

When you see an error in logs, look for these key parts:

```
Error: Cannot connect to database
    at Connection.js:123
    at sequelize.authenticate()
```

**Breaking it down:**
1. `Error:` = Something went wrong
2. `Cannot connect to database` = **What went wrong** (the important part)
3. `at Connection.js:123` = Where in the code (not important for you)
4. `at sequelize.authenticate()` = What was trying to happen

**Focus on the "What went wrong" part.**

### Common Error Messages Translated

| Error Message | What It Means | What To Do |
|--------------|---------------|------------|
| `ECONNREFUSED` | Backend can't connect to database | Check database credentials |
| `ETIMEDOUT` | Database is unreachable | Check internet/firewall |
| `EADDRINUSE` | Port 5000 already in use | Kill existing process |
| `Missing API key` | Environment variable not set | Add to .env file |
| `Invalid token` | JWT expired or wrong | User needs to login again |
| `Table doesn't exist` | Database table missing | Run model.sync() |
| `Cannot find module` | Missing npm package | Run npm install |
| `Syntax error` | Code has typo | Check recent code changes |
| `401 Unauthorized` | No login token | User needs to login |
| `403 Forbidden` | User lacks permission | Check user role |
| `404 Not Found` | API endpoint doesn't exist | Check URL spelling |
| `500 Server error` | Backend crashed | Check backend logs |

---

## Emergency Procedures

### Everything is broken - Full restart

```bash
# 1. Stop backend
pkill -f "node server.js"

# 2. Go to backend folder
cd /var/www/BACKEND

# 3. Check environment variables are correct
cat .env.development | grep -E "DB_|RESEND_|JWT_"

# 4. Start backend
NODE_ENV=development nohup node server.js > backend.log 2>&1 &

# 5. Watch logs
tail -f backend.log
```

**Wait for:**
```
✅ MySQL Connected: development Mode
🚀 Server running in development mode on port 5000
```

### Need to rollback to previous version

```bash
# 1. Go to backend folder
cd /var/www/BACKEND

# 2. Stop backend
pkill -f "node server.js"

# 3. Restore from backup
cd /var/www
sudo tar -xzf BACKEND_backup_YYYYMMDD_HHMMSS.tar.gz

# 4. Start backend
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Replace `YYYYMMDD_HHMMSS` with the actual backup date.**

### Create emergency backup NOW

```bash
cd /var/www
sudo tar -czf BACKEND_emergency_backup_$(date +%Y%m%d_%H%M%S).tar.gz BACKEND/
echo "Backup created at:"
ls -lh BACKEND_emergency_backup_*.tar.gz | tail -1
```

---

## Useful Commands Cheat Sheet

### Check if things are running
```bash
ps aux | grep node              # Is backend running?
tail -f backend.log             # Watch logs live
tail -n 50 backend.log          # See last 50 log lines
```

### Start/Stop backend
```bash
pkill -f "node server.js"       # Stop backend
cd /var/www/BACKEND && NODE_ENV=development nohup node server.js > backend.log 2>&1 &   # Start backend
```

### Database queries
```bash
# Count users
node -e "const User=require('./Models/User'); User.count().then(c=>console.log(c)).then(()=>process.exit(0));"

# List all users
node -e "const User=require('./Models/User'); User.findAll({attributes:['email','is_verified']}).then(u=>console.log(JSON.stringify(u,null,2))).then(()=>process.exit(0));"

# Find specific user
node -e "const User=require('./Models/User'); User.findOne({where:{email:'test@example.com'}}).then(u=>console.log(JSON.stringify(u,null,2))).then(()=>process.exit(0));"
```

### File operations
```bash
cat file.txt                    # View file
sudo nano file.txt              # Edit file
ls -la                          # List files with details
```

---

## When to Call for Help

**Call a developer if:**
- ❌ Backend won't start after multiple tries
- ❌ Database credentials are wrong and you don't have new ones
- ❌ Server is completely down (can't connect via SSH)
- ❌ Error message mentions "syntax error" or "module not found"
- ❌ Need to change code (not just .env files)
- ❌ Data corruption or data loss
- ❌ Security breach suspected

**You can handle yourself:**
- ✅ Backend crashed, just needs restart
- ✅ User can't login (verify email manually)
- ✅ Emails not sending (check .env credentials)
- ✅ Slow performance (restart backend)
- ✅ Need to create backup
- ✅ Need to check logs
- ✅ Need to verify if something is working

---

## Contact Information

**For emergencies:**
- GitHub Issues: https://github.com/outsolvidev-sys/backend/issues
- Create backup BEFORE making changes
- Check logs FIRST before asking for help

**Information to provide when asking for help:**
1. What were you trying to do?
2. What error message did you see?
3. Copy/paste last 50 lines of backend.log
4. When did the problem start?
5. What have you tried already?

---

## Daily Health Checks

Run these every day to catch problems early:

```bash
# 1. Is backend running?
ps aux | grep node

# 2. Any errors in last hour?
tail -n 100 /var/www/BACKEND/backend.log | grep -i error

# 3. How many users?
cd /var/www/BACKEND && node -e "const User=require('./Models/User'); User.count().then(c=>console.log('Total users:',c)).then(()=>process.exit(0));"

# 4. Is database connected?
cd /var/www/BACKEND && node -e "const {sequelize}=require('./Config/db'); sequelize.authenticate().then(()=>console.log('DB OK')).then(()=>process.exit(0));"

# 5. Test email sending
cd /var/www/BACKEND && node -e "const sendEmail=require('./utils/sendEmail'); sendEmail('YOUR_EMAIL','Daily Test','<p>System OK</p>').then(()=>console.log('Email OK')).then(()=>process.exit(0));"
```

**All should return "OK" or success.**

---

**Remember:**
1. **Always create a backup before making changes**
2. **Check logs when something doesn't work**
3. **Restart backend after changing .env files**
4. **Google the error message if you're stuck**
5. **It's okay to ask for help!**

---

**Last Updated:** January 26, 2026
**Difficulty Level:** 🟢 Beginner Friendly
