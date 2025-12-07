# KPCL Document Management System - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Start the System

The backend is already running! Verify it's healthy:
```bash
curl http://localhost:8001/api/health
```

### Step 2: Create Your First User

Run the initialization and test:
```bash
cd /app/backend
python test_api.py
```

This creates a test user:
- **Email**: test@kpcl.com
- **Password**: password123
- **Access**: RTPS and YTPS power stations

### Step 3: Access the Application

Open the KPCL Repository app (in `/app/kpcl-repository/`) and:
1. Login with the test credentials above
2. Select a power station (RTPS or YTPS)
3. Start uploading and viewing documents!

---

## 📋 Common Tasks

### Register a New User

1. Open the app and click **Register**
2. Fill in the form:
   - Full Name
   - Email
   - Password
   - Select Power Stations (check the ones they should access)
3. Click **Register**

**Important**: Only select power stations the user should have access to!

### Upload a Document

1. Login and select your power station
2. Navigate to the folder where you want to upload
3. Click the **Upload** button (top right)
4. Drag & drop your file or click **Browse Files**
5. Click **Upload**

**Supported Files**: PDF, Excel (XLSX, XLS) up to 50MB

### View a Document

- **PDF Files**: Click to preview in browser
- **Excel Files**: Click to download

### Navigate Folders

- Click on any folder to open it
- Use the breadcrumb navigation at the top to go back
- Click "Home" icon to return to root

---

## 👥 Test Users

You can create multiple test users for testing:

```bash
cd /app/backend
python -c "
import requests

# User 1: RTPS Engineer
requests.post('http://localhost:8001/api/auth/register', json={
    'email': 'rtps.engineer@kpcl.com',
    'name': 'RTPS Engineer',
    'password': 'password123',
    'assigned_power_stations': ['rtps']
})

# User 2: Multi-Station Manager
requests.post('http://localhost:8001/api/auth/register', json={
    'email': 'manager@kpcl.com',
    'name': 'Station Manager',
    'password': 'password123',
    'assigned_power_stations': ['rtps', 'ytps', 'btps']
})
"
```

---

## 🔍 Troubleshooting

### Backend Not Running?
```bash
sudo supervisorctl status backend
sudo supervisorctl restart backend
```

### Check Logs
```bash
tail -n 100 /var/log/supervisor/backend.*.log
```

### Database Issues?
```bash
cd /app/backend
python init_db.py
```

### Upload Not Working?
- Check file size (max 50MB)
- Check file type (PDF or Excel only)
- Verify you're logged in
- Check backend logs for errors

---

## 📊 System Status

Check all endpoints:
```bash
# Health check
curl http://localhost:8001/api/health

# List power stations (requires login token)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8001/api/power-stations
```

---

## 🎯 Quick Reference

### Default Power Stations
1. **RTPS** - Raichur Thermal Power Station
2. **YTPS** - Yermarus Thermal Power Station  
3. **BTPS** - Bellary Thermal Power Station
4. **BWTE** - Bidadi Waste To Energy
5. **YCCP** - Yelahanka Combined Cycle Plant

### File Limits
- **Max Size**: 50MB per file
- **Types**: PDF, XLSX, XLS only

### View Modes
- **Grid View**: Card-based layout (default)
- **List View**: Table layout with more details

---

## 💡 Tips

1. **Use Search**: Type in the search box to filter documents
2. **Grid vs List**: Switch views using the icons in top right
3. **Breadcrumbs**: Click any folder in breadcrumb to jump back
4. **PDF Preview**: Click PDF files to view without downloading
5. **Excel Download**: Excel files download automatically when clicked

---

## 🆘 Need Help?

1. Check `/app/KPCL_DOCUMENTATION.md` for detailed documentation
2. View backend logs: `tail -f /var/log/supervisor/backend.*.log`
3. Test API: `cd /app/backend && python test_api.py`

---

## ✅ System Ready Checklist

- [ ] Backend is running (`curl http://localhost:8001/api/health`)
- [ ] Database is initialized (5 power stations, sample folders)
- [ ] Test user created (test@kpcl.com)
- [ ] Can login to the app
- [ ] Can select a power station
- [ ] Can see folders
- [ ] Can upload a test PDF
- [ ] Can view the uploaded PDF
- [ ] Can upload a test Excel file
- [ ] Can download the Excel file

**All checked?** Your system is ready! 🎉
