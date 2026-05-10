import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createApplication,
  getApplication,
  updateApplication,
  uploadDocument,
  downloadDocument,
  deleteDocument,
} from '../../services/api';
import { formatFileSize } from '../../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowLeft,
  HiOutlineDocumentText,
  HiOutlineDownload,
  HiOutlineTrash,
  HiOutlinePlus,
} from 'react-icons/hi';

const ApplicationForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const docInputRef = useRef(null);

  // Queued files for new applications (uploaded after create)
  const [pendingFiles, setPendingFiles] = useState([]);
  // Existing documents for edit mode
  const [existingDocs, setExistingDocs] = useState([]);

  const [formData, setFormData] = useState({
    company: '',
    position: '',
    jobLink: '',
    dateApplied: new Date().toISOString().split('T')[0],
    status: 'Applied',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    notes: '',
  });

  useEffect(() => {
    if (isEdit) {
      fetchApplication();
    }
  }, [id]);

  const fetchApplication = async () => {
    try {
      const { data } = await getApplication(id);
      setFormData({
        company: data.company || '',
        position: data.position || '',
        jobLink: data.jobLink || '',
        dateApplied: data.dateApplied
          ? new Date(data.dateApplied).toISOString().split('T')[0]
          : '',
        status: data.status || 'Applied',
        contactName: data.contact?.name || '',
        contactEmail: data.contact?.email || '',
        contactPhone: data.contact?.phone || '',
        notes: data.notes || '',
      });
      setExistingDocs(data.documents || []);
    } catch (err) {
      toast.error('Failed to load application');
      navigate('/applications');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddFiles = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const validFiles = files.filter((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 5MB limit`);
        return false;
      }
      return true;
    });

    if (isEdit) {
      // In edit mode, upload immediately
      validFiles.forEach((file) => uploadFileToApp(file));
    } else {
      // In create mode, queue files
      setPendingFiles((prev) => [...prev, ...validFiles]);
    }
    e.target.value = '';
  };

  const uploadFileToApp = async (file) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', 'other');
      fd.append('applicationId', id);
      await uploadDocument(fd);
      // Re-fetch to get updated documents list
      const { data } = await getApplication(id);
      setExistingDocs(data.documents || []);
      toast.success(`${file.name} uploaded`);
    } catch (err) {
      toast.error(`Failed to upload ${file.name}`);
    }
  };

  const handleRemovePending = (index) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDocDownload = async (doc) => {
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
    } catch (err) {
      toast.error('Download failed');
    }
  };

  const handleDocDelete = async (docId) => {
    if (!window.confirm('Remove this document?')) return;
    try {
      await deleteDocument(docId);
      setExistingDocs((prev) => prev.filter((d) => d._id !== docId));
      toast.success('Document removed');
    } catch (err) {
      toast.error('Failed to remove document');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.company || !formData.position) {
      toast.error('Fields cannot be empty.');
      return;
    }

    if (formData.jobLink && !/^https?:\/\/.+/.test(formData.jobLink)) {
      toast.error('Enter a valid job link.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        company: formData.company,
        position: formData.position,
        jobLink: formData.jobLink,
        dateApplied: formData.dateApplied,
        status: formData.status,
        contact: {
          name: formData.contactName,
          email: formData.contactEmail,
          phone: formData.contactPhone,
        },
        notes: formData.notes,
      };

      if (isEdit) {
        await updateApplication(id, payload);
        toast.success('Application updated successfully');
        navigate('/applications');
      } else {
        const { data } = await createApplication(payload);
        // Upload queued files linked to the new application
        if (pendingFiles.length > 0) {
          const uploadPromises = pendingFiles.map((file) => {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('category', 'other');
            fd.append('applicationId', data._id);
            return uploadDocument(fd);
          });
          await Promise.all(uploadPromises);
          toast.success('Application added with documents');
        } else {
          toast.success('Application added successfully');
        }
        navigate('/applications');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save application');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const statuses = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => navigate('/applications')}
        className="flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-6 transition-colors"
      >
        <HiOutlineArrowLeft className="w-5 h-5" />
        Back to Applications
      </button>

      <div className="bg-[var(--color-surface)] rounded-2xl p-4 sm:p-6 md:p-8 border border-[var(--color-border-light)] card-shadow">
        <h2 className="text-2xl font-bold text-[var(--color-text)] mb-2">
          {isEdit ? 'Edit Application' : 'Add New Application'}
        </h2>
        <p className="text-[var(--color-text-muted)] mb-8">
          {isEdit ? 'Update your application details' : 'Enter the details of your job application'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Company & Position */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                Company Name *
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g., Google"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                Position *
              </label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                placeholder="e.g., Frontend Developer"
                className="input-field"
              />
            </div>
          </div>

          {/* Job Link & Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                Job Link
              </label>
              <input
                type="url"
                name="jobLink"
                value={formData.jobLink}
                onChange={handleChange}
                placeholder="https://..."
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                Date Applied
              </label>
              <input
                type="date"
                name="dateApplied"
                value={formData.dateApplied}
                onChange={handleChange}
                className="input-field"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
              Application Status
            </label>
            <div className="flex flex-wrap gap-3">
              {statuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFormData({ ...formData, status })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.status === status
                      ? 'gradient-bg-2 text-white shadow-md'
                      : 'bg-[var(--color-surface-tertiary)] text-[var(--color-text-secondary)] hover:bg-gray-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-3">
              Contact Information
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <input
                type="text"
                name="contactName"
                value={formData.contactName}
                onChange={handleChange}
                placeholder="Contact Name"
                className="input-field"
              />
              <input
                type="email"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                placeholder="Contact Email"
                className="input-field"
              />
              <input
                type="text"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="Contact Phone"
                className="input-field"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={4}
              placeholder="Add any notes about this application..."
              className="input-field resize-none"
            />
          </div>

          {/* Documents */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-[var(--color-text-secondary)]">
                Documents <span className="text-[var(--color-text-muted)] font-normal">(optional)</span>
              </label>
              <div>
                <input
                  ref={docInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                  onChange={handleAddFiles}
                  multiple
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-primary hover:bg-primary-50 transition-colors"
                >
                  <HiOutlinePlus className="w-4 h-4" />
                  Attach Files
                </button>
              </div>
            </div>

            {/* Existing documents (edit mode) */}
            {existingDocs.length > 0 && (
              <div className="space-y-2 mb-3">
                {existingDocs.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[var(--color-border-light)] bg-[var(--color-surface-secondary)]"
                  >
                    <HiOutlineDocumentText className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[var(--color-text)] truncate">{doc.originalName}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{formatFileSize(doc.fileSize)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDocDownload(doc)}
                      className="p-1.5 rounded-lg hover:bg-primary-50 text-primary transition-colors"
                    >
                      <HiOutlineDownload className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDocDelete(doc._id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Pending files (create mode) */}
            {pendingFiles.length > 0 && (
              <div className="space-y-2">
                {pendingFiles.map((file, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-primary-200 bg-primary-50/30"
                  >
                    <HiOutlineDocumentText className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[var(--color-text)] truncate">{file.name}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{formatFileSize(file.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePending(i)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {existingDocs.length === 0 && pendingFiles.length === 0 && (
              <p className="text-sm text-[var(--color-text-muted)] text-center py-4 border border-dashed border-[var(--color-border)] rounded-xl">
                Attach resumes, cover letters, or other documents
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isEdit ? (
                'Save Changes'
              ) : (
                'Save Application'
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/applications')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationForm;
