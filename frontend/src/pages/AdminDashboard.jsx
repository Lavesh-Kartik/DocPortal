import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import adminService from '../services/adminService';
import fileService from '../services/fileService';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { FileLock2, LogOut, Users, FileText, Shield, ArrowLeft, Trash2, UserCog, ChevronDown, Download, Loader2, AlertCircle, CheckCircle, X, BarChart3 } from 'lucide-react';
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
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);
  const [loadingAction, setLoadingAction] = useState(null);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    setUser(currentUser);
    loadData();
  }, [navigate]);

  const loadData = async () => {
    try {
      const [statsRes, usersRes, docsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getAllUsers(),
        adminService.getAllDocuments(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setDocuments(docsRes.data);
    } catch (err) {
      showToast('Failed to load admin data', 'error');
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their documents? This cannot be undone.')) return;
    setLoadingAction(`delete-user-${id}`);
    try {
      await adminService.deleteUser(id);
      showToast('User deleted successfully');
      await loadData();
    } catch (err) {
      showToast('Failed to delete user', 'error');
    }
    setLoadingAction(null);
  };

  const handleRoleChange = async (id, newRole) => {
    setLoadingAction(`role-${id}`);
    setRoleDropdownOpen(null);
    try {
      await adminService.updateUserRole(id, newRole);
      showToast(`Role updated to ${newRole}`);
      await loadData();
    } catch (err) {
      showToast('Failed to update role', 'error');
    }
    setLoadingAction(null);
  };

  const handleDownload = async (id, fileName) => {
    try {
      await fileService.downloadDocument(id, fileName);
    } catch {
      showToast('Download failed', 'error');
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
  const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

  if (!user) return null;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'documents', label: 'Documents', icon: FileText },
  ];

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDocs = documents.filter(d =>
    d.originalFileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.uploaderName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      {/* Background */}
      <div className="fixed top-0 right-0 w-[900px] h-[900px] bg-amber-500/5 rounded-full blur-[180px] -z-10" />
      <div className="fixed bottom-0 left-0 w-[700px] h-[700px] bg-orange-500/5 rounded-full blur-[140px] -z-10" />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }}
            className={`fixed top-6 right-6 z-[200] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border backdrop-blur-lg ${
              toast.type === 'error' ? 'bg-destructive/10 border-destructive/30 text-destructive' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            }`}>
            {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
            <button onClick={() => setToast(null)}><X className="w-4 h-4 opacity-60 hover:opacity-100" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar */}
      <nav className="border-b border-border/50 bg-background/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/30 to-orange-500/10 flex items-center justify-center border border-amber-500/30">
                <Shield className="w-5 h-5 text-amber-400" />
              </div>
              <span className="font-bold text-xl tracking-tight">Admin Panel</span>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
                <ArrowLeft className="w-4 h-4 mr-1.5" /> Dashboard
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Tab Navigation */}
      <div className="border-b border-border/50 bg-background/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 py-2">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSearchQuery(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                }`}>
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div variants={containerVariants} initial="hidden" animate="show" key={activeTab} className="space-y-6">

          {/* ========== OVERVIEW TAB ========== */}
          {activeTab === 'overview' && (
            <>
              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: stats.totalUsers || 0, icon: Users, color: 'text-blue-400 bg-blue-500/10' },
                  { label: 'Admins', value: stats.totalAdmins || 0, icon: Shield, color: 'text-amber-400 bg-amber-500/10' },
                  { label: 'Regular Users', value: stats.totalRegularUsers || 0, icon: UserCog, color: 'text-emerald-400 bg-emerald-500/10' },
                  { label: 'Total Documents', value: stats.totalDocuments || 0, icon: FileText, color: 'text-rose-400 bg-rose-500/10' },
                ].map((stat, i) => (
                  <motion.div key={i} variants={itemVariants} whileHover={{ y: -4 }}>
                    <Card className="bg-background/60 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">{stat.label}</p>
                            <p className="text-3xl font-bold mt-1">{stat.value}</p>
                          </div>
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${stat.color}`}>
                            <stat.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>

              {/* Recent Users */}
              <motion.div variants={itemVariants}>
                <Card className="bg-background/60 backdrop-blur-sm border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Recent Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {users.slice(0, 5).map(u => (
                        <div key={u.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{u.name}</p>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground">{u.documentCount} files</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              u.role === 'ADMIN' ? 'bg-amber-500/10 text-amber-400' : 'bg-primary/10 text-primary'
                            }`}>{u.role}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}

          {/* ========== USERS TAB ========== */}
          {activeTab === 'users' && (
            <>
              <motion.div variants={itemVariants} className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">User Management</h2>
                <Input className="w-64 bg-background/50" placeholder="Search users..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="bg-background/60 backdrop-blur-sm border-border/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border/50">
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">User</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Files</th>
                          <th className="text-right px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map(u => (
                          <tr key={u.id} className="border-b border-border/30 hover:bg-accent/30 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                                  {u.name.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-medium text-sm">{u.name}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-muted-foreground">{u.email}</td>
                            <td className="px-6 py-4">
                              <div className="relative">
                                <button onClick={() => setRoleDropdownOpen(roleDropdownOpen === u.id ? null : u.id)}
                                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                                    u.role === 'ADMIN' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-primary/10 text-primary border-primary/20'
                                  }`}>
                                  {loadingAction === `role-${u.id}` ? <Loader2 className="w-3 h-3 animate-spin" /> : u.role}
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                                {roleDropdownOpen === u.id && (
                                  <div className="absolute top-full mt-1 left-0 bg-background border border-border rounded-lg shadow-xl py-1 z-50 min-w-[120px]">
                                    {['USER', 'ADMIN'].map(role => (
                                      <button key={role} onClick={() => handleRoleChange(u.id, role)}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-accent/50 transition-colors ${u.role === role ? 'text-primary font-medium' : 'text-foreground'}`}>
                                        {role}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm">{u.documentCount}</td>
                            <td className="px-6 py-4 text-right">
                              <Button variant="ghost" size="sm"
                                className="text-destructive hover:bg-destructive/10"
                                onClick={() => handleDeleteUser(u.id)}
                                disabled={loadingAction === `delete-user-${u.id}` || u.id === user.id}>
                                {loadingAction === `delete-user-${u.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {filteredUsers.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
                      <p>No users found</p>
                    </div>
                  )}
                </Card>
              </motion.div>
            </>
          )}

          {/* ========== DOCUMENTS TAB ========== */}
          {activeTab === 'documents' && (
            <>
              <motion.div variants={itemVariants} className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">All Documents</h2>
                <Input className="w-64 bg-background/50" placeholder="Search documents..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="bg-background/60 backdrop-blur-sm border-border/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border/50">
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">File Name</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Uploaded By</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Size</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                          <th className="text-right px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDocs.map(doc => (
                          <tr key={doc.id} className="border-b border-border/30 hover:bg-accent/30 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <FileText className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm font-medium truncate max-w-[200px]" title={doc.originalFileName}>
                                  {doc.originalFileName}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <p className="text-sm font-medium">{doc.uploaderName}</p>
                                <p className="text-xs text-muted-foreground">{doc.uploaderEmail}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs text-muted-foreground">{doc.contentType?.split('/')[1]?.toUpperCase() || '—'}</td>
                            <td className="px-6 py-4 text-sm">{formatFileSize(doc.fileSize)}</td>
                            <td className="px-6 py-4 text-xs text-muted-foreground">{formatDate(doc.uploadedAt)}</td>
                            <td className="px-6 py-4 text-right">
                              <button onClick={() => handleDownload(doc.id, doc.originalFileName)}
                                className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-primary transition-colors">
                                <Download className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {filteredDocs.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
                      <p>No documents found</p>
                    </div>
                  )}
                </Card>
              </motion.div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}
