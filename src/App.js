import React, { useEffect, useState, useCallback, useRef, useLayoutEffect } from 'react';
import YouTube from 'react-youtube'; 
import './App.css'; 

// =======================================================================
// 1. CONFIGURATION & HELPERS
// =======================================================================

const API_BASE_URL = 'https://vrplay.in/lms/lms.php';

const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(?:embed|v)\/))([^&?]+)/);
    return match ? match[1] : null;
};

const getThumbnailUrl = (videoId) => {
    if (!videoId) return null;
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`; 
};

// =======================================================================
// CROSS-BROWSER FULLSCREEN SHIM
// =======================================================================

const requestFullscreen = (element) => {
    if (element.requestFullscreen) {
        element.requestFullscreen();
    } else if (element.mozRequestFullScreen) { /* Firefox */
        element.mozRequestFullScreen();
    } else if (element.webkitRequestFullscreen) { /* Chrome, Safari and Opera */
        element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) { /* IE/Edge */
        element.msRequestFullscreen();
    }
};

const exitFullscreen = () => {
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.mozCancelFullScreen) { /* Firefox */
        document.mozCancelFullScreen();
    } else if (document.webkitExitFullscreen) { /* Chrome, Safari and Opera */
        document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) { /* IE/Edge */
        document.msExitFullscreen();
    }
};

// =======================================================================
// NEW: CLASS FILTER SCREEN COMPONENT
// =======================================================================

const CLASS_OPTIONS = [
    // Using local placeholder paths for illustration
    { year: '1', label: '', imageUrl: '/images/1.jpg' } ,
    { year: '2', label: '', imageUrl: '/images/2.jpg' },
    { year: '3', label: '', imageUrl: '/images/3.jpg' },
    { year: '4', label: '', imageUrl: '/images/4.jpg' },
    { year: '5', label: '', imageUrl: '/images/5.jpg' },
    { year: '6', label: '', imageUrl: '/images/6.jpg' },
    { year: '7', label: '', imageUrl: '/images/7.jpg' },
    { year: '8', label: '', imageUrl: '/images/8.jpg' },
    { year: '9', label: '', imageUrl: '/images/9.jpg' },
    { year: '10', label: '', imageUrl: '/images/10.jpg' },
    { year: '11', label: '', imageUrl: '/images/11.jpg' },
    { year: '12', label: '', imageUrl: '/images/12.jpg' },
];

const ClassFilterScreen = ({ onSelectClass }) => {
    
    // Set initial focus to the first element on mount
    const firstItemRef = useRef(null);
    useEffect(() => {
        if (firstItemRef.current) {
            firstItemRef.current.focus();
        }
    }, []);

    return (
        <div className="center-container" style={{padding: '50px', height: '100vh'}}>
            <h1 className="header">Select Your Class/Grade</h1>
            <div className="class-selection-grid">
                {CLASS_OPTIONS.map((option, index) => (
                    <button
                        key={option.year}
                        ref={index === 0 ? firstItemRef : null}
                        className="class-card-button"
                        onClick={() => onSelectClass(option.year)}
                        tabIndex={0} 
                        style={{ backgroundImage: `url(${option.imageUrl})` }}
                    >
                        {/* No content inside the button */}
                    </button>
                ))}
            </div>
        </div>
    );
};

// =======================================================================
// 4. FULL-SCREEN MODAL PLAYER COMPONENT 
// =======================================================================

const VideoPlayerModal = ({ videos, currentIndex, onClose, onSelectVideo, onVideoEnd, focusedVideoId }) => {
    
    const modalRef = useRef(null); 
    const playerRef = useRef(null); // 🛑 NEW: Ref to target the YouTube iframe/element
    
    const currentVideo = videos[currentIndex];
    const videoId = getYouTubeVideoId(currentVideo.youtube_link);
    
    // Videos that follow the current one
    const relatedVideos = videos.filter((_, index) => index > currentIndex); 

    const playerOpts = {
        width: '100%',
        playerVars: {
            autoplay: 1, 
            modestbranding: 1,
            rel: 0,
            origin: window.location.origin,
            fs: 1,
            controls: 1 
        },
    };

    const handlePlayerError = (e) => {
        console.error(`Modal Player Error for ID ${videoId}:`, e);
        alert(`Video playback error occurred. Check the console for details.`);
        onClose(); 
    };
    
    // Set up listeners for when the user manually exits native fullscreen
    useLayoutEffect(() => {
        const exitHandler = () => {
            if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.mozFullScreenElement && !document.msFullscreenElement) {
                onClose();
            }
        };
        // ... (vendor prefix event listeners)
        document.addEventListener('fullscreenchange', exitHandler);
        document.addEventListener('webkitfullscreenchange', exitHandler);
        document.addEventListener('mozfullscreenchange', exitHandler);
        document.addEventListener('MSFullscreenChange', exitHandler);
        
        return () => {
            document.removeEventListener('fullscreenchange', exitHandler);
            document.removeEventListener('webkitfullscreenchange', exitHandler);
            document.removeEventListener('mozfullscreenchange', exitHandler);
            document.removeEventListener('MSFullscreenChange', exitHandler);
        };
    }, [onClose]); 
    
    // 🛑 NEW FIX: Focus the video player immediately after it loads
    useEffect(() => {
        // The YouTube component wrapper is the element we need to focus
        if (playerRef.current) {
             // Access the underlying DOM element and call focus()
             playerRef.current.internalPlayer.getIframe().then(iframe => {
                iframe.focus();
             }).catch(err => {
                 console.error("Failed to focus YouTube iframe:", err);
             });
        }
    }, [videoId]); // Re-focus every time the videoId changes
    

    return (
        // Attach the ref to the top-level overlay
        <div className="modal-overlay" ref={modalRef}>
            <div className="modal-content">
                <button className="modal-close" onClick={onClose} tabIndex={0}>&times; Close</button>
                
                {/* 🛑 LAYOUT CHANGE: NEXT VIDEOS NOW FIRST (ORDER 1) */}
                <div className="modal-bottom-sidebar">
                    <h3>Up Next</h3>
                    <div className="next-videos-list">
                        {relatedVideos.map((video) => {
                            const videoIndex = videos.findIndex(v => v.id === video.id);
                            
                            const isFocused = video.id === focusedVideoId;

                            return (
                                <div 
                                    key={video.id} 
                                    className={`next-video-item ${isFocused ? 'focused-remote' : ''}`} 
                                    onClick={() => onSelectVideo(videoIndex)}
                                    tabIndex={0} 
                                >
                                    <img src={getThumbnailUrl(getYouTubeVideoId(video.youtube_link))} alt={video.title} className="next-video-thumbnail" />
                                    <div className="next-video-info">
                                        <p className="next-video-title">{video.title}</p>
                                        <p className="next-video-meta">Class: {video.class}</p>
                                    </div>
                                </div>
                            );
                        })}
                        {relatedVideos.length === 0 && (
                            <p className="next-video-meta">You have finished this list!</p>
                        )}
                    </div>
                </div>
                
                {/* PLAYER AND DETAILS SECTION (ORDER 2) */}
                <div className="modal-top-section">
                    <div className="modal-player-wrapper">
                        {videoId ? (
                            <YouTube
                                key={videoId} 
                                ref={playerRef} /* 🛑 NEW: Attach ref to the YouTube component */
                                videoId={videoId}
                                opts={playerOpts}
                                onError={handlePlayerError}
                                onEnd={onVideoEnd} 
                                className="full-screen-player-iframe"
                            />
                        ) : (
                            <div className="video-error-box">Video content unavailable.</div>
                        )}
                    </div>
                    
                    {/* VIDEO DETAILS (Below the player) */}
                    <div className="modal-video-details">
                        <h2>{currentVideo.title}</h2>
                        <p className="modal-meta">Grade/Year: {currentVideo.class} | Original Year: {currentVideo.year}</p>
                    </div>
                </div>

            </div>
        </div>
    );
};

// =======================================================================
// 5. MAIN SCREEN COMPONENT (DashboardScreen)
// =======================================================================

export default function DashboardScreen() {
    const [videos, setVideos] = useState(null);
    const [loading, setLoading] = useState(false); 
    const [fetchError, setFetchError] = useState(null);
    
    // Tracks the selected class/year before fetching videos
    const [selectedClass, setSelectedClass] = useState(null); 
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentVideoIndex, setCurrentVideoIndex] = useState(null);
    const [focusedVideoId, setFocusedVideoId] = useState(null);

    const handleCloseModal = useCallback(() => {
        if (document.fullscreenElement) {
            exitFullscreen();
        }
        setIsModalOpen(false);
        setCurrentVideoIndex(null);
        setFocusedVideoId(null);
        
        // Return to the START/Class Selection screen
        setSelectedClass(null); 
        setVideos(null); 
    }, []);

    const fetchVideosForClass = useCallback(async (classYear) => {
        setLoading(true);
        setFetchError(null); 
        setVideos(null);

        // Use the selected class/year for the API filter
        const apiUrl = `${API_BASE_URL}?class_filter=${classYear}`;
        
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! Status: ${response.status}. Details: ${errorText.substring(0, 50)}...`);
            }
            const data = await response.json(); 
            if (!Array.isArray(data)) {
                 throw new Error("API returned unexpected data format (not an array).");
            }
            const videoData = data || [];
            setVideos(videoData);

            if (videoData.length > 0) {
                 // 🛑 FIX: Immediately set state to open the modal and start the first video
                 setCurrentVideoIndex(0);
                 setIsModalOpen(true);
                 setFocusedVideoId(videoData[1]?.id || null);
            } else {
                 setFetchError(`No videos found for Class ${classYear}. Please try another class.`);
                 // If no videos, exit fullscreen if it was requested
                 if (document.fullscreenElement) exitFullscreen();
            }
            
        } catch (error) {
            console.error("API Fetch Exception:", error);
            setFetchError(`Fetch failed: ${error.message || "An unknown error occurred during video fetch."}`);
            setVideos([]);
            if (document.fullscreenElement) exitFullscreen();
        } finally {
            setLoading(false);
        }
    }, []);

    // Called when a class image is selected
    const handleClassSelect = useCallback((classYear) => {
        setSelectedClass(classYear);
        fetchVideosForClass(classYear);
        
        // 🛑 FIX: Execute fullscreen request here, tied to the user's click,
        // which resolves autoplay permissions.
        requestFullscreen(document.documentElement); 
    }, [fetchVideosForClass]);


    // Trigger Fullscreen API call here (User Gesture) - now only used for video selection within the modal
    const handleVideoSelect = (index) => {
        if (!videos || videos.length === 0) return;
        
        setCurrentVideoIndex(index);
        setIsModalOpen(true);
        setFocusedVideoId(videos[index + 1]?.id || null);
        
        // requestFullscreen(document.documentElement); // No longer needed here as it runs in handleClassSelect
    };

    const handleVideoEnd = () => {
        if (videos && currentVideoIndex !== null) {
            const nextIndex = currentVideoIndex + 1;
            if (nextIndex < videos.length) {
                setCurrentVideoIndex(nextIndex);
                setFocusedVideoId(videos[nextIndex + 1]?.id || null);
            } else {
                handleCloseModal();
            }
        }
    };

    // useEffect for ESCAPE Key/Back Button & D-Pad Navigation
    useEffect(() => {
        if (!isModalOpen || !videos || videos.length === 0) return;

        const handleRemoteNavigation = (event) => {
            const relatedVideos = videos.slice(currentVideoIndex + 1);
            
            // Check for Enter/Select button press
            if (event.key === 'Enter' && focusedVideoId) {
                event.preventDefault();
                event.stopPropagation();
                
                const selectIndex = videos.findIndex(v => v.id === focusedVideoId);
                if (selectIndex !== -1) {
                    setCurrentVideoIndex(selectIndex); 
                    setFocusedVideoId(videos[selectIndex + 1]?.id || null); 
                }
                return;
            }

            // Check for D-Pad (Left/Right arrow keys for horizontal list)
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                if (relatedVideos.length === 0) return;

                const focusedListIndex = relatedVideos.findIndex(v => v.id === focusedVideoId);

                let nextListIndex;

                if (event.key === 'ArrowRight') {
                    nextListIndex = (focusedListIndex + 1) % relatedVideos.length;
                } else {
                    nextListIndex = (focusedListIndex - 1 + relatedVideos.length) % relatedVideos.length;
                }
                
                event.preventDefault();
                setFocusedVideoId(relatedVideos[nextListIndex].id);
                return;
            }

            // ESCAPE key (Back Button) handling
            if (event.key === 'Escape') {
                event.preventDefault(); 
                handleCloseModal();     
            }
        };

        window.addEventListener('keydown', handleRemoteNavigation);

        return () => {
            window.removeEventListener('keydown', handleRemoteNavigation);
        };
    }, [isModalOpen, videos, currentVideoIndex, focusedVideoId, handleCloseModal]); 


    // --- Conditional Rendering ---

    // 1. Show Class Filter Screen if no class is selected
    if (selectedClass === null) {
        return <ClassFilterScreen onSelectClass={handleClassSelect} />;
    }
    
    // 2. Show Loading or Error after a class has been selected
    if (loading || fetchError || !videos || !isModalOpen) {
        
        // If loading, show spinner
        if (loading) {
            return (
                <div className="center-container">
                    <div className="spinner"></div>
                    <p className="loading-text">Loading videos for Class {selectedClass}...</p>
                </div>
            );
        }

        // If videos array is empty OR fetch failed, show error/go back button
        return (
            <div className="center-container" style={{padding: 0, height: '100vh'}}>
                <h1 className="header">Error / No Content</h1>
                <div className="no-content-container">
                    <p className="no-content-text">Content not available or session ended.</p>
                    <p className="info-text">{fetchError || `No videos found for Class ${selectedClass}.`}</p>
                    
                    <button 
                        onClick={() => handleCloseModal()} 
                        className="refresh-button"
                        tabIndex={0} 
                    >
                        GO BACK TO CLASS SELECTION
                    </button>
                </div>
            </div>
        );
    }
    
    // 3. Main Render: Only the modal is visible when active
    return (
        <div className="container" style={{padding: 0}}>
            {isModalOpen && videos && (
                <VideoPlayerModal
                    videos={videos}
                    currentIndex={currentVideoIndex}
                    onClose={handleCloseModal}
                    onSelectVideo={handleVideoSelect}
                    onVideoEnd={handleVideoEnd}
                    focusedVideoId={focusedVideoId} 
                />
            )}
        </div>
    );
}