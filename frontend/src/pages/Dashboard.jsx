import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import fileService from '../services/fileService';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, LogOut, UploadCloud, FileLock2, Search, Trash2, Download, File, Image, FileArchive, Loader2, X, CheckCircle, AlertCircle, Shield, Share2, Copy, Users, Inbox } from 'lucide-react';
import { Input } from '../components/ui/input';

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const getFileIcon = (contentType) => {
  if (!contentType) return <File className="w-5 h-5" />;
  if (contentType.startsWith('image/')) return <Image className="w-5 h-5" />;
  if (contentType.includes('pdf')) return <FileText className="w-5 h-5" />;
  if (contentType.includes('zip') || contentType.includes('archive')) return <FileArchive className="w-5 h-5" />;
  return <File className="w-5 h-5" />;
};

const getFileColor = (contentType) => {
  if (!contentType) return 'text-slate-400 bg-slate-500/10';
  if (contentType.startsWith('image/')) return 'text-emerald-400 bg-emerald-500/10';
  if (contentType.includes('pdf')) return 'text-rose-400 bg-rose-500/10';
  if (contentType.includes('zip')) return 'text-amber-400 bg-amber-500/10';
  if (contentType.includes('word') || contentType.includes('document')) return 'text-blue-400 bg-blue-500/10';
  return 'text-indigo-400 bg-indigo-500/10';
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [toast, setToast] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [shareModal, setShareModal] = useState(null);
  const [shareCode, setShareCode] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeTab, setActiveTab] = useState('my'); // 'my' | 'shared' | 'all'
  const fileInputRef = useRef(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
    } else {
      setUser(currentUser);
      loadDocuments();
    }
  }, [navigate]);

  const loadDocuments = async () => {
    try {
      const response = await fileService.getMyDocuments();
      setDocuments(response.data);
    } catch (err) {
      showToast('Failed to load documents', 'error');
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleUpload = async (files) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    let successCount = 0;
    for (const file of files) {
      try {
        await fileService.uploadFile(file);
        successCount++;
      } catch (err) {
        showToast(`Failed to upload ${file.name}`, 'error');
      }
    }
    if (successCount > 0) {
      showToast(`${successCount} file${successCount > 1 ? 's' : ''} uploaded successfully`);
      await loadDocuments();
    }
    setIsUploading(false);
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await fileService.deleteDocument(id);
      showToast('Document deleted');
      await loadDocuments();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete document';
      showToast(msg, 'error');
    }
    setDeletingId(null);
  };

  const handleDownload = async (id, fileName) => {
    try {
      await fileService.downloadDocument(id, fileName);
    } catch {
      showToast('Failed to download file', 'error');
    }
  };

  const handleShare = async () => {
    if (!shareCode.trim() || !shareModal) return;
    setIsSharing(true);
    try {
      const response = await fileService.shareDocument(shareModal.docId, shareCode.trim().toUpperCase());
      showToast(response.data.message || 'Document shared successfully');
      setShareModal(null);
      setShareCode('');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to share document';
      showToast(msg, 'error');
    }
    setIsSharing(false);
  };

  const copyShareCode = () => {
    if (!user) return;
    
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(user.shareCode);
    } else {
      // Fallback for HTTP connections (e.g. EC2 IP without SSL)
      const textArea = document.createElement("textarea");
      textArea.value = user.shareCode;
      textArea.style.position = "fixed"; 
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
      } catch (err) {
        console.error('Copy fallback failed', err);
      }
      textArea.remove();
    }
    
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDragOver = useCallback((e) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback((e) => { e.preventDefault(); setIsDragging(false); }, []);
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    handleUpload(e.dataTransfer.files);
  }, []);

  const isOwner = (doc) => {
    return user && doc.uploaderEmail === user.email;
  };

  const ownedDocs = documents.filter(doc => isOwner(doc));
  const sharedDocs = documents.filter(doc => !isOwner(doc));

  // Filter based on active tab, then search
  const getTabDocs = () => {
    switch (activeTab) {
      case 'my': return ownedDocs;
      case 'shared': return sharedDocs;
      default: return documents;
    }
  };

  const filteredDocs = getTabDocs().filter(doc =>
    doc.originalFileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } }
  };

  if (!user) return null;

  const totalSize = documents.reduce((acc, doc) => acc + doc.fileSize, 0);

  const tabs = [
    { key: 'all', label: 'All Files', count: documents.length },
    { key: 'my', label: 'My Files', count: ownedDocs.length },
    { key: 'shared', label: 'Shared With Me', count: sharedDocs.length },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground relative"
         onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
      {/* Background */}
      <div className="fixed top-0 right-0 w-[900px] h-[900px] bg-primary/5 rounded-full blur-[180px] -z-10" />
      <div className="fixed bottom-0 left-0 w-[700px] h-[700px] bg-indigo-500/5 rounded-full blur-[140px] -z-10" />

      {/* Drag overlay */}
      <AnimatePresence>
        {isDragging && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex items-center justify-center">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }}
              className="p-12 rounded-3xl border-2 border-dashed border-primary/50 bg-primary/5 text-center">
              <UploadCloud className="w-16 h-16 text-primary mx-auto mb-4" />
              <p className="text-xl font-semibold">Drop files to upload</p>
              <p className="text-muted-foreground mt-1">PDF, Images, Documents up to 10MB</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }}
            className={`fixed top-6 right-6 z-[200] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border backdrop-blur-lg ${
              toast.type === 'error' ? 'bg-destructive/10 border-destructive/30 text-destructive' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            }`}>
            {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 opacity-60 hover:opacity-100"><X className="w-4 h-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {shareModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => { setShareModal(null); setShareCode(''); }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background border border-border/60 rounded-2xl shadow-2xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Share2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Share Document</h3>
                    <p className="text-xs text-muted-foreground truncate max-w-[250px]">{shareModal.docName}</p>
                  </div>
                </div>
                <button onClick={() => { setShareModal(null); setShareCode(''); }}
                  className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground"><X className="w-5 h-5" /></button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Recipient's Share Code</label>
                  <Input
                    type="text"
                    placeholder="Enter share code (e.g. A3K7BN2X)"
                    value={shareCode}
                    onChange={(e) => setShareCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleShare()}
                    className="bg-accent/30 font-mono tracking-wider uppercase"
                    maxLength={8}
                    autoFocus
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Ask the recipient for their Share Code. They can copy it from their dashboard navbar.
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => { setShareModal(null); setShareCode(''); }}>
                    Cancel
                  </Button>
                  <Button className="flex-1" onClick={handleShare} disabled={!shareCode.trim() || isSharing}>
                    {isSharing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Share2 className="w-4 h-4 mr-2" />}
                    {isSharing ? 'Sharing...' : 'Share'}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar */}
      <nav className="border-b border-border/50 bg-background/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border border-primary/30">
                <FileLock2 className="w-5 h-5 text-primary" />
              </div>
              <span className="font-bold text-xl tracking-tight">DocPortal</span>
            </div>
            <div className="flex items-center space-x-3">
              {/* Copy Share Code Button */}
              <button onClick={copyShareCode}
                className="hidden md:flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg border border-border/50 bg-accent/30 hover:bg-accent/60 transition-colors text-muted-foreground hover:text-foreground"
                title="Click to copy your Share Code for sharing">
                <Users className="w-3.5 h-3.5" />
                <span>Code: <span className="font-mono font-semibold text-foreground tracking-wider">{user.shareCode}</span></span>
                {copiedCode ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              
              <div className="hidden md:flex items-center space-x-3">
                <span className="text-sm text-muted-foreground">
                  Welcome, <span className="text-foreground font-medium">{user.name}</span>
                </span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                  user.role === 'ADMIN' 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                    : 'bg-primary/10 text-primary border-primary/20'
                }`}>
                  {user.role === 'ADMIN' && <Shield className="w-3 h-3 inline mr-1" />}
                  {user.role}
                </span>
              </div>
              {user.role === 'ADMIN' && (
                <Button variant="outline" size="sm" onClick={() => navigate('/admin')}
                  className="text-amber-400 border-amber-500/30 hover:bg-amber-500/10">
                  <Shield className="w-4 h-4 mr-1.5" /> Admin Panel
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Card className="bg-background/60 backdrop-blur-sm border-border/50">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Total Files</p>
                <p className="text-3xl font-bold mt-1">{documents.length}</p>
              </CardContent>
            </Card>
            <Card className="bg-background/60 backdrop-blur-sm border-border/50">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">My Files</p>
                <p className="text-3xl font-bold mt-1">{ownedDocs.length}</p>
              </CardContent>
            </Card>
            <Card className={`bg-background/60 backdrop-blur-sm border-border/50 cursor-pointer transition-all hover:border-cyan-500/40 ${activeTab === 'shared' ? 'ring-1 ring-cyan-500/30' : ''}`}
              onClick={() => setActiveTab('shared')}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Shared With Me</p>
                    <p className="text-3xl font-bold mt-1 text-cyan-400">{sharedDocs.length}</p>
                  </div>
                  {sharedDocs.length > 0 && (
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                      <Inbox className="w-5 h-5 text-cyan-400" />
                    </div>
                  )}
                </div>
                {sharedDocs.length > 0 && (
                  <p className="text-xs text-cyan-400/70 mt-2">Click to view shared files →</p>
                )}
              </CardContent>
            </Card>
            <Card className="bg-background/60 backdrop-blur-sm border-border/50">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Storage Used</p>
                <p className="text-3xl font-bold mt-1">{formatFileSize(totalSize)}</p>
              </CardContent>
            </Card>
          </div>

          {/* Header, Tabs & Search */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Your Vault</h1>
                <p className="text-muted-foreground mt-1">Manage and secure your documents.</p>
              </div>
              <div className="flex w-full md:w-auto items-center space-x-2">
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9 bg-background/50" placeholder="Search documents..."
                    value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <input ref={fileInputRef} type="file" multiple className="hidden"
                  onChange={(e) => { handleUpload(e.target.files); e.target.value = ''; }} />
                <Button className="shrink-0 group" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                  {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UploadCloud className="w-4 h-4 mr-2 transition-transform group-hover:-translate-y-1" />}
                  {isUploading ? 'Uploading...' : 'Upload'}
                </Button>
              </div>
            </div>

            {/* Tab Switcher */}
            <div className="flex gap-1 p-1 bg-accent/20 rounded-xl w-fit border border-border/40">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                    activeTab === tab.key
                      ? tab.key === 'shared'
                        ? 'bg-cyan-500/15 text-cyan-400 shadow-sm border-cyan-500/20'
                        : 'bg-background text-foreground shadow-sm border-border/50'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent/30 border-transparent'
                  }`}
                >
                  {tab.key === 'shared' && <Inbox className="w-3.5 h-3.5" />}
                  {tab.key === 'my' && <FileLock2 className="w-3.5 h-3.5" />}
                  {tab.key === 'all' && <FileText className="w-3.5 h-3.5" />}
                  {tab.label}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.key
                      ? tab.key === 'shared' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-primary/10 text-primary'
                      : 'bg-accent/40 text-muted-foreground'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Document Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

            {/* Document Cards */}
              {filteredDocs.map((doc) => {
                const owned = isOwner(doc);
                return (
                  <div key={doc.id}
                    className="transform transition-transform duration-200 hover:-translate-y-1">
                    <Card className={`h-full overflow-hidden flex flex-col hover:shadow-xl transition-all border-border/50 bg-background/60 backdrop-blur-sm group ${
                      !owned ? 'border-l-2 border-l-cyan-500/40' : ''
                    }`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getFileColor(doc.contentType)}`}>
                            {getFileIcon(doc.contentType)}
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleDownload(doc.id, doc.originalFileName)}
                              className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-primary transition-colors" title="Download">
                              <Download className="w-4 h-4" />
                            </button>
                            {owned && (
                              <button onClick={() => setShareModal({ docId: doc.id, docName: doc.originalFileName })}
                                className="p-1.5 rounded-lg hover:bg-cyan-500/10 text-muted-foreground hover:text-cyan-400 transition-colors" title="Share">
                                <Share2 className="w-4 h-4" />
                              </button>
                            )}
                            {owned && (
                              <button onClick={() => handleDelete(doc.id)} disabled={deletingId === doc.id}
                                className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Delete">
                                {deletingId === doc.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                              </button>
                            )}
                          </div>
                        </div>
                        {/* Shared badge */}
                        {!owned && (
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                              <Share2 className="w-2.5 h-2.5" />
                              Shared by {doc.uploaderName}
                            </span>
                          </div>
                        )}
                        <CardTitle className="text-sm font-medium mt-2 truncate" title={doc.originalFileName}>
                          {doc.originalFileName}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="mt-auto">
                        <div className="flex justify-between items-center text-xs text-muted-foreground pt-3 border-t border-border/50">
                          <span>{formatFileSize(doc.fileSize)}</span>
                          <span>{formatDate(doc.uploadedAt)}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
          </div>

          {/* Empty States */}
          {activeTab === 'shared' && sharedDocs.length === 0 && (
            <motion.div variants={itemVariants} className="text-center py-16">
              <div className="w-20 h-20 rounded-3xl bg-cyan-500/10 flex items-center justify-center mx-auto mb-5">
                <Inbox className="w-10 h-10 text-cyan-500/60" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No shared documents yet</h3>
              <p className="text-muted-foreground mb-2 max-w-md mx-auto">
                When someone shares a file with you using your Share Code, it will appear here.
              </p>
              <div className="flex items-center justify-center gap-2 mt-4">
                <span className="text-sm text-muted-foreground">Your Share Code:</span>
                <button onClick={copyShareCode}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/40 border border-border/50 font-mono font-semibold text-sm tracking-wider hover:bg-accent/60 transition-colors">
                  {user.shareCode}
                  {copiedCode ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab !== 'shared' && documents.length === 0 && !isUploading && (
            <motion.div variants={itemVariants} className="text-center py-16">
              <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <FileText className="w-10 h-10 text-primary/60" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No documents yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Upload your first document to get started. Drag & drop files anywhere or use the upload button.
              </p>
              <Button onClick={() => fileInputRef.current?.click()} size="lg">
                <UploadCloud className="w-5 h-5 mr-2" /> Upload Your First File
              </Button>
            </motion.div>
          )}

          {filteredDocs.length === 0 && getTabDocs().length > 0 && searchQuery && (
            <motion.div variants={itemVariants} className="text-center py-12">
              <Search className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-1">No results found</h3>
              <p className="text-muted-foreground text-sm">Try a different search term.</p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
