# 📄 ConvertIQ - File Conversion Platform

A powerful web application for converting files between multiple formats including PDF, JPG, WORD, EXCEL, POWERPOINT, and HTML.

![GitHub](https://img.shields.io/badge/github-dilshankavishkasampath00/ConvertIQ-blue?logo=github)
![React](https://img.shields.io/badge/frontend-React%20%2B%20Vite-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/backend-Node.js%20%2B%20Express-339933?logo=node.js)

---

## 🌟 Features

- ✅ **Multiple Format Support**: Convert to PDF, JPG, WORD, EXCEL, POWERPOINT, HTML, PDF/A
- 🎨 **Drag & Drop Upload**: Easy file upload interface
- ⚡ **Fast Processing**: Quick file conversion
- 📥 **Direct Download**: Download converted files instantly
- 👁️ **Preview**: View converted files in browser
- 🔒 **Secure**: Handles files safely

---

## 🚀 Quick Links

- **🌐 Live Demo**: Deploy to Vercel + Render (See below)
- **📖 Quick Start Guide**: [QUICK_START.md](./QUICK_START.md)
- **📚 Full Deployment Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **📱 GitHub Repository**: [dilshankavishkasampath00/ConvertIQ](https://github.com/dilshankavishkasampath00/ConvertIQ)

---

## 🏗️ Project Structure

```
ConvertIQ/
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── App.jsx          # Main app component
│   │   ├── App.css
│   │   └── index.html
│   └── package.json
├── backend/                  # Express.js server
│   ├── server.js            # Main server file
│   └── package.json
├── QUICK_START.md           # Quick deployment guide (START HERE!)
├── DEPLOYMENT.md            # Detailed deployment instructions
└── vercel.json              # Vercel configuration
```

---

## 🛠️ Tech Stack

### Frontend
- **React 19.2.4** - UI framework
- **Vite** - Build tool (lightning-fast)
- **React Dropzone** - Drag & drop file upload
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **Multer** - File upload handling
- **pdf-lib** - PDF manipulation
- **Puppeteer** - Browser automation
- **Jimp** - Image processing
- **Mammoth** - Word document conversion
- **XLSX** - Excel handling
- **PptxGenJS** - PowerPoint generation

---

## 📥 Local Setup

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Access at: `http://localhost:5173`

### Backend Setup
```bash
cd backend
npm install
npm start
```
Server running at: `http://localhost:5000`

---

## 🚀 Deployment

### ⚡ Quick Deploy (2 mins)
Follow the [QUICK_START.md](./QUICK_START.md) guide for:
1. **Frontend** → Deploy to Vercel
2. **Backend** → Deploy to Render
3. **Connect** → Set backend URL in environment variables

### 📚 Detailed Deploy
See [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- Multiple hosting options
- Step-by-step instructions
- Troubleshooting guide
- Environment setup

---

## 📝 API Endpoints

### Upload & Convert
```
POST /upload
Content-Type: multipart/form-data

Parameters:
- file: File to convert
- targetFormat: pdf|jpg|word|excel|powerpoint|html|pdf-a

Response:
{
  "downloadUrl": "URL to download converted file",
  "viewUrl": "URL to view converted file",
  "message": "Success message"
}
```

---

## 🐛 Troubleshooting

### Frontend
- CORS errors? Check backend CORS configuration
- API not connecting? Verify `VITE_API_URL` environment variable
- Build issues? Run `npm install` in frontend directory

### Backend
- Port already in use? Change port in `server.js`
- File processing slow? Check system resources
- Upload failing? Check upload folder permissions

See [DEPLOYMENT.md](./DEPLOYMENT.md#troubleshooting) for more help.

---

## 📄 License

ISC License - See project for details

---

## 👤 Author

**Dilshan Kavishka Sampath**
- GitHub: [@dilshankavishkasampath00](https://github.com/dilshankavishkasampath00)
- Repository: [ConvertIQ](https://github.com/dilshankavishkasampath00/ConvertIQ)

---

## 🤝 Support

Found an issue? Have a suggestion?
- Create an issue on [GitHub Issues](https://github.com/dilshankavishkasampath00/ConvertIQ/issues)
- Check [Troubleshooting Guide](./DEPLOYMENT.md#troubleshooting)

---

## 🎉 Ready to Deploy?

**Start here**: [QUICK_START.md](./QUICK_START.md) ⭐
