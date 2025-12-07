import React, { useState, useMemo, useEffect } from 'react';
import { Folder, FileText, Table, Home, ChevronRight, Search, LayoutGrid, List as ListIcon, Clock, ChevronLeft, ChevronDown, Upload as UploadIcon, LogOut } from 'lucide-react';
import { apiService, FileSystemItem } from '../api';
import UploadModal from './UploadModal';
import PDFViewer from './PDFViewer';

interface DashboardNewProps {
  onLogout: () => void;
  user: any;
  powerStationId: string;
  powerStationName: string;
  onBack: () => void;
}

const DashboardNew: React.FC<DashboardNewProps> = ({ onLogout, user, powerStationId, powerStationName, onBack }) => {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<FileSystemItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{ id: string; name: string } | null>(null);

  // Breadcrumbs state
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    loadItems();
  }, [currentFolderId, powerStationId]);

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await apiService.getFileSystemItems(currentFolderId, powerStationId);
      setItems(data);
    } catch (err) {
      console.error('Failed to load items:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = searchQuery.toLowerCase() === '' || 
        item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    }).sort((a, b) => {
      // Folders first, then files
      if (a.type === 'folder' && b.type !== 'folder') return -1;
      if (a.type !== 'folder' && b.type === 'folder') return 1;
      return a.name.localeCompare(b.name);
    });
  }, [items, searchQuery]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / itemsPerPage));
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, currentPage, itemsPerPage]);

  const handleFolderClick = (folderId: string, folderName: string) => {
    setBreadcrumbs([...breadcrumbs, { id: folderId, name: folderName }]);
    setCurrentFolderId(folderId);
    setCurrentPage(1);
    setSearchQuery('');
  };

  const handleBreadcrumbClick = (index: number) => {
    if (index === -1) {
      // Home
      setBreadcrumbs([]);
      setCurrentFolderId(null);
    } else {
      const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
      setBreadcrumbs(newBreadcrumbs);
      setCurrentFolderId(newBreadcrumbs[newBreadcrumbs.length - 1].id);
    }
    setCurrentPage(1);
    setSearchQuery('');
  };

  const handleItemClick = (item: FileSystemItem) => {
    if (item.type === 'folder') {
      handleFolderClick(item.id, item.name);
    } else if (item.type === 'pdf') {
      setSelectedDocument({ id: item.id, name: item.name });
      setPdfViewerOpen(true);
    } else if (item.type === 'xlsx') {
      // Download Excel file
      apiService.downloadDocument(item.id, item.name);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'folder': return <Folder className="w-8 h-8 text-blue-500 fill-blue-100" />;
      case 'pdf': return <FileText className="w-8 h-8 text-red-500 fill-red-50" />;
      case 'xlsx': return <Table className="w-8 h-8 text-green-600 fill-green-50" />;
      default: return <FileText className="w-8 h-8 text-slate-500 fill-slate-50" />;
    }
  };

  const getTypeTag = (type: string) => {
    switch (type) {
      case 'folder': return null;
      case 'pdf': 
        return (
          <span className="absolute -top-2 -right-2 bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-200 shadow-sm z-10">
            PDF
          </span>
        );
      case 'xlsx': 
        return (
           <span className="absolute -top-2 -right-2 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200 shadow-sm z-10">
            XLSX
          </span>
        );
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'folder': 
        return <span className="text-slate-500 font-medium text-sm">Folder</span>;
      case 'pdf': 
        return (
          <span className="inline-flex items-center justify-center bg-red-100 text-red-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-red-200 shadow-sm min-w-[50px]">
            PDF
          </span>
        );
      case 'xlsx': 
        return (
           <span className="inline-flex items-center justify-center bg-green-100 text-green-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-green-200 shadow-sm min-w-[50px]">
            XLSX
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                 <span className="text-white font-bold">K</span>
              </div>
              <div className="hidden sm:block">
                <span className="font-semibold text-slate-800 block text-sm">KPCL Repository</span>
                <span className="text-xs text-slate-500">{powerStationName}</span>
              </div>
           </div>

           <div className="flex-1 max-w-xl mx-4 relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all"
              />
           </div>

           <div className="flex items-center gap-3">
             <button 
                onClick={() => setUploadModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                data-testid="upload-button"
             >
               <UploadIcon className="w-4 h-4" />
               <span className="hidden sm:inline">Upload</span>
             </button>
             <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>
               <LayoutGrid className="w-5 h-5" />
             </button>
             <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>
               <ListIcon className="w-5 h-5" />
             </button>
             <div className="w-px h-6 bg-slate-200 mx-1"></div>
             <button 
                onClick={onBack}
                className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors hidden sm:block"
             >
               Back to Projects
             </button>
             <button 
                onClick={onLogout}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                title="Logout"
             >
               <LogOut className="w-5 h-5" />
             </button>
           </div>
        </div>

        {/* Breadcrumb Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 overflow-x-auto">
          <div className="container mx-auto flex items-center gap-2 text-sm text-slate-600 whitespace-nowrap">
            <button 
              onClick={() => handleBreadcrumbClick(-1)}
              className="flex items-center gap-1 hover:text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>{powerStationName}</span>
            </button>
            
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.id}>
                <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <button 
                  onClick={() => handleBreadcrumbClick(index)}
                  className="hover:text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <Folder className="w-16 h-16 mb-4 opacity-20" />
            <p>No files found in this folder</p>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Upload First Document
            </button>
          </div>
        ) : (
          <>
            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {paginatedItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    className={`
                      group relative bg-white p-4 rounded-xl border border-slate-200 
                      hover:border-blue-300 hover:shadow-lg hover:shadow-blue-900/5 
                      transition-all cursor-pointer flex flex-col items-center text-center
                      ${item.type === 'folder' ? 'hover:bg-blue-50/30' : ''}
                    `}
                    data-testid={`file-item-${item.id}`}
                  >
                    <div className="relative mb-3">
                      {getFileIcon(item.type)}
                      {getTypeTag(item.type)}
                    </div>
                    
                    <h3 className="text-sm font-medium text-slate-700 line-clamp-2 w-full group-hover:text-blue-700 mb-2">
                      {item.name}
                    </h3>
                    
                    <div className="mt-auto pt-3 border-t border-slate-50 w-full flex flex-col gap-1">
                      <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                          <Clock className="w-3 h-3" />
                          {formatDate(item.upload_date).split(',')[0]}
                      </div>
                      {item.size && (
                        <span className="text-[10px] text-slate-400 font-medium bg-slate-100 rounded px-1.5 py-0.5 inline-block mx-auto">
                          {item.size}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                 <table className="w-full text-left text-sm text-slate-600">
                   <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
                     <tr>
                       <th className="px-6 py-4">Name</th>
                       <th className="px-6 py-4 w-32">Type</th>
                       <th className="px-6 py-4 w-48">Date Uploaded</th>
                       <th className="px-6 py-4 w-32">Size</th>
                       <th className="px-6 py-4 w-40">Author</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {paginatedItems.map((item) => (
                        <tr 
                          key={item.id} 
                          onClick={() => handleItemClick(item)}
                          className="hover:bg-slate-50 transition-colors cursor-pointer group"
                          data-testid={`file-item-${item.id}`}
                        >
                          <td className="px-6 py-3">
                             <div className="flex items-center gap-3">
                               {getFileIcon(item.type)}
                               <span className="font-medium text-slate-700 group-hover:text-blue-600">
                                 {item.name}
                               </span>
                             </div>
                          </td>
                          <td className="px-6 py-3">
                            {getTypeLabel(item.type)}
                          </td>
                          <td className="px-6 py-3 text-slate-500">{formatDate(item.upload_date)}</td>
                          <td className="px-6 py-3 font-mono text-xs">{item.size || '-'}</td>
                          <td className="px-6 py-3">{item.author || '-'}</td>
                        </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            )}
          </>
        )}
      </main>

      {/* Pagination Footer */}
      {!loading && filteredItems.length > 0 && (
        <div className="bg-white border-t border-slate-200 py-4 px-6 mt-auto">
          <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            
            {/* Left: Rows Per Page */}
            <div className="flex items-center justify-center md:justify-start gap-3 text-sm text-slate-600">
              <span className="text-slate-500">Rows per page:</span>
              <div className="relative">
                <select 
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-slate-100 border border-slate-200 rounded-md py-1.5 pl-3 pr-8 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value={8}>8</option>
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                  <option value={48}>48</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Center: Pagination */}
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`
                      min-w-[32px] h-8 rounded-md text-sm font-medium transition-colors
                      ${currentPage === page 
                        ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20' 
                        : 'text-slate-600 hover:bg-slate-100'
                      }
                    `}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right: Showing Info */}
            <div className="flex items-center justify-center md:justify-end text-sm text-slate-500">
               <span>
                Showing {filteredItems.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} - {Math.min(currentPage * itemsPerPage, filteredItems.length)} of {filteredItems.length}
              </span>
            </div>

          </div>
        </div>
      )}

      {/* Upload Modal */}
      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        folderId={currentFolderId}
        powerStationId={powerStationId}
        onUploadSuccess={() => {
          setUploadModalOpen(false);
          loadItems();
        }}
      />

      {/* PDF Viewer */}
      {selectedDocument && (
        <PDFViewer
          isOpen={pdfViewerOpen}
          onClose={() => {
            setPdfViewerOpen(false);
            setSelectedDocument(null);
          }}
          documentId={selectedDocument.id}
          documentName={selectedDocument.name}
        />
      )}
    </div>
  );
};

export default DashboardNew;
