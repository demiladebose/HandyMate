import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { uploadProfileImageRequest } from "../../services/uploadApi";

const ProfileImageUpload = () => {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const { profileImage } = await uploadProfileImageRequest(file);
      setUser((u) => ({ ...u, profileImage }));
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="flex items-center gap-4">
      {user.profileImage ? (
        <img
          src={user.profileImage}
          alt="Profile"
          className="h-20 w-20 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white">
          {user.fullName?.[0]}
        </div>
      )}
      <div>
        <label className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-brand shadow-sm">
          {busy ? "Uploading..." : "Change photo"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFile}
            disabled={busy}
            className="hidden"
          />
        </label>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
};

export default ProfileImageUpload;
