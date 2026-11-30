import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProviderRequest } from "../../services/providerService";

const ProviderDetails = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProviderRequest(id)
      .then((data) => setProfile(data.profile))
      .catch(() => setError("Provider not found"));
  }, [id]);

  if (error) return <p className="p-8 text-center">{error}</p>;
  if (!profile) return <p className="p-8 text-center">Loading...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-brand">
          {profile.user.fullName}
        </h1>
        <p className="mt-1 text-sm text-gray-500">{profile.user.location}</p>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-brand/10 px-3 py-1 text-brand">
            {profile.experienceYears} yrs experience
          </span>
          <span className="rounded-full bg-accent/30 px-3 py-1">
            ★ {profile.averageRating.toFixed(1)} ({profile.totalReviews})
          </span>
          {profile.verificationStatus === "verified" && (
            <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
              Verified
            </span>
          )}
        </div>

        <h2 className="mt-6 font-semibold text-brand">About</h2>
        <p className="mt-1 text-gray-700">{profile.bio}</p>

        {profile.skills.length > 0 && (
          <>
            <h2 className="mt-6 font-semibold text-brand">Skills</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-surface px-3 py-1 text-sm"
                >
                  {s}
                </span>
              ))}
            </div>
          </>
        )}

        {profile.serviceAreas.length > 0 && (
          <>
            <h2 className="mt-6 font-semibold text-brand">Service areas</h2>
            <p className="mt-1 text-gray-700">
              {profile.serviceAreas
                .map((a) => (a.area ? `${a.area}, ${a.city}` : a.city))
                .join(" · ")}
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default ProviderDetails;
