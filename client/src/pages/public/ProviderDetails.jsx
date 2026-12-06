import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProviderRequest } from "../../services/providerService";
import ProviderReviews from "../../components/providers/ProviderReviews";

const ProviderDetails = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setProfile(null);
    setError("");

    getProviderRequest(id)
      .then((data) => setProfile(data.profile))
      .catch(() => setError("Provider not found"));
  }, [id]);

  if (error) {
    return (
      <main className="min-h-screen bg-[#F7F5EF] px-5 py-20 text-center">
        <h2 className="text-2xl font-semibold text-[#214C3D]">{error}</h2>
        <p className="mt-2 text-sm text-[#77786F]">
          This provider profile may no longer be available.
        </p>
      </main>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F7F5EF] p-16 text-center text-[#77786F]">
        Loading provider profile...
      </div>
    );
  }

  const user = profile.user;

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="border border-[#E9E5DC] bg-white">
          <div className="h-36 bg-[#214C3D] sm:h-48" />

          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.fullName}
                  className="h-24 w-24 rounded-full border-4 border-white bg-[#EEECE3] object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-[#EEECE3] text-3xl font-semibold text-[#214C3D]">
                  {user.fullName?.charAt(0)?.toUpperCase()}
                </div>
              )}

              {profile.verificationStatus === "verified" && (
                <span className="self-start bg-[#E8F1EA] px-4 py-2 text-xs font-semibold text-[#39714D] sm:mb-2">
                  ✓ Verified provider
                </span>
              )}
            </div>

            <h1 className="mt-5 text-3xl font-semibold text-[#214C3D]">
              {user.fullName}
            </h1>
            <p className="mt-2 text-sm text-[#77786F]">{user.location}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="bg-[#EEECE3] px-4 py-2 text-sm text-[#214C3D]">
                {profile.experienceYears} years experience
              </span>
              <span className="bg-[#F8F1E1] px-4 py-2 text-sm text-[#876728]">
                ★ {Number(profile.averageRating || 0).toFixed(1)} ·{" "}
                {profile.totalReviews} reviews
              </span>
            </div>

            <div className="mt-10 border-t border-[#EEEAE2] pt-7">
              <h2 className="text-xl font-semibold text-[#214C3D]">About</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-8 text-[#666B62]">
                {profile.bio || "This provider has not added a biography yet."}
              </p>
            </div>

            {profile.skills?.length > 0 && (
              <div className="mt-9 border-t border-[#EEEAE2] pt-7">
                <h2 className="text-xl font-semibold text-[#214C3D]">
                  Skills and expertise
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-[#F1EFE8] px-4 py-2 text-sm text-[#526458]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {profile.serviceAreas?.length > 0 && (
              <div className="mt-9 border-t border-[#EEEAE2] pt-7">
                <h2 className="text-xl font-semibold text-[#214C3D]">
                  Service areas
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.serviceAreas.map((area, index) => (
                    <span
                      key={index}
                      className="bg-[#F1EFE8] px-4 py-2 text-sm text-[#526458]"
                    >
                      {area.area ? `${area.area}, ${area.city}` : area.city}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 border-t border-[#EEEAE2] pt-7">
              <h2 className="text-xl font-semibold text-[#214C3D]">
                Customer reviews
              </h2>
              <ProviderReviews userId={user._id} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProviderDetails;
