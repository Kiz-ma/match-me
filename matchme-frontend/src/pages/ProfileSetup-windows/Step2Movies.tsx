import type { ProfileData, Movie } from "../../types/types";
import { useState } from "react";

// Changed interface name to Step2Props to avoid conflict with the function name
interface Step2Props {
    profileData: ProfileData;
    setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
    onNext: () => void;
    onBack: () => void;
}

function Step2Movies({
                         profileData,
                         setProfileData,
                         onNext,
                         onBack,
                     }: Step2Props) { // Using Step2Props here
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<Movie[]>([]);
    const [searching, setSearching] = useState(false);

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;

        try {
            setSearching(true);
            const response = await fetch(
                `http://localhost:9090/api/movies/search?query=${encodeURIComponent(searchQuery)}`
            );

            if (!response.ok) throw new Error("Failed to search movies");

            const data = await response.json();
            const movies = data.results || [];

            const transformedMovies = movies.map((movie: any) => {
                // Fix: Ensure poster_path has the leading slash and correct base URL
                const path = movie.poster_path;
                const fullPosterUrl = path
                    ? `https://image.tmdb.org/t/p/w300/${path.replace(/^\//, '')}`
                    : "https://via.placeholder.com/300x450?text=No+Poster";

                return {
                    id: movie.id.toString(),
                    title: movie.title || movie.original_title,
                    posterUrl: fullPosterUrl,
                    year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A',
                };
            });

            setSearchResults(transformedMovies);
        } catch (error) {
            console.error("Error searching movies:", error);
        } finally {
            setSearching(false);
        }
    };

    const addToLiked = (movie: Movie) => {
        if (profileData.likedMovies.length >= 5) return;

        if (profileData.likedMovies.some(m => Number(m.id) === Number(movie.id))) return;

        if (profileData.dislikedMovies.some(m => Number(m.id) === Number(movie.id))) {
            alert("Remove from dislikes first.");
            return;
        }

        setProfileData({
            ...profileData,
            likedMovies: [...profileData.likedMovies, movie], // Store the whole object
        });
    };

    const addToDisliked = (movie: Movie) => {
        if (profileData.dislikedMovies.length >= 5) return;

        // Check current list
        if (profileData.dislikedMovies.some(m => Number(m.id) === Number(movie.id))) return;

        // Check opposite list
        if (profileData.likedMovies.some(m => Number(m.id) === Number(movie.id))) {
            alert("Remove from likes first.");
            return;
        }

        setProfileData({
            ...profileData,
            dislikedMovies: [...profileData.dislikedMovies, movie], // Store the whole object
        });
    };

    const removeFromLiked = (index: number) => {
        const newLiked = profileData.likedMovies.filter((_, i) => i !== index);
        setProfileData({ ...profileData, likedMovies: newLiked });
    };

    const removeFromDisliked = (index: number) => {
        const newDisliked = profileData.dislikedMovies.filter((_, i) => i !== index);
        setProfileData({ ...profileData, dislikedMovies: newDisliked });
    };

    return (
        <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 my-4 bg-black/80 backdrop-blur-sm">
            <h2 className="text-5xl mb-6 text-green-400 text-center alien-glow" style={{ fontFamily: "Sevastopol Interface" }}>
                SELECT YOUR SQUAD (5 LIKES / 5 DISLIKES)
            </h2>

            <div className="mb-6 flex gap-2">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="flex-1 border-4 border-green-500/50 bg-black/50 p-4 text-3xl text-green-300 placeholder-green-700 focus:border-green-400 focus:outline-none"
                    style={{ fontFamily: "Sevastopol Interface" }}
                    placeholder="Search movie database..."
                />
                <button
                    onClick={handleSearch}
                    disabled={searching || !searchQuery.trim()}
                    className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-4 text-black font-bold alien-glow transition-all"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                    {searching ? "SCANNING..." : "SEARCH"}
                </button>
            </div>

            <div className="flex gap-6 mb-6 justify-center">
                {/* Search Results */}
                <div className="w-[1000px] border-4 border-green-500 bg-black/50 p-6 h-[600px] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-4 gap-4">
                        {searchResults.length === 0 ? (
                            <div className="col-span-4 flex items-center justify-center h-[500px]">
                                <p style={{ fontFamily: "Sevastopol Interface" }} className="text-4xl text-green-800 animate-pulse">
                                    READY FOR INPUT...
                                </p>
                            </div>
                        ) : (
                            searchResults.map((movie) => (
                                <div key={movie.id} className="border-2 border-green-500 bg-black/70 group relative">
                                    <img src={movie.posterUrl} alt={movie.title} className="w-full aspect-[2/3] object-cover" />
                                    <div className="p-2 bg-black/90">
                                        <p style={{ fontFamily: "Sevastopol Interface" }} className="text-lg text-green-300 truncate">
                                            {movie.title}
                                        </p>
                                        <div className="flex gap-2 mt-2">
                                            <button
                                                onClick={() => addToLiked(movie)}
                                                className="flex-1 bg-green-900/30 border border-green-500 hover:bg-green-500 hover:text-black transition-all"
                                            >👍</button>
                                            <button
                                                onClick={() => addToDisliked(movie)}
                                                className="flex-1 bg-red-900/30 border border-red-500 hover:bg-red-500 hover:text-black transition-all"
                                            >👎</button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Selected Lists */}
                <div className="w-[500px] flex flex-col gap-6">
                    <div className="bg-black/50 border-4 border-green-500 p-4">
                        <h3 className="text-green-400 text-3xl mb-3" style={{ fontFamily: "Sevastopol Interface" }}>
                            LIKED ({profileData.likedMovies.length}/5)
                        </h3>
                        <div className="space-y-2">
                            {profileData.likedMovies.map((movie, i) => {
                                return (
                                    <div key={movie.id} className="flex justify-between border border-green-500 p-2 bg-green-900/20 text-green-300">
                                        <span>{movie.title} ({movie.year})</span>
                                        <button onClick={() => removeFromLiked(i)} className="text-red-500">✕</button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-black/50 border-4 border-orange-500 p-4">
                        <h3 className="text-orange-400 text-3xl mb-3" style={{ fontFamily: "Sevastopol Interface" }}>
                            DISLIKED ({profileData.dislikedMovies.length}/5)
                        </h3>
                        <div className="space-y-2">
                            {profileData.dislikedMovies.map((movie, i) => {
                                return (
                                    <div key={movie.id} className="flex justify-between border border-orange-500 p-2 bg-orange-900/20 text-orange-300">
                                        <span>{movie.title} ({movie.year})</span>
                                        <button onClick={() => removeFromDisliked(i)} className="text-red-500">✕</button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex gap-4 mt-8 h-16">
                <button
                    onClick={onBack}
                    className="border-4 border-green-500 px-8 py-2 text-green-400 hover:bg-green-500 hover:text-black font-bold transition-colors"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                    BACK
                </button>
                <button
                    onClick={onNext}
                    disabled={profileData.likedMovies.length !== 5 || profileData.dislikedMovies.length !== 5}
                    className="flex-1 border-4 border-green-500 bg-green-600 px-8 py-2 text-black font-bold disabled:opacity-30 hover:bg-green-500 transition-all"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                    PROCEED TO VERIFICATION
                </button>
            </div>
        </div>
    );
}

export default Step2Movies;