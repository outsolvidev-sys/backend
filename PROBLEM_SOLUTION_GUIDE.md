# Problem → Solution Guide 🎯

**Quick answers to common problems. No technical jargon.**

---

## 🔴 WEBSITE IS DOWN

### Problem: Users can't access the website at all

**Quick Fix:**
```bash
# Step 1: Connect to server
# Step 2: Type these commands:

cd /var/www/BACKEND
pkill -f "node server.js"
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Wait 10 seconds, then test website.**

**Still not working?**
```bash
# Check what's wrong:
tail -n 50 backend.log
```

Call for help and show the error message.

---

## 🟡 USERS CAN'T LOGIN

### Problem 1: "Email not verified" message

**Solution:**
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.update({is_verified:true},{where:{email:'PUT_EMAIL_HERE'}}).then(()=>console.log('Fixed!')).then(()=>process.exit(0));"
```

Replace `PUT_EMAIL_HERE` with user's email.

### Problem 2: "Invalid credentials" even with correct password

**Solution:** User needs to reset password
1. User clicks "Forgot Password" on login page
2. User enters email
3. User checks inbox for reset link
4. User sets new password

**If reset email doesn't arrive:** See "Emails Not Sending" section below.

---

## 📧 EMAILS NOT SENDING

### Problem: Verification/reset/invite emails not arriving

**Check 1: Are email credentials set?**
```bash
cat /var/www/BACKEND/.env.development | grep RESEND
```

**Should show:**
```
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
```

**If MISSING, add them:**
```bash
sudo nano /var/www/BACKEND/.env.development
```

Add these 2 lines at the bottom:
```
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
```

Save: Press `Ctrl+X`, then `Y`, then `Enter`

**MUST restart backend:**
```bash
pkill -f "node server.js"
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Test:**
```bash
cd /var/www/BACKEND
node -e "const sendEmail=require('./utils/sendEmail'); sendEmail('YOUR_EMAIL@gmail.com','Test','<h1>Test</h1>').then(()=>console.log('Success!')).then(()=>process.exit(0));"
```

Check your inbox. Email should arrive in 30 seconds.

---

## 📊 EMAIL TRACKING NOT WORKING

### Problem: Opens and clicks showing zero

**Check 1: Is tracking pixel in the email?**

The email MUST contain this code:
```html
<img src="https://app.outsolvi.com/api/email-tracker/pixel/TRACKING-ID-HERE"
     width="1" height="1" style="display:none" />
```

**Common mistakes:**
- Using `http://` instead of `https://`
- Using `localhost:5000` instead of `app.outsolvi.com`
- Forgetting to put the tracking ID
- Not embedding the pixel in HTML email

**Check 2: Test manually**
1. Create a tracker in the app
2. Copy the pixel URL
3. Paste in browser address bar
4. Should show blank page (that's correct!)
5. Check if event was recorded:

```bash
cd /var/www/BACKEND
node -e "const EmailEvent=require('./Models/EmailEvent'); EmailEvent.findAll({limit:5,order:[['createdAt','DESC']]}).then(e=>console.log(JSON.stringify(e,null,2))).then(()=>process.exit(0));"
```

Should show recent tracking events.

---

## 💾 DATABASE ERRORS

### Problem: "Cannot connect to database"

**Quick Fix:**
```bash
# Restart backend
pkill -f "node server.js"
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Still failing?**
```bash
# Test database connection
cd /var/www/BACKEND
node -e "const {sequelize}=require('./Config/db'); sequelize.authenticate().then(()=>console.log('DB OK')).catch(e=>console.log('ERROR:',e.message)).then(()=>process.exit(0));"
```

**If says "DB OK":** Problem fixed!

**If says "ERROR: ...":** Database credentials might be wrong. Call for help.

### Problem: "Table doesn't exist"

**Example error:** `Table 'cascade.password_reset_tokens' doesn't exist`

**Solution:**
```bash
cd /var/www/BACKEND
node -e "const PasswordResetToken=require('./Models/PasswordResetToken'); PasswordResetToken.sync().then(()=>console.log('Table created!')).then(()=>process.exit(0));"
```

**For other tables, change the model name:**
- `User` for users table
- `Group` for groups table
- `EmailTracker` for email_trackers table
- `EmailEvent` for email_events table
- etc.

---

## 🐌 WEBSITE VERY SLOW

### Problem: Pages take 10+ seconds to load

**Quick Fix #1: Restart backend**
```bash
pkill -f "node server.js"
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Quick Fix #2: Check server health**
```bash
top
```

Look at the top:
- CPU over 90% = Server overloaded
- Memory over 90% = Out of RAM

**Press `q` to exit.**

**If CPU/Memory is high:** Restart the EC2 server from AWS Console.

---

## 🔑 "UNAUTHORIZED" OR "FORBIDDEN" ERRORS

### Problem: User logged in but can't access features

**Error 401 - Unauthorized:**
- **Means:** User's login session expired
- **Solution:** User needs to logout and login again

**Error 403 - Forbidden:**
- **Means:** User doesn't have permission
- **Solution:** Check user's role

```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.findOne({where:{email:'USER_EMAIL'}}).then(u=>console.log('Role:',u.role)).then(()=>process.exit(0));"
```

Replace `USER_EMAIL` with actual email.

**Roles:**
- `admin` - Can do everything
- `manager` - Can manage teams
- `member` - Can only view own data

**To make someone admin:**
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.update({role:'admin'},{where:{email:'USER_EMAIL'}}).then(()=>console.log('Now admin!')).then(()=>process.exit(0));"
```

---

## 📝 HOW TO READ LOGS

**View logs:**
```bash
tail -f /var/www/BACKEND/backend.log
```

**Stop watching:** Press `Ctrl+C`

### What to look for:

**✅ GOOD - Server is healthy:**
```
✅ MySQL Connected: development Mode
🚀 Server running in development mode on port 5000
```

**❌ BAD - Something is wrong:**
```
Error: connect ETIMEDOUT
Error: Missing API key
Error: Cannot find module
SequelizeDatabaseError: Table doesn't exist
```

**What to do with errors:**
1. Copy the error message
2. Search for the error type in this guide
3. Follow the solution
4. If not found, Google the error message
5. Still stuck? Call for help with the error message

---

## 🆘 EMERGENCY: EVERYTHING IS BROKEN

**Follow these steps in order:**

### Step 1: Create backup
```bash
cd /var/www
sudo tar -czf BACKEND_EMERGENCY_$(date +%Y%m%d_%H%M%S).tar.gz BACKEND/
```

### Step 2: Stop everything
```bash
pkill -f "node server.js"
```

### Step 3: Check if files are okay
```bash
ls -la /var/www/BACKEND/
```

Should see:
- server.js
- .env.development
- Models/ folder
- Routes/ folder
- etc.

**If files are missing or corrupted:** Restore from backup (call for help).

### Step 4: Restart backend
```bash
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

### Step 5: Watch what happens
```bash
tail -f backend.log
```

**Wait for:**
```
✅ MySQL Connected
🚀 Server running
```

**If you see errors:** Copy them and call for help.

### Step 6: Test website
Open browser: `https://app.outsolvi.com`

**Working?** Crisis solved! 🎉

**Not working?** Call for help immediately with:
1. Screenshot of error in browser
2. Last 100 lines of logs:
```bash
tail -n 100 backend.log
```

---

## 📋 DAILY CHECKLIST

**Run this every morning (takes 2 minutes):**

```bash
# 1. Is backend running?
ps aux | grep node
# Should show: node server.js

# 2. Any errors?
tail -n 50 /var/www/BACKEND/backend.log | grep -i error
# Should show: nothing or very few errors

# 3. Test website
# Open https://app.outsolvi.com in browser
# Should load the login page

# 4. Test login
# Try logging in with a test account
# Should work
```

**If any step fails:** Follow the relevant section in this guide.

---

## 🔧 COMMON TASKS

### Make a user admin
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.update({role:'admin'},{where:{email:'email@example.com'}}).then(()=>console.log('Done!')).then(()=>process.exit(0));"
```

### Verify a user's email manually
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.update({is_verified:true},{where:{email:'email@example.com'}}).then(()=>console.log('Done!')).then(()=>process.exit(0));"
```

### Count total users
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.count().then(c=>console.log('Total users:',c)).then(()=>process.exit(0));"
```

### List all users
```bash
cd /var/www/BACKEND
node -e "const User=require('./Models/User'); User.findAll({attributes:['id','name','email','role','is_verified']}).then(u=>console.log(JSON.stringify(u,null,2))).then(()=>process.exit(0));"
```

### Create backup
```bash
cd /var/www
sudo tar -czf BACKEND_backup_$(date +%Y%m%d_%H%M%S).tar.gz BACKEND/
ls -lh BACKEND_backup_*.tar.gz | tail -1
```

### Test email sending
```bash
cd /var/www/BACKEND
node -e "const sendEmail=require('./utils/sendEmail'); sendEmail('YOUR_EMAIL','Test','<p>Test email</p>').then(()=>console.log('Sent!')).catch(e=>console.log('Error:',e.message)).then(()=>process.exit(0));"
```

---

## 📞 WHEN TO CALL FOR HELP

**You can fix yourself:** ✅
- Backend stopped running (just restart it)
- User can't login (verify email manually)
- Emails not sending (check credentials, restart backend)
- Website slow (restart backend)

**Need developer help:** ❌
- Error says "Syntax error" or "Cannot find module"
- Files are missing or corrupted
- Database credentials are wrong
- Server completely unreachable
- Code changes needed
- Security issue suspected
- Data lost or corrupted

**When asking for help, provide:**
1. What you were trying to do
2. Exact error message (copy/paste, not screenshot)
3. Last 100 lines of logs:
   ```bash
   tail -n 100 /var/www/BACKEND/backend.log
   ```
4. What you've already tried

---

## 💡 PRO TIPS

**Tip 1:** Always create a backup before making ANY changes
```bash
cd /var/www
sudo tar -czf BACKEND_backup_$(date +%Y%m%d_%H%M%S).tar.gz BACKEND/
```

**Tip 2:** Restart backend after changing .env file
```bash
pkill -f "node server.js"
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Tip 3:** Check logs FIRST when something doesn't work
```bash
tail -n 50 backend.log
```

**Tip 4:** Keep a log of what you did
- When you fix something, write it down
- Next time same problem happens, you know what to do

**Tip 5:** Google is your friend
- Copy error message
- Paste in Google
- Add "node.js" or "sequelize" to search
- Read StackOverflow answers

---

## ✅ QUICK COMMAND REFERENCE

| Task | Command |
|------|---------|
| **Check if backend running** | `ps aux \| grep node` |
| **Start backend** | `cd /var/www/BACKEND && NODE_ENV=development nohup node server.js > backend.log 2>&1 &` |
| **Stop backend** | `pkill -f "node server.js"` |
| **View logs (live)** | `tail -f backend.log` |
| **View last 50 log lines** | `tail -n 50 backend.log` |
| **Test database** | `node -e "const {sequelize}=require('./Config/db'); sequelize.authenticate().then(()=>console.log('OK')).then(()=>process.exit(0));"` |
| **Count users** | `node -e "const User=require('./Models/User'); User.count().then(c=>console.log(c)).then(()=>process.exit(0));"` |
| **Create backup** | `sudo tar -czf BACKEND_backup_$(date +%Y%m%d_%H%M%S).tar.gz BACKEND/` |
| **Test email** | `node -e "const sendEmail=require('./utils/sendEmail'); sendEmail('test@test.com','T','<p>T</p>').then(()=>console.log('OK')).then(()=>process.exit(0));"` |

---

**Remember:**
- 🔴 Red = Urgent problem
- 🟡 Yellow = User-facing issue
- 🟢 Green = Minor issue
- 💡 Light bulb = Helpful tip

**You got this!** 💪

---

**Last Updated:** January 26, 2026
**Maintained by:** Outsolvi Team
