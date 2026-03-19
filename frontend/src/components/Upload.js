import React, { useState } from 'react';
import './Upload.css';

const API_URL = 'http://localhost:5000/api';

function getFileIcon(fileName) {
  const ext = fileName.split('.').pop().toLowerCase();
  const icons = {
    pdf: '📄', doc: '📝', docx: '📝', txt: '📃',
    jpg: '🖼️', jpeg: '🖼️', png: '🖼️', gif: '🖼️',
    mp4: '🎬', mp3: '🎵', zip: '📦', rar: '📦',
    ppt: '📊', pptx: '📊', xls: '📊', xlsx: '📊',
    js: '💻', py: '💻', html: '💻', css: '💻',
  };
  return icons[ext] || '📎';
}

function Upload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    if (selectedFile.size > 100 * 1024 * 1024) {
      setError('File size must be less than 100MB');
      setFile(null);
      return;
    }
    setFile(selectedFile);
    setError('');
    setUploadResult(null);
  };

  const handleFileChange = (e) => handleFileSelect(e.target.files[0]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) { setError('Please select a file first'); return; }
    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await fetch(`${API_URL}/upload`, { method: 'POST', body: formData });
      const data = await response.json();
      if (response.ok) {
        setUploadResult(data);
        setFile(null);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch {
      setError('Network error. Please check if the server is running.');
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Code copied to clipboard!');
  };

  return (
    <div className="upload-container">
      <h2>📤 Upload File</h2>
      <p>Share any file with a unique code. Recipients can download using that code.</p>

      {!uploadResult ? (
        <>
          <div
            className={`dropzone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              id="file-input"
              type="file"
              onChange={handleFileChange}
              disabled={uploading}
            />
            <div className="dropzone-icon">{file ? getFileIcon(file.name) : '☁️'}</div>
            <p className="dropzone-title">
              {dragOver ? 'Drop it here!' : 'Drag & drop your file'}
            </p>
            <p className="dropzone-sub">
              or <span className="dropzone-browse">browse from your computer</span>
            </p>
            <p className="dropzone-sub">Max file size: 100MB</p>
          </div>

          {file && (
            <div className="file-preview">
              <span className="file-icon-large">{getFileIcon(file.name)}</span>
              <div className="file-meta">
                <p>{file.name}</p>
                <span>{formatFileSize(file.size)}</span>
              </div>
              <button className="file-remove" onClick={() => setFile(null)}>✕</button>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <button
            className="upload-button"
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? '⏳ Uploading...' : '🚀 Upload File'}
          </button>
        </>
      ) : (
        <div className="success-section">
          <div className="success-icon-large">✅</div>
          <h3>Upload Successful!</h3>

          <div className="code-display">
            <p>Share this code</p>
            <div className="code-box">
              <span className="code">{uploadResult.code}</span>
              <button className="copy-button" onClick={() => copyToClipboard(uploadResult.code)}>
                📋 Copy
              </button>
            </div>
          </div>

          <div className="upload-details">
            <p><strong>📄 File:</strong> {uploadResult.filename}</p>
            <p><strong>📦 Size:</strong> {formatFileSize(uploadResult.size)}</p>
            <p><strong>⏰ Expires:</strong> {new Date(uploadResult.expiryTime).toLocaleString()}</p>
          </div>

          <button className="upload-another" onClick={() => setUploadResult(null)}>
            + Upload Another File
          </button>
        </div>
      )}
    </div>
  );
}

export default Upload;