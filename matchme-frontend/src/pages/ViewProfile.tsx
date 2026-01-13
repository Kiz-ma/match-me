import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import {userService} from "../api/userService.ts";
import type {ProfileData, Movie} from "../types/types.ts";

function ViewProfile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const getDisplayImage = (pic: string | File | null) => {
    if (!pic) return "/default-alien-avatar.png";

    if (pic instanceof File) {
      return URL.createObjectURL(pic);
    }
    return `http://localhost:9090/user-photos/${pic}`;
  };

    useEffect(() => {
        const fetchProfileAndMovies = async () => {
            try {
                setLoading(true);
                const data = await userService.getMyProfile();

                // Function to fetch full movie details for a given ID
                const fetchMovieDetails = async (id: number): Promise<Movie> => {
                    const resp = await fetch(`http://localhost:9090/api/movies/${id}`);
                    if (!resp.ok) return { id, title: `Unknown ID: ${id}`, posterUrl: "", year: "N/A" };
                    const movieData = await resp.json();
                    return {
                        id: movieData.id,
                        title: movieData.title,
                        posterUrl: `https://image.tmdb.org/t/p/w300${movieData.poster_path}`,
                        year: movieData.release_date ? new Date(movieData.release_date).getFullYear() : "N/A"
                    };
                };

                // Fetch all liked and disliked movie objects in parallel
                const [likedObjects, dislikedObjects] = await Promise.all([
                    Promise.all((data.likedMovies || []).map(fetchMovieDetails)),
                    Promise.all((data.dislikedMovies || []).map(fetchMovieDetails))
                ]);

                setProfileData({
                    name: `${data.firstName} ${data.lastName}`,
                    profilePicture: data.profilePictureUrl,
                    location: data.location || "Unknown",
                    likedMovies: likedObjects,
                    dislikedMovies: dislikedObjects,
                    bio: data.bio || ""
                });
            } catch (err) {
                console.error("Enrichment failed:", err);
                setProfileData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchProfileAndMovies();
    }, []);

          if (loading) {
    return (
        <>
          <AlienBackground />
          <div className="min-h-screen flex items-center justify-center">
            <p
                className="text-4xl text-green-400 alien-glow animate-pulse"
                style={{ fontFamily: "Sevastopol Interface" }}
            >
              LOADING PROFILE...
            </p>
          </div>
        </>
    );
  }

  if (!profileData) {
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
              Create your profile to get started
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
                  className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-8 py-3 text-green-300 hover:text-white text-2xl font-bold alien-glow transition-all"
                  style={{ fontFamily: "Sevastopol Interface" }}
              >
                BACK TO MAINPAGE
              </button>
            </div>
          </div>
        </>
    );
  }

  return (
      <>
        <AlienBackground />

        <div className="min-h-screen p-8 relative z-10">
          <div className="max-w-7xl mx-auto">
            {/* Top Buttons */}
            <div className="mb-8 flex justify-between items-center">
              <button
                  onClick={() => navigate("/dashboard")}
                  className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-6 py-3 text-green-300 hover:text-white text-xl font-bold alien-glow transition-all font-sevastopol"
              >
                ← BACK TO MAINPAGE
              </button>

              <button
                  onClick={() => navigate("/EditProfile")}
                  className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all transform hover:scale-105 font-sevastopol"
              >
                EDIT PROFILE
              </button>
            </div>

            <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 bg-black/80 backdrop-blur-sm">
              <h2 className="text-5xl mb-8 text-green-400 text-center alien-glow font-sevastopol">
                Your Profile
              </h2>

              <div className="flex gap-8 mb-8">
                {/* Left Side - Profile Picture and Movies */}
                <div className="flex-shrink-0 w-[350px]">
                  {profileData.profilePicture && (
                      <div className="mb-8">
                        <p className="font-bold text-3xl mb-4 text-green-400 font-sevastopol">
                          Profile Picture:
                        </p>
                        <img
                            src={getDisplayImage(profileData.profilePicture)}
                            className="w-64 h-64 object-cover border-4 border-green-500 alien-glow"
                            alt="User Profile"
                        />
                      </div>
                  )}

                  <div className="space-y-6">
                    {/* Liked Movies Section */}
                    <div>
                      <p className="text-3xl text-green-400 font-sevastopol mb-2">LIKED_MDS:</p>
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.likedMovies.map((movie: Movie, index: number) => (
                            <li key={index} className="text-xl text-green-300 font-sevastopol">
                              {movie.title} ({movie.year})
                            </li>
                        ))}
                      </ul>
                    </div>

                    {/* Disliked Movies Section */}
                    <div>
                      <p className="text-3xl text-orange-500 alien-glow-red font-sevastopol mb-2">DISLIKED_MDS:</p>
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.dislikedMovies.map((movie: Movie, index: number) => (
                            <li key={index} className="text-xl text-orange-400 alien-glow-red font-sevastopol">
                              {movie.title} ({movie.year})
                            </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div> {/* Close Left Side */}

                {/* Right Side - Info Fields */}
                <div className="flex-1 space-y-6 min-w-0">
                  <div>
                    <p className="font-bold text-3xl mb-2 text-green-400 font-sevastopol">Name:</p>
                    <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300 font-sevastopol">
                      {profileData.name}
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-3xl mb-2 text-green-400 font-sevastopol">Location:</p>
                    <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300 font-sevastopol">
                      {profileData.location}
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-3xl mb-2 text-green-400 font-sevastopol">Bio:</p>
                    <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-xl h-[300px] w-full overflow-y-auto text-green-300 font-sevastopol whitespace-pre-wrap">
                      {profileData.bio}
                    </div>
                  </div>
                </div> {/* Close Right Side */}
              </div> {/* Close Flex Container */}
            </div> {/* Close Border Box */}
          </div> {/* Close Max-w Container */}
        </div> {/* Close Main Padding Div */}
      </>
  );
}
export default ViewProfile;