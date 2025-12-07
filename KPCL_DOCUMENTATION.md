# KPCL Document Management System

## Overview
A comprehensive document management system for Karnataka Power Corporation Limited (KPCL) power stations. The system provides secure, role-based access to power station documents with upload, view, and download capabilities.

## Features

### ✅ Authentication & Authorization
- **User Registration & Login**: JWT-based authentication
- **Role-Based Access**: Users are assigned specific power stations
- **Secure Token Management**: 7-day token expiry with automatic refresh

### ✅ Document Management
- **Upload Documents**: PDF and Excel files (up to 50MB)
- **View Documents**: 
  - PDFs open in browser preview
  - Excel files download directly
- **Folder Organization**: Hierarchical folder structure for each power station
- **Search & Filter**: Search documents by name
- **Multiple View Modes**: Grid and list views for browsing

### ✅ Power Stations
System includes 5 power stations:
1. **RTPS** - Raichur Thermal Power Station (7x210 MW & 1x250 MW)
2. **YTPS** - Yermarus Thermal Power Station (2x800 MW)
3. **BTPS** - Bellary Thermal Power Station (2x500 MW & 1x700 MW)
4. **BWTE** - Bidadi Waste To Energy (11.5 MW)
5. **YCCP** - Yelahanka Combined Cycle Plant (370.05 MW)

## Technical Architecture

### Backend (FastAPI)
- **Location**: `/app/backend/server.py`
- **Database**: MongoDB
- **File Storage**: Local filesystem (`/app/backend/uploads/`)
- **Port**: 8001

### Frontend (React + TypeScript + Vite)
- **Location**: `/app/kpcl-repository/`
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI**: Tailwind CSS with Lucide icons

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

#### Power Stations
- `GET /api/power-stations` - Get accessible power stations

#### File System
- `GET /api/filesystem` - Get folders and documents
  - Query params: `parent_id`, `power_station_id`
- `POST /api/folders` - Create new folder
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/{id}/view` - View document (PDF preview)
- `GET /api/documents/{id}/download` - Download document
- `DELETE /api/documents/{id}` - Delete document

## Getting Started

### Backend Setup

1. **Initialize Database**:
```bash
cd /app/backend
python init_db.py
```

2. **Start Backend**:
```bash
sudo supervisorctl restart backend
```

3. **Verify Backend**:
```bash
curl http://localhost:8001/api/health
# Should return: {"status":"healthy"}
```

### Frontend Access

The KPCL repository app runs separately from the main frontend at:
- Development: Via Vite dev server
- Production: Built and served as static files

### Creating Test Users

Use the test script to create users:
```bash
cd /app/backend
python test_api.py
```

Or use the registration form in the frontend.

## User Guide

### For End Users

1. **Registration**:
   - Open the KPCL Repository app
   - Click "Register"
   - Fill in name, email, password
   - Select assigned power stations
   - Click "Register"

2. **Login**:
   - Enter email and password
   - Click "Login"

3. **Access Power Station**:
   - Select your assigned power station from the list
   - Navigate through folders

4. **Upload Documents**:
   - Click "Upload" button in the top navigation
   - Drag & drop or browse for PDF/Excel file
   - Confirm upload

5. **View Documents**:
   - Click on PDF files to preview in browser
   - Click on Excel files to download

### For Administrators

#### Adding Power Stations
Edit `/app/backend/init_db.py` and run the script.

#### Managing User Access
Users' assigned power stations are set during registration. To modify:
- Update user record in MongoDB `users` collection
- Modify `assigned_power_stations` array

## File Structure

```
/app/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── init_db.py             # Database initialization
│   ├── test_api.py            # API test script
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Environment variables
│   └── uploads/               # Uploaded documents storage
│
├── kpcl-repository/
│   ├── App.tsx                # Main React app
│   ├── api.ts                 # API service layer
│   ├── components/
│   │   ├── AuthPage.tsx       # Login/Register page
│   │   ├── PowerStationSelector.tsx
│   │   ├── DashboardNew.tsx   # Main document browser
│   │   ├── UploadModal.tsx    # Document upload modal
│   │   └── PDFViewer.tsx      # PDF preview modal
│   └── package.json
│
└── KPCL_DOCUMENTATION.md      # This file
```

## Security Features

1. **Authentication**:
   - JWT tokens with 7-day expiry
   - Secure password hashing (bcrypt)
   - Token stored in localStorage

2. **Authorization**:
   - Users can only access assigned power stations
   - All API endpoints check user permissions
   - File access restricted by power station assignment

3. **File Upload**:
   - File type validation (PDF, Excel only)
   - File size limit (50MB)
   - Secure filename handling

## Database Schema

### Collections

#### users
```javascript
{
  id: string,
  email: string,
  name: string,
  password_hash: string,
  assigned_power_stations: string[],
  created_at: datetime
}
```

#### power_stations
```javascript
{
  id: string,
  name: string,
  abbreviation: string,
  capacity: string,
  description: string
}
```

#### folders
```javascript
{
  id: string,
  name: string,
  parent_id: string | null,
  power_station_id: string,
  type: "folder",
  created_at: datetime,
  created_by: string
}
```

#### documents
```javascript
{
  id: string,
  name: string,
  file_path: string,
  file_type: "pdf" | "xlsx",
  size: number,
  folder_id: string | null,
  power_station_id: string,
  uploaded_by: string,
  upload_date: datetime
}
```

## Environment Variables

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
JWT_SECRET_KEY=kpcl-secret-key-change-in-production-2024
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=https://power-file-hub.preview.emergentagent.com
```

## Testing

### API Testing
```bash
cd /app/backend
python test_api.py
```

### Manual Testing
1. Register a user with access to multiple power stations
2. Login and verify power station list
3. Upload a PDF and Excel file
4. Verify PDF preview works
5. Verify Excel download works
6. Test folder navigation
7. Test search functionality

## Deployment Notes

1. **Production Security**:
   - Change `JWT_SECRET_KEY` to a strong random string
   - Update `CORS_ORIGINS` to specific domains
   - Enable HTTPS
   - Set appropriate file permissions

2. **File Storage**:
   - Current: Local filesystem
   - Production: Consider AWS S3 or similar cloud storage

3. **Database**:
   - Current: Local MongoDB
   - Production: MongoDB Atlas or managed MongoDB service

## Support & Maintenance

- **Logs**: Check supervisor logs at `/var/log/supervisor/backend.*.log`
- **Database**: Access MongoDB at `mongodb://localhost:27017`
- **File Storage**: Check `/app/backend/uploads/` for uploaded files

## Future Enhancements

- [ ] Document versioning
- [ ] Audit trail for uploads/downloads
- [ ] Advanced search with metadata
- [ ] Bulk upload capability
- [ ] Document sharing between power stations
- [ ] Mobile app support
- [ ] Email notifications
- [ ] Document expiry and archival
