import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import AdSenseAd from './components/AdSenseAd';
import './index.css';

const CONVERSION_OPTIONS = [
  { id: 'pdf', label: 'to PDF' },
  { id: 'pdf-a', label: 'to PDF/A' },
  { id: 'jpg', label: 'to JPG' },
  { id: 'word', label: 'to WORD' },
  { id: 'excel', label: 'to EXCEL' },
  { id: 'powerpoint', label: 'to PPTX' },
  { id: 'html', label: 'to HTML' },
];

function App() {
  const [file, setFile] = useState(null);
  const [targetFormat, setTargetFormat] = useState('pdf');
  const [status, setStatus] = useState('idle'); // idle, processing, success
  const [downloadUrl, setDownloadUrl] = useState('');
  const [viewUrl, setViewUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [progress, setProgress] = useState(0);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('color-theme') === 'dark' || (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('color-theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('color-theme', 'dark');
      setIsDark(true);
    }
  };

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
    setProgress(0);

    const progressInterval = setInterval(() => {
        setProgress(p => (p < 85 ? p + Math.floor(Math.random() * 10) + 5 : p));
    }, 500);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('targetFormat', targetFormat);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      console.log('API URL:', apiUrl);
      
      const response = await fetch(`${apiUrl}/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
        }
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        let errorMessage = 'Conversion failed';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = `Server error (${response.status}): ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      setDownloadUrl(data.downloadUrl);
      setViewUrl(data.viewUrl);
      
      setTimeout(() => setStatus('success'), 600);
      
    } catch (err) {
      clearInterval(progressInterval);
      console.error('Fetch error:', err);
      setErrorMsg(err.message || 'Failed to connect to server. Make sure the backend is running.');
      setStatus('idle');
    }
  };

  const handleReset = () => {
    setFile(null);
    setStatus('idle');
    setDownloadUrl('');
    setViewUrl('');
    setErrorMsg('');
    setProgress(0);
  };

  const handleDownload = () => {
    if (!downloadUrl) return;
    const formatExtMap = {
      'pdf': 'pdf', 'pdf-a': 'pdf', 'jpg': 'jpg', 'word': 'docx',
      'excel': 'xlsx', 'powerpoint': 'pptx', 'html': 'html'
    };
    const ext = formatExtMap[targetFormat] || targetFormat;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `${file?.name.split('.')[0]}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleView = () => {
    if (viewUrl) {
      window.open(viewUrl, '_blank');
    }
  };

  const circleRadius = 42;
  const circumference = circleRadius * 2 * Math.PI;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 transition-colors duration-300 min-h-screen flex flex-col font-sans">
      
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold">F</div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">FileConvert</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a className="text-sm font-medium hover:text-primary-600 transition-colors" href="#">Tools</a>
            <a className="text-sm font-medium hover:text-primary-600 transition-colors" href="#">Pricing</a>
            <a className="text-sm font-medium hover:text-primary-600 transition-colors" href="#">Support</a>
          </nav>
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-800">
              {isDark ? (
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"></path></svg>
              ) : (
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path></svg>
              )}
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <button className="px-4 py-2 text-sm font-medium hover:text-primary-600">Login</button>
              <button className="rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-all">Sign Up</button>
            </div>
          </div>
        </div>
      </header>

      {/* Ad Banner After Header */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 py-4">
        <div className="container mx-auto px-4">
          <AdSenseAd />
        </div>
      </div>

      <main className="flex-grow flex flex-col items-center w-full">
        
        {/* ================= STATE: IDLE / UPLOAD ================= */}
        {status === 'idle' && (
          <div className="w-full">
            <section className="relative overflow-hidden pt-16 pb-16 sm:pt-24 sm:pb-20">
              <div className="container mx-auto px-4 text-center">
                <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
                  Every tool you need to work with <span className="text-primary-600">Files</span> in one place
                </h1>
                <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
                  Simplify your document workflow with our fast, secure, and easy-to-use file conversion tools. No installation required.
                </p>

                <div className="mx-auto mt-12 max-w-3xl">
                  <div className="rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-800 sm:p-10 border border-slate-100 dark:border-slate-700">
                    
                    {!file ? (
                      <div 
                        {...getRootProps()} 
                        className={`dotted-dropzone flex flex-col items-center justify-center py-16 px-4 bg-slate-50 dark:bg-slate-900/50 transition-all hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer ${isDragActive ? 'drag-over border-primary-500' : ''}`}
                      >
                        <input {...getInputProps()} />
                        <svg className="h-16 w-16 text-primary-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"></path>
                        </svg>
                        <h3 className="mb-2 text-xl font-bold">Select files to convert</h3>
                        <p className="mb-6 text-sm text-slate-500">or drop files here</p>
                        <button type="button" className="rounded-xl bg-primary-600 px-8 py-4 font-bold text-white shadow-lg shadow-primary-500/30 transition-all hover:bg-primary-700 hover:scale-[1.02] active:scale-95">
                          Choose File
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center space-y-6">
                        
                        <div className="w-full text-left">
                          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider px-1 mb-2">Selected File</h2>
                          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:shadow-md">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-primary-100 text-primary-600 dark:bg-primary-900/50 rounded flex items-center justify-center font-bold text-xs uppercase">
                                {file.name.split('.').pop() || 'FILE'}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px] sm:max-w-xs">{file.name}</p>
                                <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                              </div>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); setFile(null); }} aria-label="Remove file" className="text-slate-400 hover:text-red-500 p-2 transition-colors">
                              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                              </svg>
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 w-full">
                          <div className="relative flex-1">
                            <select 
                              value={targetFormat}
                              onChange={(e) => setTargetFormat(e.target.value)}
                              className="w-full h-full rounded-xl border border-slate-200 bg-white py-4 px-4 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800 focus:ring-primary-500 focus:border-primary-500 text-slate-700 dark:text-slate-200"
                            >
                              <option disabled>Convert To...</option>
                              {CONVERSION_OPTIONS.map(opt => (
                                <option key={opt.id} value={opt.id}>{opt.label}</option>
                              ))}
                            </select>
                          </div>
                          <button 
                            onClick={handleConvert}
                            className="flex-1 rounded-xl bg-primary-600 px-8 py-4 font-bold text-white shadow-lg shadow-primary-500/30 transition-all hover:bg-primary-700 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                          >
                            Convert Now
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path clipRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" fillRule="evenodd"></path></svg> Secure SSL Encryption</span>
                      <span className="flex items-center gap-1"><svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" fillRule="evenodd"></path></svg> Max file size 50MB</span>
                    </div>

                    {errorMsg && (
                      <div className="mt-4 p-4 text-red-700 bg-red-100 border border-red-200 rounded-xl text-sm font-medium">
                        {errorMsg}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
            
            <section className="py-16 bg-slate-100 dark:bg-slate-800/50 hidden md:block">
              <div className="container mx-auto px-4 text-center">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Supported Tools</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 max-w-6xl mx-auto">
                  
                  {/* Tool Cards */}
                  <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800 text-left cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900/30">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2"></path></svg>
                    </div>
                    <h3 className="text-lg font-bold">JPG to PDF</h3>
                    <p className="mt-2 text-sm text-slate-500">Convert images to high-quality PDF documents.</p>
                  </div>
                  <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800 text-left cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2"></path></svg>
                    </div>
                    <h3 className="text-lg font-bold">Word to PDF</h3>
                    <p className="mt-2 text-sm text-slate-500">Keep your format when converting DOCX.</p>
                  </div>
                  <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800 text-left cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-900/30">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2"></path></svg>
                    </div>
                    <h3 className="text-lg font-bold">Excel to PDF</h3>
                    <p className="mt-2 text-sm text-slate-500">Make spreadsheets easy to read via PDF.</p>
                  </div>
                  <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800 text-left cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900/30">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" strokeWidth="2"></path></svg>
                    </div>
                    <h3 className="text-lg font-bold">PDF to JPG</h3>
                    <p className="mt-2 text-sm text-slate-500">Extract images from your PDF easily.</p>
                  </div>
                  
                </div>
              </div>
            </section>

            {/* Ad Space - After Tools Section */}
            <section className="py-12 bg-white dark:bg-slate-800">
              <div className="container mx-auto px-4">
                <AdSenseAd className="my-6" />
              </div>
            </section>
          </div>
        )}

        {/* ================= STATE: PROCESSING ================= */}
        {status === 'processing' && (
          <div className="animated-bg absolute inset-0 z-40 flex items-center justify-center p-4">
            <main className="w-full max-w-lg z-50 relative">
              <section className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-slate-100 p-8 md:p-12 text-center">
                
                <div className="relative flex justify-center items-center mb-8">
                  <svg className="w-48 h-48 md:w-56 md:h-56" viewBox="0 0 100 100">
                    <circle className="text-slate-200" cx="50" cy="50" fill="transparent" r="42" stroke="currentColor" strokeWidth="8"></circle>
                    <circle 
                      className="text-brand-DEFAULT" 
                      id="progress-ring-circle" 
                      cx="50" cy="50" 
                      fill="transparent" 
                      r="42" 
                      stroke="currentColor" 
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                    ></circle>
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <div className="animate-spin-slow mb-2">
                      <svg className="w-10 h-10 text-brand-DEFAULT" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path>
                      </svg>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{progress}%</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Converting File...
                  </h1>
                  <p className="text-slate-500 font-medium">Please Wait</p>
                  
                  <div className="w-12 h-1 bg-slate-200 mx-auto rounded-full my-6"></div>
                  
                  <div className="flex items-center justify-center space-x-2 text-slate-400 text-sm">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                    <span>Your file is being securely processed in the cloud.</span>
                  </div>
                </div>

                <div className="mt-10 pt-6 border-t border-slate-100 text-center">
                  <button onClick={handleReset} className="text-slate-400 hover:text-red-500 text-sm font-semibold transition-colors duration-200">
                    Cancel Conversion
                  </button>
                </div>
              </section>
            </main>
          </div>
        )}

        {/* ================= STATE: SUCCESS ================= */}
        {status === 'success' && (
          <div className="animate-fade-in w-full flex-grow flex flex-col items-center pt-12 pb-16 px-4 bg-slate-50 dark:bg-slate-900 z-10 relative">
            <div className="max-w-3xl w-full">
              
              <section className="mb-8">
                <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl flex items-center gap-3 shadow-sm dark:bg-green-900/30 dark:border-green-800 dark:text-green-300">
                  <span className="text-xl">✅</span>
                  <p className="font-semibold text-lg">File Converted Successfully!</p>
                </div>
              </section>

              <section className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden mb-8 dark:bg-slate-800 dark:border-slate-700">
                <div className="p-8 flex flex-col md:flex-row items-center gap-8">
                  
                  <div className="w-48 h-64 bg-slate-50 rounded-lg border border-slate-200 flex flex-col items-center justify-center relative shadow-inner overflow-hidden dark:bg-slate-900 dark:border-slate-700">
                    <div className="h-full w-full flex items-center justify-center">
                      <svg className="h-20 w-20 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"></path>
                      </svg>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-primary-500 text-white text-xs font-bold text-center py-2 uppercase tracking-widest">{targetFormat}</div>
                  </div>

                  <div className="flex-grow text-center md:text-left">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 truncate max-w-sm" title={file?.name}>Converted_{file?.name}</h1>
                    <p className="text-slate-500 mb-6 flex items-center justify-center md:justify-start gap-2">
                      <span className="uppercase text-sm font-semibold tracking-wider text-primary-500 bg-primary-50 dark:bg-primary-900/40 px-3 py-1 rounded-full">{targetFormat}</span>
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
                      <span className="text-sm">Ready for download</span>
                    </p>
                    
                    <div className="flex flex-col gap-3">
                      <button onClick={handleDownload} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-200 dark:shadow-blue-900/20 flex items-center justify-center gap-2 text-lg">
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                        Download File
                      </button>
                      <button onClick={handleReset} className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white text-slate-700 font-semibold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                        Convert Another
                      </button>
                      {viewUrl && (
                        <button onClick={handleView} className="bg-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-500 dark:text-slate-300 font-semibold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700">
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          Preview Browser
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer of the card */}
                <div className="bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 p-6 flex flex-wrap gap-4 justify-center md:justify-start">
                  <button onClick={() => {
                        navigator.clipboard.writeText(downloadUrl);
                        alert("Link copied to clipboard!");
                      }} 
                      className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary-600 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                    Copy Download Link
                  </button>
                </div>
              </section>

              {/* Ad Space - Success Section */}
              <section className="mt-12 bg-slate-50 dark:bg-slate-800 rounded-2xl p-8">
                <AdSenseAd className="my-4" />
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Footer Main */}
      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 py-12 mt-auto relative z-10">
        
        {/* Ad Banner - Footer Top */}
        <div className="border-b border-slate-100 dark:border-slate-700 mb-8 pb-8">
          <div className="container mx-auto px-4">
            <AdSenseAd 
              slot="2642450797"
              format="auto"
              fullWidthResponsive={true}
              className="my-4"
            />
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="h-6 w-6 rounded-md bg-primary-600 flex items-center justify-center text-white text-xs font-bold">F</div>
              <span className="text-sm font-bold text-slate-900 dark:text-white">FileConvert Inc.</span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">© 2026 FileConvert Inc. All rights reserved.</p>
            <div className="flex gap-6 text-sm">
              <span className="text-slate-400 hover:text-primary-600 cursor-pointer">Privacy Policy</span>
              <span className="text-slate-400 hover:text-primary-600 cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
      
    </div>
  );
}

export default App;
