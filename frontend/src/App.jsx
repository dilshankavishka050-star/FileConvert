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
    if (localStorage.getItem('color-theme') === 'dark') {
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
    <div className="bg-surface text-on-surface selection:bg-primary-container selection:text-on-primary-container min-h-screen flex flex-col font-body antialiased relative">
      <nav className="sticky top-0 z-50 bg-surface border-b border-surface-container-high px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <span className="font-headline font-extrabold text-xl tracking-tight text-primary">FileConvert Pro</span>
          <div className="hidden lg:flex items-center gap-6">
            <a className="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium" href="#">Tools</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium" href="#">Pricing</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium" href="#">Enterprise</a>
            <a className="text-on-surface-variant hover:text-primary transition-colors text-sm font-medium" href="#">Support</a>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative hidden lg:block">
            <input className="bg-surface-container-low border-none rounded-xl py-2 px-4 text-sm w-64 focus:ring-1 focus:ring-primary text-on-surface" placeholder="Search tools..." type="text"/>
            <span className="material-symbols-outlined absolute right-3 top-2 text-on-surface-variant text-sm">search</span>
          </div>
          <div className="flex items-center gap-4 text-on-surface-variant">
            <span className="material-symbols-outlined cursor-pointer hover:text-primary" onClick={toggleTheme}>settings</span>
            <span className="material-symbols-outlined cursor-pointer hover:text-primary">help_outline</span>
          </div>
        </div>
      </nav>

      <div className="bg-surface border-b border-surface-container-high py-4">
        <div className="container mx-auto px-4">
          <AdSenseAd />
        </div>
      </div>

      <main className="flex-grow flex flex-col relative w-full items-center">
        {status === 'idle' && !file && (
          <div className="w-full relative">
            <div className="absolute top-0 right-0 w-full h-[600px] hero-gradient pointer-events-none -z-10 opacity-40"></div>
            <section className="px-6 md:px-12 pt-12 md:pt-20 pb-12 grid lg:grid-cols-2 gap-20 items-center max-w-7xl mx-auto">
              <div>
                <span className="font-label text-xs tracking-widest text-primary mb-6 block uppercase font-bold">The Kinetic Vault</span>
                <h1 className="font-headline text-4xl md:text-6xl font-extrabold leading-[1.1] mb-8 tracking-tighter">
                  Convert with <span className="text-primary">Precision</span> &amp; Speed.
                </h1>
                <p className="text-on-surface-variant text-lg leading-relaxed max-w-xl mb-12">
                  A high-performance engine for your professional workflows. Secure, weightless, and built for complex file architectures.
                </p>
                
                <div className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between gap-4 max-w-lg">
                  <div className="flex items-center gap-4 px-2">
                    <span className="material-symbols-outlined text-secondary-fixed-dim">picture_as_pdf</span>
                    <span className="material-symbols-outlined text-secondary-fixed-dim">image</span>
                    <span className="material-symbols-outlined text-secondary-fixed-dim">video_library</span>
                    <span className="material-symbols-outlined text-secondary-fixed-dim">description</span>
                    <span className="material-symbols-outlined text-secondary-fixed-dim">folder_zip</span>
                  </div>
                  <button className="flex items-center gap-2 bg-surface-container-high px-4 py-2 rounded-lg text-primary font-semibold hover:bg-surface-container-highest transition-colors cursor-default">
                    <span className="material-symbols-outlined text-sm">bolt</span>
                    Quick Convert
                  </button>
                </div>
              </div>
              
              <div className="glass-panel p-8 rounded-[2rem] shadow-2xl relative overflow-hidden h-full flex flex-col">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
                <div className="mb-8">
                  <h3 className="font-headline text-xl mb-2">Upload Engine</h3>
                  <p className="text-on-surface-variant text-sm font-label">SUPPORTING OVER 300+ FORMATS</p>
                </div>
                
                <div {...getRootProps()} className="flex-grow bg-surface-container-lowest border-2 border-dashed border-outline-variant/30 rounded-2xl p-12 flex flex-col items-center justify-center text-center group hover:border-primary/50 transition-all cursor-pointer">
                  <input {...getInputProps()} />
                  <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-4xl text-primary" style={{fontVariationSettings: "'FILL' 1"}}>cloud_upload</span>
                  </div>
                  <p className="text-lg font-medium mb-1">Drag and drop files here</p>
                  <p className="text-on-surface-variant text-sm mb-8">Up to 2GB per file. Private &amp; Encrypted.</p>
                  <button className="px-8 py-3 bg-surface-container-high hover:bg-surface-bright text-on-surface font-semibold rounded-xl border border-outline-variant/20 transition-all">
                    Choose File
                  </button>
                </div>
                
                {errorMsg && (
                  <div className="mt-4 p-4 text-error bg-error-container/20 border border-error-container/50 rounded-xl text-sm font-medium">
                    {errorMsg}
                  </div>
                )}
              </div>
            </section>
            
            <div className="px-12 my-12 max-w-7xl mx-auto"><div className="gradient-border-faint"></div></div>
            
            <section className="px-12 py-20 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
                <div>
                  <span className="font-label text-xs tracking-widest text-secondary mb-4 block uppercase font-bold">The Toolkit</span>
                  <h2 className="font-headline text-4xl font-bold">Universal Format Solutions</h2>
                </div>
                <a className="text-primary flex items-center gap-2 font-semibold hover:gap-3 transition-all underline underline-offset-8 decoration-primary/30" href="#">
                    Browse all 300+ tools
                    <span className="material-symbols-outlined">trending_flat</span>
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-surface-container-low p-8 rounded-3xl hover:bg-surface-container-high transition-all group border border-transparent hover:border-outline-variant/10">
                  <div className="w-12 h-12 bg-surface-container-highest rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors">
                    <span className="material-symbols-outlined">picture_as_pdf</span>
                  </div>
                  <h4 className="text-xl font-bold mb-3">PDF Suite</h4>
                  <p className="text-on-surface-variant text-sm leading-relaxed mb-6">Compress, merge, split, and sign PDF documents with military-grade security.</p>
                </div>
                <div className="bg-surface-container-low p-8 rounded-3xl hover:bg-surface-container-high transition-all group md:col-span-2 relative overflow-hidden border border-transparent hover:border-outline-variant/10">
                  <div className="relative z-10">
                    <div className="w-12 h-12 bg-surface-container-highest rounded-xl flex items-center justify-center mb-6 group-hover:bg-secondary-container group-hover:text-on-secondary-container transition-colors">
                      <span className="material-symbols-outlined">image</span>
                    </div>
                    <h4 className="text-xl font-bold mb-3">Image Intelligence</h4>
                    <p className="text-on-surface-variant text-sm leading-relaxed max-w-sm">Bulk convert HEIC, RAW, and SVG files while preserving EXIF metadata and color profiles.</p>
                  </div>
                  <div className="absolute bottom-[-20%] right-[-5%] w-48 h-48 opacity-10 pointer-events-none">
                    <span className="material-symbols-outlined text-[12rem] text-on-surface" style={{fontVariationSettings: "'FILL' 1"}}>landscape</span>
                  </div>
                </div>
                <div className="bg-surface-container-low p-8 rounded-3xl hover:bg-surface-container-high transition-all group border border-transparent hover:border-outline-variant/10">
                  <div className="w-12 h-12 bg-surface-container-highest rounded-xl flex items-center justify-center mb-6 group-hover:bg-tertiary-container group-hover:text-on-tertiary-container transition-colors">
                    <span className="material-symbols-outlined">video_library</span>
                  </div>
                  <h4 className="text-xl font-bold mb-3">Video Engine</h4>
                  <p className="text-on-surface-variant text-sm leading-relaxed">Transcode 4K footage into optimized web formats with cloud-accelerated processing.</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {status === 'idle' && file && (
          <div className="w-full flex flex-col items-center justify-center py-16 px-6 md:px-12 max-w-6xl mx-auto">
            <div className="w-full flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-16 text-center lg:text-left">
              <div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-on-surface tracking-tight mb-4 font-headline">Ready for <span className="text-primary">Processing</span></h1>
                <p className="text-on-surface-variant text-lg max-w-xl">Your files are secured in our kinetic vault. Review your queue and initiate the high-performance conversion engine.</p>
              </div>
              <div className="flex items-center gap-4 justify-center">
                <button onClick={handleReset} className="bg-surface-container-high hover:bg-surface-bright text-on-surface px-6 py-3 rounded-xl flex items-center gap-2 transition-colors">
                  <span className="material-symbols-outlined">delete</span>
                  <span className="font-semibold">Clear Queue</span>
                </button>
              </div>
            </div>

            <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              <div className="lg:col-span-2 flex flex-col gap-4">
                <div className="bg-surface-container hover:bg-surface-container-high p-6 rounded-xl flex items-center gap-6 transition-all group border-l-2 border-primary">
                  <div className="w-16 h-16 bg-surface-container-lowest flex items-center justify-center rounded-xl text-primary shrink-0">
                    <span className="material-symbols-outlined text-3xl">insert_drive_file</span>
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start mb-1 gap-2">
                      <h3 className="font-bold text-lg text-on-surface truncate">{file.name}</h3>
                      <span onClick={handleReset} className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 cursor-pointer hover:text-error transition-all shrink-0">delete</span>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <span className="bg-primary-container/10 text-primary-container px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase">{file.name.split('.').pop() || 'FILE'}</span>
                      <span className="text-xs text-on-surface-variant font-medium uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                      <span className="text-xs text-primary font-bold uppercase tracking-widest">Selected</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1 border border-outline-variant/10 rounded-xl glass-panel p-8 flex flex-col gap-8 h-full">
                <div>
                  <span className="text-[10px] font-bold tracking-[0.2em] text-primary uppercase">Queue Statistics</span>
                  <div className="mt-6 flex flex-col gap-4">
                    <div className="flex justify-between items-center">
                      <span className="text-on-surface-variant text-sm font-medium">Total Files</span>
                      <span className="text-on-surface font-bold">1</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-on-surface-variant text-sm font-medium">Combined Size</span>
                      <span className="text-on-surface font-bold">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                  </div>
                </div>
                <div className="ghost-divider"></div>
                <div className="flex flex-col gap-4">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-on-surface-variant uppercase">Target Format</span>
                  <div className="relative">
                    <select value={targetFormat} onChange={(e) => setTargetFormat(e.target.value)} className="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 text-sm focus:ring-1 focus:ring-primary text-on-surface appearance-none outline-none">
                      <option disabled>Convert To...</option>
                      {CONVERSION_OPTIONS.map(opt => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-3 text-on-surface-variant pointer-events-none">expand_more</span>
                  </div>
                </div>
                <div className="mt-auto pt-8">
                  <button onClick={handleConvert} className="w-full bg-gradient-to-br from-primary to-primary-container text-on-primary-container py-4 rounded-xl flex items-center justify-center gap-3 shadow-xl shadow-primary/10 hover:brightness-110 active:scale-[0.98] transition-all group">
                    <span className="text-lg font-extrabold">Convert Now</span>
                    <span className="material-symbols-outlined font-bold group-hover:translate-x-1 transition-transform" style={{fontVariationSettings: "'FILL' 1"}}>bolt</span>
                  </button>
                  {errorMsg && (
                    <p className="text-xs text-center text-error mt-4">{errorMsg}</p>
                  )}
                  <p className="text-[10px] text-center text-on-surface-variant/60 mt-4 uppercase tracking-widest">Encrypted SSL/TLS Transfer Active</p>
                </div>
              </div>
            </div>
            
            <section className="w-full bg-surface-container-low dark:bg-surface-container-low rounded-2xl p-8 mt-4">
              <AdSenseAd className="my-2" />
            </section>
          </div>
        )}

        {status === 'processing' && (
          <div className="flex-grow flex flex-col items-center justify-center px-6 py-12 relative w-full h-full min-h-[60vh]">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
            <div className="max-w-3xl w-full mx-auto">
              <div className="text-center mb-16">
                <h1 className="font-headline text-4xl md:text-6xl font-extrabold mb-4 tracking-tighter">
                  Converting File...
                </h1>
                <p className="text-on-surface-variant text-lg font-light tracking-wide max-w-lg mx-auto">
                  Our high-performance engine is optimizing and re-encoding your data with cryptographic precision.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 place-items-center">
                <div className="md:col-span-7 glass-panel rounded-full p-12 flex flex-col items-center justify-center border border-outline-variant/10 aspect-square relative group w-[320px] md:w-[360px] max-w-full">
                  <div className="absolute inset-0 shimmer rounded-full opacity-20 pointer-events-none"></div>
                  
                  <div className="relative w-64 h-64 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-primary/10 animate-pulse pointer-events-none"></div>
                    <div className="absolute inset-4 rounded-full border border-dashed border-outline-variant/30 rotate-12 pointer-events-none"></div>
                    
                    <svg className="w-full h-full progress-ring" viewBox="0 0 100 100">
                      <circle className="text-surface-container-highest" cx="50" cy="50" fill="transparent" r="42" stroke="currentColor" strokeWidth="6"></circle>
                      <circle className="text-primary progress-ring-circle" cx="50" cy="50" fill="transparent" r="42" stroke="currentColor" strokeDasharray={circumference} strokeDashoffset={dashOffset} strokeLinecap="round" strokeWidth="6"></circle>
                    </svg>
                    
                    <div className="absolute flex flex-col items-center">
                      <span className="font-headline text-5xl font-extrabold text-on-surface">{progress}<span className="text-primary text-2xl">%</span></span>
                      <span className="text-label-sm font-label uppercase tracking-widest text-outline text-[10px] mt-1">Status: Active</span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-5 flex flex-col gap-6 w-full">
                  <div className="bg-surface-container-high rounded-xl p-8 flex flex-col justify-between h-auto">
                    <div>
                      <span className="text-label-sm font-label uppercase tracking-widest text-outline text-[10px] mb-4 block">Current Task</span>
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-surface-container-lowest rounded-lg border border-outline-variant/20 shrink-0">
                          <span className="material-symbols-outlined text-primary-fixed-dim" style={{fontVariationSettings: "'FILL' 1"}}>insert_drive_file</span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-on-surface leading-tight truncate">{file?.name || 'File'}</h3>
                          <p className="text-xs text-on-surface-variant mt-1">{file ? (file.size / 1024 / 1024).toFixed(2) : 0} MB • to {targetFormat}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/10 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-tertiary/10 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-tertiary text-xl" style={{fontVariationSettings: "'FILL' 1"}}>verified_user</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-on-surface">AES-256 Encrypted</h4>
                      <p className="text-[11px] text-on-surface-variant uppercase tracking-tighter">End-to-end secure tunnel active</p>
                    </div>
                  </div>
                  <button onClick={handleReset} className="mt-auto group flex items-center justify-center gap-3 p-5 rounded-xl border border-error/20 hover:bg-error/10 transition-all duration-300">
                    <span className="material-symbols-outlined text-error group-hover:rotate-90 transition-transform">close</span>
                    <span className="font-bold text-error tracking-wide">Cancel Process</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="flex-grow w-full py-16 px-6 md:px-12 max-w-5xl mx-auto flex flex-col animate-fade-in relative z-10">
            <div className="mb-12 text-center lg:text-left">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-secondary-container/10 text-secondary-fixed-dim rounded-full mb-6 border border-secondary-fixed-dim/20">
                <span className="material-symbols-outlined text-sm" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
                <span className="text-xs font-label tracking-widest font-bold uppercase">Conversion Complete</span>
              </div>
              <h1 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Your file is ready.</h1>
              <p className="text-on-surface-variant text-lg max-w-xl">High-precision optimization applied. Your file has been converted with 0% data loss and maximum security.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 glass-panel rounded-xl p-8 md:p-12 border border-outline-variant/15 flex flex-col items-center justify-center text-center">
                <div className="relative mb-8">
                  <div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full pointer-events-none"></div>
                  <div className="relative bg-surface-container-highest p-8 rounded-xl shadow-2xl border border-surface-bright">
                    <span className="material-symbols-outlined text-7xl text-primary" style={{fontVariationSettings: "'FILL' 1"}}>insert_drive_file</span>
                  </div>
                </div>
                <h3 className="font-headline text-2xl font-bold mb-1 break-all">{file?.name.split('.')[0]}.{targetFormat}</h3>
                <p className="text-on-surface-variant font-label text-xs tracking-widest uppercase mb-8">Converted Document</p>
                <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                  <button onClick={handleDownload} className="flex-1 bg-gradient-to-br from-primary to-primary-container text-on-primary-container h-14 rounded-xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20">
                    <span className="material-symbols-outlined">download</span>
                    Download File
                  </button>
                  {viewUrl && (
                  <button onClick={handleView} className="flex-none bg-surface-container-high text-on-surface hover:bg-surface-bright h-14 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all">
                    <span className="material-symbols-outlined">visibility</span>
                    Preview
                  </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant/15">
                  <h4 className="font-headline font-bold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">share</span>
                    Share Securely
                  </h4>
                  <div className="space-y-4">
                    <div className="bg-surface-container-lowest border border-outline-variant/10 p-3 rounded-lg flex items-center justify-between">
                      <span className="text-xs text-on-surface-variant truncate mr-4">Direct Link Ready</span>
                      <button onClick={() => { navigator.clipboard.writeText(downloadUrl); alert('Link copied!'); }} className="text-primary hover:text-primary-fixed-dim flex items-center gap-1 text-[10px] sm:text-xs font-bold shrink-0">
                        <span className="material-symbols-outlined text-sm">content_copy</span>
                        Copy
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant/15 flex-grow">
                  <h4 className="font-headline font-bold mb-4">Workflow</h4>
                  <button onClick={handleReset} className="w-full bg-surface-container-high hover:bg-surface-bright text-on-surface p-4 rounded-xl flex items-center gap-4 group transition-all mb-4">
                    <div className="bg-primary/10 text-primary p-2 rounded-lg group-hover:bg-primary group-hover:text-on-primary transition-all">
                      <span className="material-symbols-outlined">add_circle</span>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold">Convert Another</p>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-tighter">Start a new session</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
            
            <section className="mt-12 bg-surface-container-lowest rounded-2xl p-8 mx-auto w-full max-w-5xl">
              <AdSenseAd className="my-4" />
            </section>
          </div>
        )}
      </main>

      <footer className="bg-surface-container-lowest border-t border-surface-container-high px-12 py-12 mt-auto">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-8 pb-8 border-b border-surface-container-high">
          <AdSenseAd slot="2642450797" format="auto" fullWidthResponsive={true} className="w-full text-center" />
        </div>
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="max-w-xs">
            <p className="font-headline font-extrabold text-lg text-on-surface mb-2">FileConvert Pro</p>
            <p className="text-on-surface-variant text-sm leading-relaxed">© 2026 FileConvert Pro. High-tech conversion suite.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">API Documentations</a>
            <a className="text-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Contact Us</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;