import type { ProfileData, Movie } from "../../types/types.ts";

interface Step3Props {
    profileData: ProfileData;
    onSubmit: () => void;
    onBack: () => void;
}

function Step3Confirmation({ profileData, onSubmit, onBack }: Step3Props) {

    const getPreviewUrl = (pic: File | string | null): string | undefined => {
        if (!pic) return undefined;
        if (pic instanceof File) {
            return URL.createObjectURL(pic);
        }
        // If it's a string, it's the filename from the backend
        return `http://localhost:9090/user-photos/${pic}`;
    };

    return (
        <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 my-4 bg-black/80 backdrop-blur-sm">
            <h2 className="text-5xl mb-8 text-green-400 text-center alien-glow" style={{ fontFamily: "Sevastopol Interface" }}>
                PROFILE OVERVIEW
            </h2>

            <div className="flex gap-8 mb-8">
                <div className="flex-shrink-0 w-[350px]">
                    {profileData.profilePicture && (
                        <div>
                            <p className="font-bold text-3xl mb-4 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>
                                Profile Picture:
                            </p>
                            <img
                                src={getPreviewUrl(profileData.profilePicture)}
                                alt="Profile"
                                className="w-64 h-64 object-cover border-4 border-green-500 alien-glow"
                            />
                        </div>
                    )}

                    {/* Liked Movies Section */}
                    <div className="mt-8">
                        <div className="mb-6">
                            <p className="font-bold text-3xl mb-3 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>
                                Movies you like:
                            </p>
                            <ul className="list-disc list-inside space-y-2">
                                {/* ✅ FIXED: mapping through Movie objects instead of numbers */}
                                {profileData.likedMovies.map((movie: Movie, index: number) => (
                                    <li key={index} className="text-xl text-green-300" style={{ fontFamily: "Sevastopol Interface" }}>
                                        {movie.title} ({movie.year})
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Disliked Movies Section */}
                        <div>
                            <p className="font-bold text-3xl mb-3 text-orange-500 alien-glow-red" style={{ fontFamily: "Sevastopol Interface" }}>
                                Movies you dislike:
                            </p>
                            <ul className="list-disc list-inside space-y-2">
                                {/* ✅ FIXED: mapping through Movie objects instead of numbers */}
                                {profileData.dislikedMovies.map((movie: Movie, index: number) => (
                                    <li key={index} className="text-xl text-orange-400 alien-glow-red" style={{ fontFamily: "Sevastopol Interface" }}>
                                        {movie.title} ({movie.year})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Info Fields (Name, Location, Bio) */}
                <div className="flex-1 space-y-6 min-w-0">
                    <div>
                        <p className="font-bold text-3xl mb-2 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>Name:</p>
                        <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300 font-sevastopol">
                            {profileData.name}
                        </div>
                    </div>

                    <div>
                        <p className="font-bold text-3xl mb-2 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>Location:</p>
                        <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300 font-sevastopol">
                            {profileData.location}
                        </div>
                    </div>

                    <div>
                        <p className="font-bold text-3xl mb-2 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>Bio:</p>
                        <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-xl h-[300px] w-full overflow-y-auto text-green-300 font-sevastopol whitespace-pre-wrap">
                            {profileData.bio}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex gap-4 mt-8">
                <button onClick={onBack} className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-8 py-3 text-green-300 hover:text-white text-2xl font-bold alien-glow transition-all font-sevastopol">
                    BACK
                </button>
                <button onClick={onSubmit} className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all transform hover:scale-105 font-sevastopol">
                    CONFIRM PROFILE
                </button>
            </div>
        </div>
    );
}

export default Step3Confirmation;