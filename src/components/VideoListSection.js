// src/components/VideoListSection.js - CORRECTED

import React, { useEffect, useRef } from 'react';
// 👇 IMPORT THE HELPER FUNCTIONS
import { getYouTubeVideoId, getThumbnailUrl } from '../utils/helpers'; 

// ❌ Removed local definitions of getYouTubeVideoId and getThumbnailUrl

const VideoListSection = ({ videos, selectedClass, onVideoSelect, onClassChange }) => {
    const firstVideoThumbnailRef = useRef(null);

    // Focus management for video grid for TV remote
    useEffect(() => {
        if (videos && videos.length > 0 && firstVideoThumbnailRef.current) {
            firstVideoThumbnailRef.current.focus();
        }
    }, [videos]);

    return (
        <div className="center-container" style={{ padding: '20px', minHeight: '100vh', alignItems: 'center' }}>
            <h1 className="header" style={{ textAlign: 'center', width: '100%' }}>
                Class {selectedClass} Videos
            </h1>

            <div className="class-selection-grid video-grid-container">
                {videos.map((video, index) => {
                    const videoId = getYouTubeVideoId(video.youtube_link);
                    const thumbnailUrl = getThumbnailUrl(videoId);

                    return (
                        <button
                            key={video.id}
                            ref={index === 0 ? firstVideoThumbnailRef : null}
                            className="class-card-button video-thumbnail-button"
                            onClick={() => onVideoSelect(index)}
                            tabIndex={0}
                            style={{ backgroundImage: `url(${thumbnailUrl})` }}
                            title={video.title}
                        >
                            <div className="thumbnail-title-overlay">{video.title}</div>
                        </button>
                    );
                })}
            </div>

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                <button
                    onClick={onClassChange}
                    className="refresh-button secondary"
                    tabIndex={0}
                >
                    ← CHANGE CLASS
                </button>
            </div>
        </div>
    );
};

export default VideoListSection;
