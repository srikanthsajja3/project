// src/utils/helpers.js

export const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(?:embed|v)\/))([^&?]+)/);
    return match ? match[1] : null;
};

// You can add getThumbnailUrl here if VideoListSection needs it, 
// but based on your previous code, it already has a local version.
// If you want to share it, export it here too:
export const getThumbnailUrl = (videoId) => {
    if (!videoId) return null;
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`; 
};