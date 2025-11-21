import React, { useEffect, useCallback } from 'react';

// Helper function needed for this component
const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(?:embed|v)\/))([^&?]+)/);
    return match ? match[1] : null;
};

const StandaloneVideoPlayer = () => {
    // Read video link from URL query parameter ?videoUrl=...
    const queryParams = new URLSearchParams(window.location.search);
    const videoUrl = queryParams.get('videoUrl'); 
    const videoId = getYouTubeVideoId(videoUrl);

    // Function to handle navigating back using browser history
    const handleGoBack = useCallback(() => {
        // Since we navigate to /player using window.location.assign, 
        // window.history.back() will reliably take us back to the video list page.
        window.history.back();
    }, []);
    
    // TV Remote/Keyboard Navigation Listener for ESC/Back button
    useEffect(() => {
        const handleKeyDown = (event) => {
            // Key codes for 'Escape' and 'Backspace' on standard remotes/keyboards
            if (event.key === 'Escape' || event.key === 'Backspace') {
                event.preventDefault();
                handleGoBack();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleGoBack]);

    // Construct the embed URL manually
    // Construct the embed URL manually
    const embedUrl = videoId 
        ? `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&origin=${encodeURIComponent(window.location.origin)}&fs=1&controls=1&enablejsapi=1&mute=0&playsinline=1`
        // 👆 Added &mute=0&playsinline=1 for reliable, unmuted playback
        : '';
    
    if (!videoId) {
        return (
            <div className="center-container" style={{padding: '50px', textAlign: 'center', height: '100vh', justifyContent: 'center'}}>
                <h1 className="header">Video Content Unavailable</h1>
                <p className="no-content-text">
                    Please ensure a valid YouTube link is provided in the URL.
                </p>
                <button 
                    onClick={handleGoBack}
                    className="refresh-button"
                    tabIndex={0}
                    style={{marginTop: '20px'}}
                >
                    ← Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="center-container" style={{height: '100vh', padding: '0', flexDirection: 'column', justifyContent: 'center'}}>
            
            {/* The iframe is the core of the full-screen player experience */}
            <div className="video-player-container" >
                <iframe
                    title="YouTube Video Player"
                    className="youtube-iframe"
                    src={embedUrl}
                    // Crucial for allowing fullscreen to be triggered by the user/remote
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    tabIndex="0"
                    // Add autofocus to the iframe for immediate TV remote control
                    onLoad={(e) => e.target.focus()} 
                    style={{ display: 'block' }}
                ></iframe>
            </div>
            
            {/* Overlay button/instruction for non-remote users */}
            <div style={{position: 'fixed', top: '10px', left: '10px', zIndex: 10}}>
                
            </div>
        </div>
    );
};

export default StandaloneVideoPlayer;