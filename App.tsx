import React, { useState, useCallback, useEffect } from 'react';
import { ProcessedImage } from './types';
import { convertImageToLatex } from './services/geminiService';
import { FileUploader } from './components/FileUploader';
import { ResultCard } from './components/ResultCard';
import { GithubIcon } from './components/Icons';

const App: React.FC = () => {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const processImage = useCallback(async (id: string, file: File) => {
    try {
      const dataUrl = await readFileAsDataURL(file);
      const mimeType = dataUrl.substring(dataUrl.indexOf(':') + 1, dataUrl.indexOf(';'));
      const base64Data = dataUrl.substring(dataUrl.indexOf(',') + 1);

      const latex = await convertImageToLatex(base64Data, mimeType);

      setImages((prev) =>
        prev.map((img) => (img.id === id ? { ...img, status: 'success', latex } : img))
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      setImages((prev) =>
        prev.map((img) =>
          img.id === id ? { ...img, status: 'error', error: errorMessage } : img
        )
      );
    }
  }, []);

  const handleFilesSelected = useCallback(async (selectedFiles: FileList) => {
    if (selectedFiles.length === 0) return;
    setIsProcessing(true);

    const newImageEntries: ProcessedImage[] = [];
    const processingPromises: Promise<void>[] = [];

    for (const file of Array.from(selectedFiles)) {
        const id = self.crypto.randomUUID();
        const previewUrl = URL.createObjectURL(file);
        newImageEntries.push({
            id,
            file,
            previewUrl,
            latex: '',
            status: 'processing',
        });
        processingPromises.push(processImage(id, file));
    }
    
    setImages((prev) => [...prev, ...newImageEntries]);

    await Promise.allSettled(processingPromises);
    setIsProcessing(false);
  }, [processImage]);

  const handleClear = () => {
    images.forEach(image => {
      if (image.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(image.previewUrl);
      }
    });
    setImages([]);
  };

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      if (event.clipboardData) {
        const files = Array.from(event.clipboardData.files).filter(file => file.type.startsWith('image/'));
        if (files.length > 0) {
          event.preventDefault();
          const dataTransfer = new DataTransfer();
          files.forEach(file => dataTransfer.items.add(file));
          handleFilesSelected(dataTransfer.files);
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [handleFilesSelected]);

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-200">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
            LaTeX Formula Extractor
          </h1>
          <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto">
            Faça upload, arraste ou cole imagens com fórmulas matemáticas e converta-as instantaneamente em código LaTeX.
          </p>
        </header>

        <main>
          <div className="max-w-4xl mx-auto mb-8">
            <FileUploader onFilesSelected={handleFilesSelected} isLoading={isProcessing} />
          </div>

          {images.length > 0 && (
            <div className="text-center mb-8">
              <button
                onClick={handleClear}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50"
                disabled={isProcessing}
              >
                Limpar Tudo
              </button>
            </div>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((image) => (
                <ResultCard key={image.id} image={image} />
              ))}
            </div>
          )}
        </main>
        
        <footer className="text-center mt-12 py-4 border-t border-slate-700">
            <p className="text-slate-500 flex items-center justify-center gap-2">
                Powered by Gemini API
                <a href="https://github.com/google-gemini" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors">
                    <GithubIcon className="w-5 h-5" />
                </a>
            </p>
        </footer>
      </div>
    </div>
  );
};

export default App;