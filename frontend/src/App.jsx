import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  FileUp,
  File,
  Loader2,
  CheckCircle2,
  Download,
  Eye,
  X,
  FileText,
  Image as ImageIcon,
  LayoutTemplate,
  FileSpreadsheet,
  MonitorPlay,
  Code
} from 'lucide-react';
import './index.css';

const CONVERSION_OPTIONS = [
  { id: 'pdf', label: 'to PDF', icon: FileText, desc: 'Document format' },
  { id: 'jpg', label: 'to JPG', icon: ImageIcon, desc: 'Image format' },
  { id: 'word', label: 'to WORD', icon: LayoutTemplate, desc: 'Microsoft Word' },
  { id: 'excel', label: 'to EXCEL', icon: FileSpreadsheet, desc: 'Microsoft Excel' },
  { id: 'powerpoint', label: 'to PPTX', icon: MonitorPlay, desc: 'PowerPoint' },
  { id: 'html', label: 'to HTML', icon: Code, desc: 'Web format' },
];

function App() {
  const [file, setFile] = useState(null);
  const [targetFormat, setTargetFormat] = useState('pdf');
  const [status, setStatus] = useState('idle'); // idle, processing, success
  const [downloadUrl, setDownloadUrl] = useState('');
  const [viewUrl, setViewUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles?.length > 0) {
      setFile(acceptedFiles[0]);
      setErrorMsg('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1
  });

  const handleConvert = async () => {
    if (!file) return;
    setStatus('processing');
    setErrorMsg('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('targetFormat', targetFormat);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Conversion failed');
      }

      const data = await response.json();
      setDownloadUrl(data.downloadUrl);
      setViewUrl(data.viewUrl);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
      setStatus('idle');
    }
  };

  const handleReset = () => {
    setFile(null);
    setStatus('idle');
    setDownloadUrl('');
    setViewUrl('');
    setErrorMsg('');
  };

  const handleDownload = () => {
    if (!downloadUrl) return;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `${file?.name.split('.')[0]}.${targetFormat}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleView = () => {
    if (viewUrl) {
      window.open(viewUrl, '_blank');
    }
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return <File size={28} />;
    const ext = fileName.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      return <ImageIcon size={28} />;
    }
    return <FileText size={28} />;
  };

  return (
    <>
      <nav className="navbar">
        <div className="logo-wrapper">
          <div className="logo-icon">
            <LayoutTemplate size={24} color="#fff" />
          </div>
          ConvertIQ
        </div>
        <div className="nav-links">
          <a href="#" className="active">Converter</a>
          <a href="#">Compress</a>
          <a href="#">Merge</a>
          <a href="#">Pricing</a>
        </div>
      </nav>

      <div className="app-container">
        
        {status === 'idle' && (
          <div className="hero-section">
            <h1 className="hero-title">
              Convert Your Files <span>Magically</span>
            </h1>
            <p className="hero-subtitle">
              Transform any document, image, or presentation into your desired format in seconds.
              No quality loss, absolutely free.
            </p>
          </div>
        )}

        <main className="main-content">
          
          {/* STATE 1: IDLE / UPLOAD */}
          {status === 'idle' && (
            <>
              {!file ? (
                <div
                  {...getRootProps()}
                  className={`dropzone-container ${isDragActive ? 'active' : ''}`}
                >
                  <input {...getInputProps()} />
                  <div className="dropzone-icon-wrapper">
                    <FileUp size={36} />
                  </div>
                  <h3 className="dropzone-title">
                    {isDragActive ? "Drop files now!" : "Select or drag files here"}
                  </h3>
                  <p className="dropzone-subtitle">Up to 50MB per file. High-quality conversion.</p>
                </div>
              ) : (
                <div className="file-active-card">
                  <div className="file-icon-large">
                    {getFileIcon(file.name)}
                  </div>
                  <div className="file-details">
                    <div className="file-name">{file.name}</div>
                    <div className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                  </div>
                  <button className="remove-btn" onClick={() => setFile(null)} title="Remove file">
                    <X size={20} />
                  </button>
                </div>
              )}

              {errorMsg && (
                <div style={{ color: '#ef4444', marginBottom: '1rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '12px' }}>
                  {errorMsg}
                </div>
              )}

              <div className="format-selection">
                <span className="section-label">Target Format</span>
                <div className="format-grid">
                  {CONVERSION_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <div
                        key={option.id}
                        className={`format-card ${targetFormat === option.id ? 'selected' : ''}`}
                        onClick={() => setTargetFormat(option.id)}
                      >
                        <Icon size={24} className="format-icon" />
                        <span className="format-label">{option.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                className="btn-primary"
                onClick={handleConvert}
                disabled={!file}
              >
                Convert to {targetFormat.toUpperCase()}
              </button>
            </>
          )}

          {/* STATE 2: PROCESSING */}
          {status === 'processing' && (
            <div className="status-container">
              <div className="loader-wrapper">
                <div className="loader-ring"></div>
                <Loader2 size={36} className="loader-icon" />
              </div>
              <h2 className="status-title">Processing your file</h2>
              <p className="status-subtitle">
                Our servers are doing the heavy lifting. This usually takes just a few seconds.
              </p>
            </div>
          )}

          {/* STATE 3: SUCCESS */}
          {status === 'success' && (
            <div className="status-container">
              <div className="success-icon-wrapper">
                <CheckCircle2 size={48} className="success-icon" />
              </div>
              <h2 className="status-title">Conversion Complete!</h2>
              <p className="status-subtitle">
                "{file?.name}" has been converted to {targetFormat.toUpperCase()} format successfully.
              </p>

              <div className="action-buttons">
                <button className="btn-secondary" onClick={handleReset}>
                  <FileUp size={20} /> Convert Another
                </button>
                {viewUrl && (
                  <button className="btn-secondary" onClick={handleView}>
                    <Eye size={20} /> Preview
                  </button>
                )}
                <button className="btn-success" onClick={handleDownload}>
                  <Download size={22} /> Download Result
                </button>
              </div>
            </div>
          )}

        </main>
      </div>
    </>
  );
}

export default App;
