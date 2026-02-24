"use client";

import { useState, useRef } from 'react';
import styles from './upload.module.css';

export default function DragDropUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.startsWith('video/')) {
        setFile(droppedFile);
      } else {
        setErrorMessage('Por favor, sube un archivo de vídeo válido.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const uploadFile = async () => {
    if (!file) return;
    
    setUploadState('uploading');
    setErrorMessage('');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title || file.name.split('.')[0]);

    try {
      setUploadState('processing'); // FFmpeg takes time
      const response = await fetch('/api/clips/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setUploadState('success');
      setTimeout(() => {
        setUploadState('idle');
        setFile(null);
        setTitle('');
      }, 3000);
      
    } catch (error: any) {
      setUploadState('error');
      setErrorMessage(error.message || 'Error al subir el clip.');
    }
  };

  return (
    <div className={`glass-panel ${styles.uploadContainer}`}>
      <h2 className={styles.heading}>Subir Nuevo Clip</h2>
      
      <div 
        className={`${styles.dropZone} ${isDragging ? styles.dragging : ''} ${file ? styles.hasFile : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="video/*" 
          className={styles.hiddenInput} 
        />
        
        {file ? (
          <div className={styles.fileInfo}>
            <div className={styles.fileIcon}>🎬</div>
            <p className={styles.fileName}>{file.name}</p>
            <p className={styles.fileSize}>{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
            <button 
              className={styles.clearBtn} 
              onClick={(e) => { e.stopPropagation(); setFile(null); }}
              disabled={uploadState === 'uploading' || uploadState === 'processing'}
            >
              Cambiar Archivo
            </button>
          </div>
        ) : (
          <div className={styles.dropPrompt}>
            <div className={styles.uploadIcon}>⬆️</div>
            <p>Arrastra tu vídeo aquí o haz clic para seleccionar</p>
            <span className={styles.formats}>Soporta MP4, MKV, AVI, etc. (Será convertido a H.264 Web)</span>
          </div>
        )}
      </div>

      {file && (
        <div className={styles.formSection}>
          <div className={styles.inputGroup}>
            <label htmlFor="title">Título del Clip (Opcional)</label>
            <input 
              id="title"
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder={file.name.split('.')[0]}
              disabled={uploadState === 'uploading' || uploadState === 'processing'}
            />
          </div>
          
          <button 
            className={`btn-primary ${styles.submitBtn} ${uploadState === 'success' ? styles.successBtn : ''}`} 
            onClick={uploadFile}
            disabled={uploadState === 'uploading' || uploadState === 'processing' || uploadState === 'success'}
          >
            {uploadState === 'idle' && 'Subir y Procesar Clip'}
            {uploadState === 'uploading' && 'Subiendo al servidor...'}
            {uploadState === 'processing' && 'Comprimiendo vídeo (FFmpeg)...'}
            {uploadState === 'success' && '¡Clip Subido con Éxito! ✓'}
            {uploadState === 'error' && 'Reintentar Subida'}
          </button>

          {uploadState === 'error' && (
            <div className={styles.errorMessage}>{errorMessage}</div>
          )}
        </div>
      )}
    </div>
  );
}
