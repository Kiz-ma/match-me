export interface Movie {
    id: string | number;
    title: string;
    posterUrl: string;
    year?: number | string;
}

export interface ProfileData {
    name: string;
    location: string;
    bio: string;
    profilePicture: File | string | null;
    likedMovies: Movie[];
    dislikedMovies: Movie[];
}