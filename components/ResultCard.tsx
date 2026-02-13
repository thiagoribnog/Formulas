import React, { useState, useEffect } from 'react';
import { ProcessedImage } from '../types';
import { ClipboardIcon, CheckIcon, ErrorIcon } from './Icons';

interface ResultCardProps {
  image: ProcessedImage;
}

const LoadingSkeleton: React.FC = () => (
  <div className="animate-pulse flex flex-col space-y-3">
    <div className="h-4 bg-slate-700 rounded w-3/4"></div>
    <div className="h-4 bg-slate-700 rounded w-1/2"></div>
    <div className="h-4 bg-slate-700 rounded w-5/6"></div>
  </div>
);

export const ResultCard: React.FC<ResultCardProps> = ({ image }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (image.status === 'success' && image.latex) {
      navigator.clipboard.writeText(image.latex);
      setIsCopied(true);
    }
  };

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  return (
    <div className="bg-slate-800 rounded-xl shadow-lg overflow-hidden border border-slate-700 transition-all duration-300 hover:border-cyan-500/50 hover:shadow-cyan-500/10">
      <div className="p-4 bg-black/20 flex justify-center items-center h-48">
        <img
          src={image.previewUrl}
          alt={image.file.name}
          className="max-h-full max-w-full object-contain rounded-md"
        />
      </div>
      <div className="p-5 min-h-[150px] flex flex-col justify-between">
        <div className="flex-grow">
          {image.status === 'processing' && <LoadingSkeleton />}
          {image.status === 'success' && (
            <div className="relative">
              <pre className="bg-slate-900/70 rounded-md p-3 text-sm text-cyan-300 whitespace-pre-wrap font-mono overflow-x-auto">
                <code>{image.latex}</code>
              </pre>
              <button
                onClick={handleCopy}
                className="absolute top-2 right-2 p-1.5 bg-slate-700 rounded-md text-slate-400 hover:bg-slate-600 hover:text-white transition-all duration-200"
                aria-label="Copy LaTeX code"
              >
                {isCopied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <ClipboardIcon className="w-4 h-4" />}
              </button>
            </div>
          )}
          {image.status === 'error' && (
            <div className="flex items-start space-x-2 text-red-400">
              <ErrorIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold">Falha na conversão</p>
                <p className="text-xs text-red-400/80">{image.error}</p>
              </div>
            </div>
          )}
        </div>
        <div className="mt-4 text-xs text-slate-500 truncate" title={image.file.name}>
          {image.file.name}
        </div>
      </div>
    </div>
  );
};