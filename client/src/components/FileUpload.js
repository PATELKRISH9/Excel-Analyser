import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import './FileUpload.css';

const FileUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewData, setPreviewData] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && isExcelFile(droppedFile)) {
      handleFileSelect(droppedFile);
    }
  };

  const isExcelFile = (file) => {
    const validTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.xls',
      '.xlsx'
    ];
    return validTypes.includes(file.type) || 
           file.name.endsWith('.xls') || 
           file.name.endsWith('.xlsx');
  };

  const handleFileSelect = (selectedFile) => {
    if (!isExcelFile(selectedFile)) {
      alert('Please select a valid Excel file (.xls or .xlsx)');
      return;
    }

    setFile(selectedFile);
    previewExcelData(selectedFile);
  };

  const previewExcelData = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        const preview = {};
        workbook.SheetNames.slice(0, 3).forEach(sheetName => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          preview[sheetName] = {
            headers: jsonData[0] || [],
            rows: jsonData.slice(1, 6) || [], // Show first 5 rows
            totalRows: jsonData.length - 1
          };
        });
        
        setPreviewData(preview);
      } catch (error) {
        console.error('Error reading Excel file:', error);
        alert('Error reading Excel file. Please make sure it\'s a valid Excel file.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const uploadFile = async () => {
    if (!file) {
      alert('Please select a file first');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/user/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        alert('File uploaded successfully!');
        setFile(null);
        setPreviewData(null);
        setUploadProgress(0);
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewData(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="file-upload-container">
      <div className="upload-section">
        <h2 className="section-title">📁 Upload Excel File</h2>
        
        <div
          className={`drop-zone ${isDragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xls,.xlsx"
            onChange={(e) => handleFileSelect(e.target.files[0])}
            style={{ display: 'none' }}
          />
          
          <div className="drop-zone-content">
            {file ? (
              <div className="file-info">
                <div className="file-icon">📊</div>
                <div className="file-details">
                  <h3>{file.name}</h3>
                  <p>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
            ) : (
              <>
                <div className="upload-icon">📁</div>
                <h3>Drag & Drop Excel File</h3>
                <p>or click to browse</p>
                <p className="file-types">Supports .xls and .xlsx files</p>
              </>
            )}
          </div>
        </div>

        {file && (
          <div className="file-actions">
            <button
              className="btn btn-primary"
              onClick={uploadFile}
              disabled={isUploading}
            >
              {isUploading ? 'Uploading...' : '📤 Upload File'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={clearFile}
              disabled={isUploading}
            >
              🗑️ Clear
            </button>
          </div>
        )}

        {isUploading && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p>{uploadProgress}% Complete</p>
          </div>
        )}
      </div>

      {previewData && (
        <div className="preview-section">
          <h3 className="preview-title">📋 Data Preview</h3>
          <div className="preview-tabs">
            {Object.keys(previewData).map((sheetName) => (
              <div key={sheetName} className="preview-tab">
                <h4>{sheetName}</h4>
                <div className="preview-table-container">
                  <table className="preview-table">
                    <thead>
                      <tr>
                        {previewData[sheetName].headers.map((header, index) => (
                          <th key={index}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData[sheetName].rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="row-count">
                  Showing first 5 rows of {previewData[sheetName].totalRows} total rows
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;

