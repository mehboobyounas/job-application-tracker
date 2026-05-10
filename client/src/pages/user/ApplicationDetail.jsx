import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getApplication,
  deleteApplication,
  addReminder,
  toggleReminder,
  deleteReminder,
  uploadDocument,
  downloadDocument,
  deleteDocument,
} from '../../services/api';
import { getStatusBadgeClass, getStatusColor, formatDate, formatFileSize } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { useRef } from 'react';
import {
  HiOutlineArrowLeft,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineExternalLink,
  HiOutlineClock,
  HiOutlinePlus,
  HiOutlineCheck,
  HiOutlineX,
  HiOutlineDocumentText,
  HiOutlineDownload,
  HiOutlineUpload,
} from 'react-icons/hi';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [reminderData, setReminderData] = useState({
    title: '',
    date: '',
    type: 'other',
  });
  const [docUploading, setDocUploading] = useState(false);
  const docInputRef = useRef(null);

  useEffect(() => {
    fetchApp();
  }, [id]);

  const fetchApp = async () => {
    try {
      const { data } = await getApplication(id);
      setApp(data);
    } catch (err) {
      toast.error('Application not found');
      navigate('/applications');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this application?')) return;
    try {
      await deleteApplication(id);
      toast.success('Application deleted successfully');
      navigate('/applications');
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!reminderData.title || !reminderData.date) {
      toast.error('Please fill in reminder details');
      return;
    }
    try {
      const { data } = await addReminder(id, reminderData);
      setApp(data);
      setShowReminderForm(false);
      setReminderData({ title: '', date: '', type: 'other' });
      toast.success('Reminder added!');
    } catch (err) {
      toast.error('Failed to add reminder');
    }
  };

  const handleToggleReminder = async (remId) => {
    try {
      const { data } = await toggleReminder(id, remId);
      setApp(data);
    } catch (err) {
      toast.error('Failed to update reminder');
    }
  };

  const handleDeleteReminder = async (remId) => {
    try {
      const { data } = await deleteReminder(id, remId);
      setApp(data);
      toast.success('Reminder deleted');
    } catch (err) {
      toast.error('Failed to delete reminder');
    }
  };

  const handleDocUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setDocUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'other');
      formData.append('applicationId', id);

      await uploadDocument(formData);
      toast.success('Document uploaded');
      fetchApp();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setDocUploading(false);
      e.target.value = '';
    }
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
      toast.success('Document removed');
      fetchApp();
    } catch (err) {
      toast.error('Failed to remove document');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!app) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/applications')}
        className="flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-6 transition-colors"
      >
        <HiOutlineArrowLeft className="w-5 h-5" />
        Back to Applications
      </button>

      {/* Header Card */}
      <div className="bg-[var(--color-surface)] rounded-2xl p-8 border border-[var(--color-border-light)] card-shadow mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center text-primary font-bold text-2xl">
              {app.company?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[var(--color-text)]">{app.position}</h1>
              <p className="text-lg text-[var(--color-text-muted)] mt-1">{app.company}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                  {app.status}
                </span>
                <span className="text-sm text-[var(--color-text-muted)]">
                  Applied {formatDate(app.dateApplied)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {app.jobLink && (
              <a
                href={app.jobLink}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                title="Open Job Link"
              >
                <HiOutlineExternalLink className="w-5 h-5" />
              </a>
            )}
            <button
              onClick={() => navigate(`/applications/${id}/edit`)}
              className="p-2 rounded-lg hover:bg-amber-50 text-amber-600 transition-colors"
              title="Edit"
            >
              <HiOutlinePencil className="w-5 h-5" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
              title="Delete"
            >
              <HiOutlineTrash className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Progress */}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            {['Applied', 'Screening', 'Interview', 'Offer'].map((status, i) => {
              const statuses = ['Applied', 'Screening', 'Interview', 'Offer'];
              const currentIndex = statuses.indexOf(app.status);
              const isActive = i <= currentIndex && app.status !== 'Rejected';
              const isRejected = app.status === 'Rejected';

              return (
                <div key={status} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                        isRejected
                          ? 'bg-red-100 text-red-500'
                          : isActive
                          ? 'gradient-bg-2 text-white'
                          : 'bg-[var(--color-surface-tertiary)] text-[var(--color-text-muted)]'
                      }`}
                    >
                      {isActive && !isRejected ? (
                        <HiOutlineCheck className="w-5 h-5" />
                      ) : (
                        i + 1
                      )}
                    </div>
                    <p
                      className={`text-xs mt-2 font-medium ${
                        isActive && !isRejected ? 'text-primary' : 'text-[var(--color-text-muted)]'
                      }`}
                    >
                      {status}
                    </p>
                  </div>
                  {i < 3 && (
                    <div
                      className={`flex-1 h-1 mx-2 rounded-full ${
                        i < currentIndex && !isRejected
                          ? 'gradient-bg-2'
                          : 'bg-[var(--color-surface-tertiary)]'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Details */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-4">Details</h3>
          <div className="space-y-4">
            {app.jobLink && (
              <div>
                <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Job Link</p>
                <a
                  href={app.jobLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline break-all"
                >
                  {app.jobLink}
                </a>
              </div>
            )}
            {(app.contact?.name || app.contact?.email || app.contact?.phone) && (
              <div>
                <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Contact</p>
                {app.contact.name && (
                  <p className="text-sm text-[var(--color-text-secondary)]">{app.contact.name}</p>
                )}
                {app.contact.email && (
                  <p className="text-sm text-[var(--color-text-muted)]">{app.contact.email}</p>
                )}
                {app.contact.phone && (
                  <p className="text-sm text-[var(--color-text-muted)]">{app.contact.phone}</p>
                )}
              </div>
            )}
            {app.notes && (
              <div>
                <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Notes</p>
                <p className="text-sm text-[var(--color-text-secondary)] whitespace-pre-wrap mt-1">{app.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Reminders */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[var(--color-text)]">Reminders</h3>
            <button
              onClick={() => setShowReminderForm(!showReminderForm)}
              className="p-2 rounded-lg hover:bg-primary-50 text-primary transition-colors"
            >
              {showReminderForm ? (
                <HiOutlineX className="w-5 h-5" />
              ) : (
                <HiOutlinePlus className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Add Reminder Form */}
          {showReminderForm && (
            <form onSubmit={handleAddReminder} className="mb-4 p-4 bg-[var(--color-surface-secondary)] rounded-xl space-y-3">
              <input
                type="text"
                placeholder="Reminder title"
                value={reminderData.title}
                onChange={(e) => setReminderData({ ...reminderData, title: e.target.value })}
                className="input-field"
              />
              <input
                type="datetime-local"
                value={reminderData.date}
                onChange={(e) => setReminderData({ ...reminderData, date: e.target.value })}
                className="input-field"
              />
              <select
                value={reminderData.type}
                onChange={(e) => setReminderData({ ...reminderData, type: e.target.value })}
                className="input-field"
              >
                <option value="interview">Interview</option>
                <option value="deadline">Deadline</option>
                <option value="follow-up">Follow-up</option>
                <option value="other">Other</option>
              </select>
              <button type="submit" className="btn-primary text-sm">
                Add Reminder
              </button>
            </form>
          )}

          {/* Reminder List */}
          {(app.reminders || []).length > 0 ? (
            <div className="space-y-3">
              {app.reminders.map((rem) => (
                <div
                  key={rem._id}
                  className={`flex items-start gap-3 p-3 rounded-xl border ${
                    rem.isCompleted ? 'bg-[var(--color-surface-secondary)] border-[var(--color-border-light)]' : 'bg-amber-50 border-amber-100'
                  }`}
                >
                  <button
                    onClick={() => handleToggleReminder(rem._id)}
                    className={`w-5 h-5 mt-0.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      rem.isCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-[var(--color-text-muted)] hover:border-primary'
                    }`}
                  >
                    {rem.isCompleted && <HiOutlineCheck className="w-3 h-3" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        rem.isCompleted ? 'text-[var(--color-text-muted)] line-through' : 'text-[var(--color-text-secondary)]'
                      }`}
                    >
                      {rem.title}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      {formatDate(rem.date)} - {rem.type}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteReminder(rem._id)}
                    className="text-[var(--color-text-muted)] hover:text-red-500 transition-colors"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--color-text-muted)] text-center py-8">No reminders set</p>
          )}
        </div>
      </div>

      {/* Documents Section */}
      <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-[var(--color-text)]">Documents</h3>
          <div>
            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
              onChange={handleDocUpload}
              className="hidden"
            />
            <button
              onClick={() => docInputRef.current?.click()}
              disabled={docUploading}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary-50 transition-colors disabled:opacity-60"
            >
              <HiOutlineUpload className="w-4 h-4" />
              {docUploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>

        {(app.documents || []).length > 0 ? (
          <div className="space-y-3">
            {app.documents.map((doc) => (
              <div
                key={doc._id}
                className="flex items-center gap-4 p-4 rounded-xl border border-[var(--color-border-light)] hover:bg-[var(--color-surface-secondary)] transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary shrink-0">
                  <HiOutlineDocumentText className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-text)] truncate">{doc.originalName}</p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    {formatFileSize(doc.fileSize)} &bull; {doc.category?.replace('-', ' ')} &bull; {formatDate(doc.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleDocDownload(doc)}
                    className="p-2 rounded-lg hover:bg-primary-50 text-primary transition-colors"
                    title="Download"
                  >
                    <HiOutlineDownload className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDocDelete(doc._id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    title="Delete"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--color-text-muted)] text-center py-8">
            No documents attached. Upload files to link them to this application.
          </p>
        )}
      </div>
    </div>
  );
};

export default ApplicationDetail;
