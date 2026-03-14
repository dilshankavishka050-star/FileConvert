import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import './index.css';
import AdSenseAd from './components/AdSenseAd';

/* ------------------------------------------------------------------ */
/*  Constants                                                           */
/* ------------------------------------------------------------------ */
const CONVERSION_OPTIONS = [
  { id: 'pdf',        label: 'to PDF',        ext: 'pdf'  },
  { id: 'pdf-a',      label: 'to PDF/A',       ext: 'pdf'  },
  { id: 'jpg',        label: 'to JPG',         ext: 'jpg'  },
  { id: 'word',       label: 'to Word (DOCX)', ext: 'docx' },
  { id: 'excel',      label: 'to Excel (XLSX)',ext: 'xlsx' },
  { id: 'powerpoint', label: 'to PowerPoint',  ext: 'pptx' },
  { id: 'html',       label: 'to HTML',        ext: 'html' },
];

const TOOLS = [
  {
    id: 'jpg-pdf',
    title: 'JPG to PDF',
    desc:  'Convert images to high-quality PDF documents instantly.',
    icon:  'image',
    color: 'red',
    bg:    'bg-red-100',
    text:  'text-red-600',
  },
  {
    id: 'word-pdf',
    title: 'Word to PDF',
    desc:  'Keep your layout and formatting when converting DOCX.',
    icon:  'description',
    color: 'blue',
    bg:    'bg-blue-100',
    text:  'text-blue-600',
  },
  {
    id: 'excel-pdf',
    title: 'Excel to PDF',
    desc:  'Make spreadsheets easy to read and share via PDF.',
    icon:  'table_chart',
    color: 'green',
    bg:    'bg-green-100',
    text:  'text-green-600',
  },
  {
    id: 'pdf-jpg',
    title: 'PDF to JPG',
    desc:  'Extract images from your PDF or save each page as a JPG.',
    icon:  'picture_as_pdf',
    color: 'purple',
    bg:    'bg-purple-100',
    text:  'text-purple-600',
  },
];

const FEATURES = [
  {
    icon:  'bolt',
    title: 'Fast Conversion',
    desc:  'Lightning-fast processing powered by our cloud servers.',
    bg:    'bg-blue-100',
    text:  'text-blue-600',
  },
  {
    icon:  'lock',
    title: 'Secure Files',
    desc:  'Your files are deleted automatically after 2 hours for your privacy.',
    bg:    'bg-blue-100',
    text:  'text-blue-600',
  },
  {
    icon:  'cloud',
    title: 'Cloud Processing',
    desc:  'All heavy lifting is done in the cloud, saving your device resources.',
    bg:    'bg-blue-100',
    text:  'text-blue-600',
  },
  {
    icon:  'phone_iphone',
    title: 'Mobile Friendly',
    desc:  'Works perfectly on all devices. No apps or software needed.',
    bg:    'bg-blue-100',
    text:  'text-blue-600',
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const mb = bytes / 1024 / 1024;
  return mb >= 1 ? `${mb.toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;
}

function getFileExt(filename) {
  return filename?.split('.').pop()?.toUpperCase() || 'FILE';
}

function extColor(ext) {
  const map = { PDF: 'bg-red-100 text-red-600', JPG: 'bg-orange-100 text-orange-600',
                PNG: 'bg-orange-100 text-orange-600', DOCX: 'bg-blue-100 text-blue-600',
                DOC: 'bg-blue-100 text-blue-600', XLSX: 'bg-green-100 text-green-600',
                XLS: 'bg-green-100 text-green-600', PPTX: 'bg-purple-100 text-purple-600' };
  return map[ext] || 'bg-slate-100 text-slate-600';
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                      */
/* ------------------------------------------------------------------ */

/** Sticky light-mode header */
function Header() {
  return (
    <header className="header-blur sticky top-0 z-50 w-full border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-sm">F</div>
          <span className="text-xl font-bold tracking-tight text-slate-900">FileConvert</span>
        </div>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <div className="relative group">
            <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-primary transition-colors">
              Tools
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
              </svg>
            </button>
            <div className="absolute left-0 top-full hidden w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg group-hover:block z-50">
              {['PDF to Word','Word to PDF','JPG to PDF','Merge PDF'].map(t => (
                <a key={t} href="#" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">{t}</a>
              ))}
            </div>
          </div>
          <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">Pricing</a>
          <a href="#features" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">Features</a>
        </nav>


      </div>
    </header>
  );
}

/** Light-mode footer */
function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center text-white text-xs font-bold">F</div>
              <span className="text-base font-bold text-slate-900">FileConvert</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Making document management easy and accessible for everyone, anywhere.
            </p>
          </div>

          {/* Company */}
          <div>
            <h5 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-900">Company</h5>
            <ul className="space-y-2 text-sm text-slate-500">
              {['About Us','Our Blog','Pricing'].map(l => (
                <li key={l}><a href="#" className="hover:text-primary transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h5 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-900">Legal</h5>
            <ul className="space-y-2 text-sm text-slate-500">
              {['Privacy Policy','Terms of Service','Cookie Policy'].map(l => (
                <li key={l}><a href="#" className="hover:text-primary transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h5 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-900">Support</h5>
            <ul className="space-y-2 text-sm text-slate-500">
              {['Contact Us','API Docs','Status'].map(l => (
                <li key={l}><a href="#" className="hover:text-primary transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} FileConvert Inc. All rights reserved. Files are automatically deleted after 24 hours.
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  SCREEN 3 – Homepage (hero + tools grid + features)                 */
/* ------------------------------------------------------------------ */
function HomePage({ onFilesDrop, onFormatChange, targetFormat, onChooseFile }) {
  return (
    <main id="main-content">
      {/* --- Hero Section --- */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-32 bg-slate-surface">
        {/* Subtle hero glow */}
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-blue-50 rounded-full blur-3xl opacity-60" />

        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-light border border-primary-soft text-primary text-xs font-semibold mb-6">
            <span className="material-symbols-outlined text-sm" style={{fontVariationSettings:"'FILL' 1"}}>verified</span>
            Free Online File Converter — No Installation Required
          </div>
          <h1 className="mx-auto max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-extrabold font-headline tracking-tight text-slate-900">
            Every tool you need to work with{' '}
            <span className="text-primary">PDFs</span> in one place
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-500">
            Simplify your document workflow with our fast, secure, and easy-to-use file conversion tools.
          </p>

          {/* Converter Box */}
          <div className="mx-auto mt-12 max-w-3xl">
            <div className="rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 sm:p-10">
              <DropZoneBox
                onFilesDrop={onFilesDrop}
                targetFormat={targetFormat}
                onFormatChange={onFormatChange}
                onChooseFile={onChooseFile}
              />
              <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
                  </svg>
                  Secure SSL Encryption
                </span>
                <span className="flex items-center gap-1.5">
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                  Max file size 50MB
                </span>
                <span className="flex items-center gap-1.5">
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v5a1 1 0 001.414.914L11 12.586V7z" clipRule="evenodd"/>
                  </svg>
                  Files deleted after 24h
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Tools Grid --- */}
      <section id="tools" className="py-20 bg-slate-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-headline text-slate-900">Supported Tools</h2>
            <p className="mt-4 text-slate-500">The most popular PDF and image tools for everyday tasks.</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map(tool => (
              <div key={tool.id} className="tool-card group rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${tool.bg} ${tool.text}`}>
                  <span className="material-symbols-outlined text-2xl" style={{fontVariationSettings:"'FILL' 1"}}>{tool.icon}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{tool.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{tool.desc}</p>
                <a href="#" className="mt-4 inline-flex items-center text-sm font-semibold text-primary group-hover:underline">
                  Start converting →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- Features --- */}
      <section id="features" className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold font-headline text-slate-900">Why Choose FileConvert?</h2>
            <p className="mt-4 text-slate-500">Built for speed, security, and simplicity.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {FEATURES.map(f => (
              <div key={f.title} className="text-center">
                <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${f.bg} ${f.text}`}>
                  <span className="material-symbols-outlined text-3xl" style={{fontVariationSettings:"'FILL' 1"}}>{f.icon}</span>
                </div>
                <h4 className="text-xl font-bold text-slate-900">{f.title}</h4>
                <p className="mt-2 text-slate-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared Dropzone Box (used inside hero & upload page)               */
/* ------------------------------------------------------------------ */
function DropZoneBox({ onFilesDrop, targetFormat, onFormatChange, onChooseFile, compact }) {
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => { e.currentTarget.classList.add('drag-over'); };
  const handleDragLeave = (e) => { e.currentTarget.classList.remove('drag-over'); };
  const handleDrop      = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) onFilesDrop(files[0]);
  };
  const handleClick = () => fileInputRef.current?.click();

  return (
    <div className="dotted-dropzone relative flex flex-col items-center justify-center py-14 px-4 bg-slate-50 transition-all hover:bg-slate-100 cursor-pointer"
      onClick={handleClick}
      onDragEnter={handleDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input ref={fileInputRef} type="file" className="hidden"
        onChange={(e) => { if (e.target.files[0]) onFilesDrop(e.target.files[0]); }} />

      {/* Upload icon */}
      <div className="w-16 h-16 bg-primary-light text-primary rounded-full flex items-center justify-center mb-4 transition-transform hover:scale-110">
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
        </svg>
      </div>

      <h3 className="text-xl font-bold text-slate-800 mb-1">Select files to convert</h3>
      <p className="text-sm text-slate-500 mb-6">or drop files here</p>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
          className="flex-1 rounded-xl bg-primary px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-primary-dark hover:scale-[1.02] active:scale-95">
          Choose File
        </button>
        <select
          value={targetFormat}
          onChange={(e) => onFormatChange(e.target.value)}
          className="flex-1 rounded-xl border border-slate-200 bg-white py-3.5 pl-4 pr-10 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-primary focus:border-primary outline-none">
          <option disabled value="">Convert To…</option>
          {CONVERSION_OPTIONS.map(o => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
      </div>

      <p className="mt-4 text-xs text-slate-400 uppercase tracking-widest font-semibold">PDF, JPG, PNG, DOCX, XLSX up to 50MB</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SCREEN 4 – Upload page (file selected / file list)                 */
/* ------------------------------------------------------------------ */
function UploadPage({ file, targetFormat, onFormatChange, errorMsg, onRemoveFile, onConvert, onAddMore }) {
  const ext = getFileExt(file?.name);

  return (
    <main className="flex-grow flex flex-col items-center justify-start py-12 px-4 sm:px-6 bg-slate-surface">
      <div className="max-w-3xl w-full space-y-8 animate-fade-in">
        {/* Title */}
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold font-headline text-slate-900">Upload Files</h1>
          <p className="mt-3 text-lg text-slate-500">Select the documents or images you'd like to convert.</p>
        </div>

        {/* Drop Zone */}
        <div className="relative border-2 border-dashed border-slate-300 rounded-2xl bg-white p-8 text-center hover:border-primary transition-colors cursor-pointer">
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 bg-primary-light text-primary rounded-full flex items-center justify-center mb-4">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
              </svg>
            </div>
            <p className="text-xl font-semibold text-slate-800">Drag & drop files here</p>
            <p className="text-sm text-slate-500 mt-1">or <button onClick={onAddMore} className="text-primary font-medium hover:underline">browse from your computer</button></p>
            <p className="text-xs text-slate-400 mt-4 uppercase tracking-widest font-bold">PDF, JPG, PNG, DOCX up to 50MB</p>
          </div>
        </div>

        {/* Error */}
        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* File List */}
        {file && (
          <section className="space-y-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">Selected Files (1)</h2>
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded flex items-center justify-center font-bold text-xs ${extColor(ext)}`}>
                  {ext}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{file.name}</p>
                  <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
                </div>
              </div>
              <button onClick={onRemoveFile} aria-label="Remove file"
                className="text-slate-400 hover:text-red-500 p-2 transition-colors rounded-lg hover:bg-red-50">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                </svg>
              </button>
            </div>
          </section>
        )}

        {/* Format selector */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Format</label>
          <div className="relative">
            <select value={targetFormat} onChange={(e) => onFormatChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-4 pr-10 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-primary focus:border-primary outline-none appearance-none">
              {CONVERSION_OPTIONS.map(o => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
            <svg className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
            </svg>
          </div>
        </div>

        {/* Action */}
        <div className="pt-2 flex flex-col items-center">
          <button onClick={onConvert} disabled={!file}
            className="w-full sm:w-72 py-4 bg-primary text-white font-bold text-lg rounded-xl shadow-lg shadow-blue-200 hover:bg-primary-dark hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
            <span>Convert Now</span>
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
            </svg>
          </button>
          <p className="mt-3 text-xs text-slate-400 text-center">
            By clicking "Convert", you agree to our{' '}
            <a href="#" className="underline hover:text-primary">Terms of Service</a>.
          </p>
        </div>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  SCREEN 1 – Processing (animated progress ring)                     */
/* ------------------------------------------------------------------ */
function ProcessingPage({ progress, file, targetFormat, onCancel }) {
  const radius       = 42;
  const circumference = radius * 2 * Math.PI;
  const dashOffset    = circumference - (progress / 100) * circumference;

  return (
    <main className="animated-bg flex-grow flex items-center justify-center p-4">
      <div className="w-full max-w-lg animate-fade-in">
        <section className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 p-8 md:p-12 text-center">

          {/* Progress Visual */}
          <div className="relative flex justify-center items-center mb-8">
            <svg className="w-48 h-48 md:w-56 md:h-56" viewBox="0 0 100 100">
              {/* Track */}
              <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#e2e8f0" strokeWidth="8"/>
              {/* Progress */}
              <circle
                className="progress-ring-circle text-primary"
                cx="50" cy="50" r={radius} fill="transparent"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </svg>

            {/* Centered content */}
            <div className="absolute flex flex-col items-center justify-center">
              <div className="animate-spin-slow mb-2">
                <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
              </div>
              <span className="text-3xl font-bold text-slate-800">{progress}<span className="text-primary text-xl">%</span></span>
            </div>
          </div>

          {/* Status Text */}
          <div className="space-y-4">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-headline">
              Converting File…
            </h1>
            {file && (
              <p className="text-slate-400 text-sm font-medium truncate max-w-xs mx-auto">
                {file.name} → .{CONVERSION_OPTIONS.find(o => o.id === targetFormat)?.ext || targetFormat}
              </p>
            )}
            <p className="text-slate-500 font-medium">Please Wait</p>

            <div className="w-12 h-1 bg-slate-100 mx-auto rounded-full my-5"/>

            <div className="flex items-center justify-center gap-2 text-slate-400 text-sm">
              <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
              </svg>
              <span>Your file is being securely processed in the cloud.</span>
            </div>
          </div>

          {/* Cancel */}
          <div className="mt-10 pt-6 border-t border-slate-50">
            <button onClick={onCancel}
              className="text-slate-400 hover:text-red-500 text-sm font-semibold transition-colors duration-200">
              Cancel Conversion
            </button>
          </div>
        </section>

        <footer className="mt-6 text-center text-slate-400 text-xs">
          <p>© {new Date().getFullYear()} FileConvert. All Rights Reserved.</p>
        </footer>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  SCREEN 2 – Success / Download                                      */
/* ------------------------------------------------------------------ */
function SuccessPage({ file, targetFormat, downloadUrl, viewUrl, onReset, onDownload, onView }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!downloadUrl) return;
    navigator.clipboard.writeText(downloadUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const targetOpt = CONVERSION_OPTIONS.find(o => o.id === targetFormat);
  const outputExt = targetOpt?.ext || targetFormat;
  const outputName = file ? `${file.name.split('.')[0]}.${outputExt}` : `converted.${outputExt}`;

  return (
    <main className="flex-grow container mx-auto px-4 max-w-3xl py-10 animate-fade-in">
      {/* Success Banner */}
      <section className="mb-8">
        <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl flex items-center gap-3 shadow-sm bounce-in">
          <span className="text-2xl">✅</span>
          <p className="font-semibold text-lg">File Converted Successfully!</p>
        </div>
      </section>

      {/* File Preview Card */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div className="p-8 flex flex-col md:flex-row items-center gap-8">
          {/* Thumbnail */}
          <div className="w-40 h-52 bg-slate-50 rounded-lg border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden shadow-inner shrink-0">
            <svg className="h-16 w-16 text-red-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
            </svg>
            <div className="absolute bottom-0 left-0 right-0 bg-red-500 text-white text-[10px] font-bold text-center py-1 uppercase">
              {outputExt}
            </div>
          </div>

          {/* File Info & Actions */}
          <div className="flex-grow text-center md:text-left">
            <h1 className="text-2xl font-bold text-slate-900 mb-1 break-all">{outputName}</h1>
            <p className="text-slate-500 mb-6 flex flex-wrap items-center justify-center md:justify-start gap-2 text-sm">
              <span>Format: {outputExt.toUpperCase()}</span>
              <span className="w-1 h-1 bg-slate-300 rounded-full"/>
              <span>{formatBytes(file?.size)}</span>
            </p>

            <div className="flex flex-col gap-3">
              {/* Primary Download */}
              <button onClick={onDownload}
                className="bg-primary hover:bg-primary-dark text-white font-bold py-4 px-8 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-200 flex items-center justify-center gap-2 text-base">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                </svg>
                Download File
              </button>

              {/* Preview */}
              {viewUrl && (
                <button onClick={onView}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                  </svg>
                  Preview File
                </button>
              )}

              {/* Convert Another */}
              <button onClick={onReset}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-8 rounded-xl transition-colors flex items-center justify-center gap-2">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                </svg>
                Convert Another File
              </button>
            </div>
          </div>
        </div>

        {/* Sharing Footer */}
        <div className="bg-slate-50 border-t border-slate-100 p-5 flex flex-wrap gap-4 justify-center md:justify-start">
          <button onClick={handleCopy}
            className={`flex items-center gap-2 text-sm font-semibold transition-colors ${copied ? 'text-green-600' : 'text-slate-600 hover:text-primary'}`}>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
            </svg>
            {copied ? '✅ Copied!' : 'Copy Download Link'}
          </button>
        </div>
      </section>

      {/* Ad Area */}
      <aside className="w-full">
        <AdSenseAd className="my-4" />
      </aside>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*  Root App Component                                                  */
/* ------------------------------------------------------------------ */
function App() {
  const [file,        setFile]        = useState(null);
  const [targetFormat,setTargetFormat]= useState('pdf');
  const [status,      setStatus]      = useState('idle');   // idle | upload | processing | success
  const [downloadUrl, setDownloadUrl] = useState('');
  const [viewUrl,     setViewUrl]     = useState('');
  const [errorMsg,    setErrorMsg]    = useState('');
  const [progress,    setProgress]    = useState(0);

  /* File picked on homepage → go to upload page */
  const handleFileFromHome = useCallback((f) => {
    setFile(f);
    setErrorMsg('');
    setStatus('upload');
  }, []);

  /* File removed on upload page → back to home */
  const handleRemoveFile = () => {
    setFile(null);
    setStatus('idle');
    setErrorMsg('');
  };

  /* "Add more" on upload page → open picker (handled by upload page) */
  const handleAddMore = () => {
    // Trigger via the input in UploadPage – we just clear current file to re-trigger pick
    setFile(null);
  };

  /* Convert */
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
      const response = await fetch(`${apiUrl}/upload`, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' },
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        let errorMessage = 'Conversion failed';
        try {
          const errData = await response.json();
          errorMessage = errData.error || errorMessage;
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
      console.error('Conversion error:', err);
      setErrorMsg(err.message || 'Failed to connect to server. Make sure the backend is running.');
      setStatus('upload');
    }
  };

  /* Reset everything */
  const handleReset = () => {
    setFile(null);
    setStatus('idle');
    setDownloadUrl('');
    setViewUrl('');
    setErrorMsg('');
    setProgress(0);
  };

  /* Download */
  const handleDownload = () => {
    if (!downloadUrl) return;
    const opt = CONVERSION_OPTIONS.find(o => o.id === targetFormat);
    const ext  = opt?.ext || targetFormat;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `${file?.name.split('.')[0]}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* View */
  const handleView = () => {
    if (viewUrl) window.open(viewUrl, '_blank');
  };

  /* ---- Render ---- */
  return (
    <div className="min-h-screen flex flex-col bg-slate-surface text-slate-900 font-sans antialiased">
      <Header />

      {status === 'idle' && (
        <HomePage
          onFilesDrop={handleFileFromHome}
          targetFormat={targetFormat}
          onFormatChange={setTargetFormat}
          onChooseFile={handleFileFromHome}
        />
      )}

      {status === 'upload' && (
        <UploadPage
          file={file}
          targetFormat={targetFormat}
          onFormatChange={setTargetFormat}
          errorMsg={errorMsg}
          onRemoveFile={handleRemoveFile}
          onConvert={handleConvert}
          onAddMore={handleAddMore}
        />
      )}

      {status === 'processing' && (
        <ProcessingPage
          progress={progress}
          file={file}
          targetFormat={targetFormat}
          onCancel={handleReset}
        />
      )}

      {status === 'success' && (
        <SuccessPage
          file={file}
          targetFormat={targetFormat}
          downloadUrl={downloadUrl}
          viewUrl={viewUrl}
          onReset={handleReset}
          onDownload={handleDownload}
          onView={handleView}
        />
      )}

      {/* Footer only shown on home and success */}
      {(status === 'idle' || status === 'success') && <Footer />}
    </div>
  );
}

export default App;