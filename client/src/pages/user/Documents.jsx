import { useState, useEffect } from 'react';
import { getDocuments, uploadDocument, downloadDocument, deleteDocument, getApplications } from '../../services/api';
import { formatDate, formatFileSize } from '../../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlineUpload,
  HiOutlineDownload,
  HiOutlineTrash,
  HiOutlineDocumentText,
  HiOutlinePhotograph,
  HiOutlineDocument,
} from 'react-icons/hi';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [uploadData, setUploadData] = useState({ file: null, category: 'resume', applicationId: '' });
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    fetchDocuments();
  }, [category]);

  useEffect(() => {
    if (showUpload && applications.length === 0) {
      getApplications().then(({ data }) => setApplications(data.applications || [])).catch(() => {});
    }
  }, [showUpload]);

  const fetchDocuments = async () => {
    try {
      const { data } = await getDocuments({ category });
      setDocuments(data);
    } catch (err) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadData.file) {
      toast.error('Please select a document.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadData.file);
      formData.append('category', uploadData.category);
      if (uploadData.applicationId) {
        formData.append('applicationId', uploadData.applicationId);
      }

      await uploadDocument(formData);
      toast.success('Document uploaded successfully');
      setShowUpload(false);
      setUploadData({ file: null, category: 'resume', applicationId: '' });
      fetchDocuments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const response = await downloadDocument(doc._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download started');
    } catch (err) {
      toast.error('Download failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await deleteDocument(id);
      toast.success('Document deleted');
      fetchDocuments();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const getDocIcon = (type) => {
    if (type?.includes('pdf') || type?.includes('word') || type?.includes('document')) {
      return <HiOutlineDocumentText className="w-8 h-8" />;
    }
    if (type?.includes('image')) {
      return <HiOutlinePhotograph className="w-8 h-8" />;
    }
    return <HiOutlineDocument className="w-8 h-8" />;
  };

  const getCategoryColor = (cat) => {
    const colors = {
      resume: 'bg-blue-100 text-blue-600',
      'cover-letter': 'bg-purple-100 text-purple-600',
      'job-description': 'bg-green-100 text-green-600',
      other: 'bg-[var(--color-surface-tertiary)] text-[var(--color-text-secondary)]',
    };
    return colors[cat] || colors.other;
  };

  const categories = ['all', 'resume', 'cover-letter', 'job-description', 'other'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text)]">Documents</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">Manage your resumes, cover letters, and more</p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="btn-primary flex items-center gap-2 shrink-0"
        >
          <HiOutlineUpload className="w-5 h-5" />
          <span className="hidden sm:inline">Upload Document</span>
          <span className="sm:hidden">Upload</span>
        </button>
      </div>

      {/* Upload Form */}
      {showUpload && (
        <div className="bg-[var(--color-surface)] rounded-2xl p-4 sm:p-6 border border-[var(--color-border-light)] card-shadow slide-in">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-4">Upload Document</h3>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="border-2 border-dashed border-[var(--color-border)] rounded-xl p-4 sm:p-8 text-center hover:border-primary-200 transition-colors">
              <input
                type="file"
                onChange={(e) => setUploadData({ ...uploadData, file: e.target.files[0] })}
                className="hidden"
                id="fileInput"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
              />
              <label htmlFor="fileInput" className="cursor-pointer">
                <HiOutlineUpload className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-3" />
                <p className="text-sm text-[var(--color-text-muted)]">
                  {uploadData.file ? (
                    <span className="text-primary font-medium">{uploadData.file.name}</span>
                  ) : (
                    <>
                      Click to upload or drag and drop<br />
                      <span className="text-xs text-[var(--color-text-muted)]">PDF, DOC, DOCX, JPG, PNG, TXT (max 5MB)</span>
                    </>
                  )}
                </p>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">Category</label>
                <select
                  value={uploadData.category}
                  onChange={(e) => setUploadData({ ...uploadData, category: e.target.value })}
                  className="input-field"
                >
                  <option value="resume">Resume</option>
                  <option value="cover-letter">Cover Letter</option>
                  <option value="job-description">Job Description</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                  Link to Application <span className="text-[var(--color-text-muted)] font-normal">(optional)</span>
                </label>
                <select
                  value={uploadData.applicationId}
                  onChange={(e) => setUploadData({ ...uploadData, applicationId: e.target.value })}
                  className="input-field"
                >
                  <option value="">None</option>
                  {applications.map((app) => (
                    <option key={app._id} value={app._id}>
                      {app.company} - {app.position}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button type="submit" disabled={uploading} className="btn-primary disabled:opacity-60">
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
              <button type="button" onClick={() => setShowUpload(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              category === cat
                ? 'gradient-bg-2 text-white shadow-md'
                : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-secondary)] border border-[var(--color-border)]'
            }`}
          >
            {cat === 'all' ? 'All' : cat.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </button>
        ))}
      </div>

      {/* Documents Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
        </div>
      ) : documents.length === 0 ? (
        <div className="bg-[var(--color-surface)] rounded-2xl p-16 border border-[var(--color-border-light)] card-shadow text-center">
          <HiOutlineDocumentText className="w-16 h-16 text-[var(--color-text-muted)] mx-auto mb-4" />
          <p className="text-lg font-medium text-[var(--color-text-muted)]">No documents found</p>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">Upload your first document to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <div
              key={doc._id}
              className="bg-[var(--color-surface)] rounded-2xl p-5 border border-[var(--color-border-light)] card-shadow hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${getCategoryColor(doc.category)}`}>
                  {getDocIcon(doc.fileType)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--color-text)] truncate" title={doc.originalName}>
                    {doc.originalName}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">
                    {formatFileSize(doc.fileSize)} &bull; {formatDate(doc.createdAt)}
                  </p>
                  <span className={`badge mt-2 text-xs ${getCategoryColor(doc.category)}`}>
                    {doc.category.replace('-', ' ')}
                  </span>
                  {doc.application && (
                    <p className="text-xs text-[var(--color-text-muted)] mt-1">
                      Linked to: {doc.application.company} - {doc.application.position}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[var(--color-border-light)]">
                <button
                  onClick={() => handleDownload(doc)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-primary-50 text-primary text-sm font-medium hover:bg-primary-100 transition-colors"
                >
                  <HiOutlineDownload className="w-4 h-4" />
                  Download
                </button>
                <button
                  onClick={() => handleDelete(doc._id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                >
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Documents;
