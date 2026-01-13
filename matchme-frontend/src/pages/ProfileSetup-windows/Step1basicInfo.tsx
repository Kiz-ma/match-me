import type { ProfileData } from "../../types/types.ts";

interface Step1props {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
}

function Step1BasicInfo({ profileData, setProfileData, onNext }: Step1props) {
  // Use 'any' for value to resolve the index signature conflict
  const handleChange = (field: keyof ProfileData, value: any) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  // Safe helper to convert File/string to a primitive string for the <img> tag
  const getPreviewUrl = () => {
    const pic = profileData.profilePicture;

    if (!pic) return "/default-alien-avatar.png";

    // If it's a new file from the input
    if (pic instanceof File) {
      return URL.createObjectURL(pic);
    }

    // If it's an existing filename string from the backend
    return `http://localhost:9090/user-photos/${pic}`;
  };

  return (
      <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 my-4 bg-black/80 backdrop-blur-sm">
        <h2 className="text-5xl mb-8 text-green-400 text-center alien-glow" style={{ fontFamily: "Sevastopol Interface" }}>
          CREATE YOUR PROFILE
        </h2>

        <div className="flex gap-8">
          <div className="w-1/3">
            <label className="block mb-4 text-3xl font-bold text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>
              Profile Picture:
            </label>
            <input
                type="file"
                accept="image/*"
                id="profilePictureUpload"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleChange("profilePicture", file); // Store raw File
                }}
            />
            <label htmlFor="profilePictureUpload" className="border-4 border-green-500 h-80 flex flex-col items-center justify-center cursor-pointer hover:bg-green-900/30 transition-colors relative group bg-black/50">
              {profileData.profilePicture ? (
                  <>
                    <img src={getPreviewUrl()} alt="Preview" />
                    <div className="absolute inset-0 bg-black bg-opacity-70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-center px-4">
                      <p className="text-green-300 text-2xl alien-glow" style={{ fontFamily: "Sevastopol Interface" }}>
                        Click to change picture
                      </p>
                    </div>
                  </>
              ) : (
                  <div className="text-center">
                    <p className="text-5xl mb-2">📷</p>
                    <p className="text-2xl text-green-300" style={{ fontFamily: "Sevastopol Interface" }}>Click to upload</p>
                  </div>
              )}
            </label>
          </div>

          <div className="flex-1 space-y-6">
            {/* Name Field */}
            <div>
              <label className="block mb-2 text-3xl text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>Name</label>
              <input
                  value={profileData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="w-full border-4 border-green-500/50 bg-black/50 p-4 text-2xl text-green-300 focus:border-green-400 focus:outline-none"
                  style={{ fontFamily: "Sevastopol Interface" }}
              />
            </div>

            {/* Location Field */}
            <div>
              <label className="block mb-2 text-3xl text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>Location</label>
              <input
                  value={profileData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  className="w-full border-4 border-green-500/50 bg-black/50 p-4 text-2xl text-green-300 focus:border-green-400 focus:outline-none"
                  style={{ fontFamily: "Sevastopol Interface" }}
              />
            </div>

            {/* Bio Field */}
            <div>
              <label className="block mb-2 text-3xl text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>Bio</label>
              <textarea
                  value={profileData.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  rows={4}
                  className="w-full border-4 border-green-500/50 bg-black/50 p-4 text-2xl text-green-300 focus:border-green-400 focus:outline-none"
                  style={{ fontFamily: "Sevastopol Interface" }}
              />
            </div>

            <button
                onClick={onNext}
                disabled={!profileData.name || !profileData.location || !profileData.bio || !profileData.profilePicture}
                className="mt-6 border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black text-2xl font-bold alien-glow transition-all"
                style={{ fontFamily: "Sevastopol Interface" }}
            >
              NEXT
            </button>
          </div>
        </div>
      </div>
  );
}
export default Step1BasicInfo;