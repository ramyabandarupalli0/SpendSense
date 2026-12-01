import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiFetch("/profile");

        setProfile(data);
        setFullName(data.full_name);
        setEmail(data.email);
      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Update personal information
  async function handleProfileUpdate(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (fullName.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    setSaving(true);

    try {
      const updatedProfile = await apiFetch("/profile", {
        method: "PUT",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
        }),
      });

      setProfile(updatedProfile);
      setFullName(updatedProfile.full_name);
      setEmail(updatedProfile.email);

      setSuccess("Personal information updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  // Change password
  async function handlePasswordChange(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const data = await apiFetch("/profile/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      setSuccess(data.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setChangingPassword(false);
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <div className="profile-page">
        <p className="overview-loading">Loading profile...</p>
      </div>
    );
  }

  if (!profile && error) {
    return (
      <div className="profile-page">
        <p className="profile-message error">{error}</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Header */}
      <div className="profile-header">
        <div>
          <h1>Account Settings</h1>
          <p>Manage your personal details, security, and session preferences.</p>
        </div>

        <button
          type="button"
          className="profile-logout-btn"
          onClick={handleLogout}
        >
          Sign Out
        </button>
      </div>

      {/* Notifications */}
      {error && <div className="profile-message error">{error}</div>}
      {success && <div className="profile-message success">{success}</div>}

      {/* Account overview */}
      <div className="profile-overview-card">
        <div className="profile-avatar">
          {profile.full_name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h2>{profile.full_name}</h2>
          <p>{profile.email}</p>
          <span>SpendSense Member</span>
        </div>
      </div>

      {/* Personal information */}
      <div className="profile-section">
        <div className="profile-section-heading">
          <h3>Personal Information</h3>
          <p>Update your display name and primary email address.</p>
        </div>

        <form className="profile-form" onSubmit={handleProfileUpdate}>
          <div className="profile-input-group">
            <label htmlFor="profile-name">Full Name</label>

            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="profile-input-group">
            <label htmlFor="profile-email">Email Address</label>

            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="profile-primary-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Account information */}
      <div className="profile-section">
        <div className="profile-section-heading">
          <h3>Account Metadata</h3>
          <p>Read-only details associated with your SpendSense profile.</p>
        </div>

        <div className="account-info-list">
          <div className="account-info-item">
            <span>Account ID</span>
            <strong>#{profile.id}</strong>
          </div>

          <div className="account-info-item">
            <span>Registered Email</span>
            <strong>{profile.email}</strong>
          </div>

          <div className="account-info-item">
            <span>Member Since</span>
            <strong>
              {new Date(profile.created_at).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </strong>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="profile-section">
        <div className="profile-section-heading">
          <h3>Security & Password</h3>
          <p>Choose a strong password of at least 8 characters.</p>
        </div>

        <form className="profile-form" onSubmit={handlePasswordChange}>
          <div className="profile-input-group">
            <label htmlFor="current-password">Current Password</label>

            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="profile-input-group">
            <label htmlFor="new-password">New Password</label>

            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              maxLength={120}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="profile-input-group">
            <label htmlFor="confirm-password">Confirm New Password</label>

            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <button
            type="submit"
            className="profile-primary-btn"
            disabled={changingPassword}
          >
            {changingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;