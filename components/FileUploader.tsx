import React, { useState, useRef, useCallback } from 'react';
import { UploadIcon } from './Icons';

interface FileUploaderProps {
  onFilesSelected: (files: FileList) => void;
  isLoading: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!isLoading && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      // Reset input value to allow re-uploading the same file
      e.target.value = '';
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const dropzoneClasses = `
    flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-xl 
    transition-all duration-300 ease-in-out cursor-pointer
    ${isLoading ? 'cursor-not-allowed bg-slate-800 border-slate-700' : 'border-slate-600 hover:border-cyan-500 hover:bg-slate-800'}
    ${isDragging ? 'border-cyan-400 bg-slate-700' : ''}
  `;

  return (
    <label
      htmlFor="file-upload"
      className={dropzoneClasses}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={inputRef}
        id="file-upload"
        name="file-upload"
        type="file"
        className="sr-only"
        multiple
        accept="image/png, image/jpeg, image/webp, image/gif"
        onChange={handleChange}
        disabled={isLoading}
      />
      <div className="text-center">
        <UploadIcon className={`w-12 h-12 mx-auto mb-4 ${isLoading ? 'text-slate-600' : 'text-slate-500 group-hover:text-cyan-400'}`} />
        <p className="text-xl font-semibold text-slate-300">
          Arraste e solte, cole (Ctrl+V), ou clique para selecionar
        </p>
        <p className="text-sm text-slate-500 mt-1">
          Suporta prints de tela e processamento em lote (PNG, JPG, WEBP)
        </p>
      </div>
    </label>
  );
};