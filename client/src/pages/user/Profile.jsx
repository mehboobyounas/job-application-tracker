import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getMe, updateProfile, uploadAvatar, deleteAvatar, uploadCoverPhoto, deleteCoverPhoto } from '../../services/api';
import { getInitials, getImageUrl } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlinePencil, HiOutlineCamera, HiOutlineTrash } from 'react-icons/hi';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    careerPreferences: '',
    password: '',
  });

  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await getMe();
      setProfileData(data);
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        bio: data.bio || '',
        careerPreferences: data.careerPreferences || '',
        password: '',
      });
    } catch (err) {
      toast.error('Failed to load profile');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Invalid or empty fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = { ...formData };
      if (!payload.password) delete payload.password;

      const { data } = await updateProfile(payload);
      updateUser(data);
      setProfileData({ ...profileData, ...data });
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG or PNG)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await uploadAvatar(formData);
      updateUser({ avatar: data.avatar });
      setProfileData({ ...profileData, avatar: data.avatar });
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload photo');
    }
    e.target.value = '';
  };

  const handleAvatarRemove = async () => {
    try {
      await deleteAvatar();
      updateUser({ avatar: '' });
      setProfileData({ ...profileData, avatar: '' });
      toast.success('Profile photo removed');
    } catch (err) {
      toast.error('Failed to remove photo');
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG or PNG)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('cover', file);
      const { data } = await uploadCoverPhoto(formData);
      updateUser({ coverPhoto: data.coverPhoto });
      setProfileData({ ...profileData, coverPhoto: data.coverPhoto });
      toast.success('Cover photo updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload cover photo');
    }
    e.target.value = '';
  };

  const handleCoverRemove = async () => {
    try {
      await deleteCoverPhoto();
      updateUser({ coverPhoto: '' });
      setProfileData({ ...profileData, coverPhoto: '' });
      toast.success('Cover photo removed');
    } catch (err) {
      toast.error('Failed to remove cover photo');
    }
  };

  if (!profileData) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Profile</h1>

      {/* Profile Card */}
      <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] card-shadow overflow-hidden">
        {/* Hidden file inputs */}
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleAvatarUpload}
          className="hidden"
        />
        <input
          ref={coverInputRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleCoverUpload}
          className="hidden"
        />

        {/* Cover Photo */}
        <div className="relative h-24 sm:h-32 md:h-36 group">
          {profileData.coverPhoto ? (
            <img
              src={getImageUrl(profileData.coverPhoto)}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full gradient-bg opacity-20" />
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
            <button
              onClick={() => coverInputRef.current?.click()}
              className="p-2 bg-white/90 rounded-lg text-gray-700 hover:bg-white transition-colors"
              title={profileData.coverPhoto ? 'Change cover photo' : 'Add cover photo'}
            >
              <HiOutlineCamera className="w-5 h-5" />
            </button>
            {profileData.coverPhoto && (
              <button
                onClick={handleCoverRemove}
                className="p-2 bg-white/90 rounded-lg text-red-500 hover:bg-white transition-colors"
                title="Remove cover photo"
              >
                <HiOutlineTrash className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="px-4 sm:px-6 md:px-8 pb-6 md:pb-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 -mt-12 relative z-10">
            {/* Avatar */}
            <div className="relative group shrink-0">
              {profileData.avatar ? (
                <img
                  src={getImageUrl(profileData.avatar)}
                  alt={profileData.name}
                  className="w-24 h-24 rounded-2xl object-cover shadow-lg border-4 border-[var(--color-surface)]"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-2xl font-bold gradient-bg text-white shadow-lg border-4 border-[var(--color-surface)]">
                  {getInitials(profileData.name)}
                </div>
              )}
              <button
                onClick={() => avatarInputRef.current?.click()}
                className="absolute inset-0 rounded-2xl bg-black/0 group-hover:bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                title="Change profile photo"
              >
                <HiOutlineCamera className="w-6 h-6 text-white" />
              </button>
              {profileData.avatar && (
                <button
                  onClick={handleAvatarRemove}
                  className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md"
                  title="Remove photo"
                >
                  <HiOutlineTrash className="w-3.5 h-3.5 text-white" />
                </button>
              )}
            </div>

            <div className="flex-1 min-w-0 pb-1 text-center sm:text-left">
              <h2 className="text-xl font-bold text-[var(--color-text)]">{profileData.name}</h2>
              <p className="text-[var(--color-text-muted)] mt-0.5">{profileData.email}</p>
            </div>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="btn-secondary flex items-center gap-2 text-sm shrink-0 mb-1"
              >
                <HiOutlinePencil className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>

          {!editing ? (
            <div className="mt-8 pt-6 border-t border-[var(--color-border-light)] grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Phone</p>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-1">{profileData.phone || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Bio</p>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-1">{profileData.bio || 'Not set'}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Career Preferences</p>
                <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                  {profileData.careerPreferences || 'Not set'}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 pt-6 border-t border-[var(--color-border-light)] space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Your phone number"
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Tell us about yourself"
                  className="input-field resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                  Career Preferences
                </label>
                <textarea
                  name="careerPreferences"
                  value={formData.careerPreferences}
                  onChange={handleChange}
                  rows={2}
                  placeholder="What kind of roles are you looking for?"
                  className="input-field resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                  New Password (leave blank to keep current)
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  className="input-field"
                />
              </div>
              <div className="flex items-center gap-4 pt-2">
                <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
