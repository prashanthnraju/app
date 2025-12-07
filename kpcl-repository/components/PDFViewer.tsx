import React from 'react';
import { X, Download, ExternalLink } from 'lucide-react';
import { apiService } from '../api';

interface PDFViewerProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string;
  documentName: string;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ isOpen, onClose, documentId, documentName }) => {
  if (!isOpen) return null;

  const viewUrl = apiService.getDocumentViewUrl(documentId);

  const handleDownload = async () => {
    try {
      await apiService.downloadDocument(documentId, documentName);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full h-full max-w-6xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-red-600 font-bold text-sm">PDF</span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900 truncate">{documentName}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
              title="Download"
            >
              <Download className="w-5 h-5 text-slate-600" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex-1 overflow-hidden bg-slate-100">
          <iframe
            src={viewUrl}
            className="w-full h-full border-0"
            title={documentName}
          />
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;
