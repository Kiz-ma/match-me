import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Step1BasicInfo from "./ProfileSetup-windows/Step1basicInfo";
import Step2Movies from "./ProfileSetup-windows/Step2Movies";
import Step3Confirmation from "./ProfileSetup-windows/Step3Confirmation";
import AlienBackground from "../components/alien-background";
import { userService } from "../api/userService.ts";
import "../styles/crt-effect.css";
import type {ProfileData} from "../types/types.ts";

function EditProfile() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: null,
    likedMovies: [],
    dislikedMovies: [],
  });

  useEffect(() => {
    const fetchExistingProfile = async () => {
      try {
        setLoading(true);
        const data = await userService.getMyProfile();

        if (data) {
          setProfileData({
            name: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
            location: data.location || "",
            bio: data.bio || "",
            profilePicture: data.profilePictureUrl || null, // Existing filename string
            likedMovies: data.likedMovies || [],
            dislikedMovies: data.dislikedMovies || [],
          });
          setHasProfile(true);
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
        setHasProfile(false);
      } finally {
        setLoading(false);
      }
    };

    fetchExistingProfile();
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    const token = localStorage.getItem("authToken");

    try {
      const formData = new FormData();

      // 1. Prepare JSON Data
      const profileDto = {
        firstName: profileData.name.split(" ")[0] || "",
        lastName: profileData.name.split(" ").slice(1).join(" ") || "",
        location: profileData.location,
        bio: profileData.bio,
        likedMovies: profileData.likedMovies.map(m => Number(m.id)),
        dislikedMovies: profileData.dislikedMovies.map(m => Number(m.id))
      };

      formData.append("data", new Blob([JSON.stringify(profileDto)], {
        type: "application/json"
      }));

      // 2. Handle Image
      // Only append if profilePicture is a new File object (from picker)
      if (profileData.profilePicture instanceof File) {
        formData.append("image", profileData.profilePicture);
      }

      const response = await fetch("http://localhost:9090/api/users/me", {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) throw new Error("Update failed");

      alert("SYSTEM UPDATE COMPLETE: Profile Reconfigured.");
      navigate("/ViewProfile");
    } catch (error) {
      console.error("Submission error:", error);
      alert("CRITICAL ERROR: Transmission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (loading) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-black">
          <p className="text-4xl text-green-400 alien-glow animate-pulse font-sevastopol">
            INITIALIZING NEURAL LINK...
          </p>
        </div>
    );
  }

  if (!hasProfile) {
    return (
      <>
        <AlienBackground />
        <div className="min-h-screen flex flex-col items-center justify-center gap-6">
          <p
            className="text-4xl text-red-400 alien-glow-red text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            NO PROFILE FOUND
          </p>
          <p
            className="text-2xl text-green-300 text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            Please create a profile first
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate("/ProfileSetup")}
              className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              CREATE PROFILE
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="border-4 border-red-500 bg-red-900/50 hover:bg-red-700 px-8 py-3 text-red-300 hover:text-white text-2xl font-bold alien-glow-red transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              BACK TO DASHBOARD
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
      <>
        <AlienBackground />
        <div className={`min-h-screen p-8 relative z-10 ${submitting ? "opacity-50 pointer-events-none" : ""}`}>
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8 flex justify-between items-center">
              <p className="text-3xl text-green-400 alien-glow font-sevastopol">
                RECONFIGURING PROFILE - Step {currentStep} of 3
              </p>
              <button onClick={() => navigate("/dashboard")} className="border-4 border-red-500 bg-red-900/50 p-2 text-red-300 alien-glow-red font-sevastopol">
                ABORT
              </button>
            </div>

            {currentStep === 1 && <Step1BasicInfo profileData={profileData} setProfileData={setProfileData} onNext={handleNext} />}
            {currentStep === 2 && <Step2Movies profileData={profileData} setProfileData={setProfileData} onNext={handleNext} onBack={handleBack} />}
            {currentStep === 3 && <Step3Confirmation profileData={profileData} onSubmit={handleSubmit} onBack={handleBack} />}

            {submitting && (
                <p className="text-green-500 mt-4 text-center animate-pulse font-sevastopol">
                  UPLOADING TO SEVASTOPOL ARCHIVES...
                </p>
            )}
          </div>
        </div>
      </>
  );
}

export default EditProfile;
