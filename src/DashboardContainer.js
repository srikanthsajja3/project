// src/DashboardContainer.js - FINAL CORRECTED VERSION

import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom'; 
import ClassFilterScreen from './components/ClassFilterScreen';
import VideoListSection from './components/VideoListSection';

const API_BASE_URL = 'https://vrplay.in/lms/lms.php';

function DashboardContainer() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams(); 
    
    // Initialize state by reading the 'class' param from the URL
    const initialClass = searchParams.get('class');
    
    const [videos, setVideos] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    // Use the URL param for the initial class state
    const [selectedClass, setSelectedClass] = useState(initialClass); 
    
    // API Call to fetch video list (Logic remains the same)
    const fetchVideosForClass = useCallback(async (classYear) => {
        if (!classYear) return;
        setLoading(true);
        setFetchError(null);
        setVideos(null);

        const apiUrl = `${API_BASE_URL}?class_filter=${classYear}`;
        
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            const data = await response.json();
            
            if (!Array.isArray(data)) {
                setVideos([]);
                setFetchError(`No videos found for Class ${classYear}.`);
                return;
            }
            
            setVideos(data || []);

            if (data.length === 0) {
                setFetchError(`No videos found for Class ${classYear}.`);
            }
            
        } catch (error) {
            console.error("API Fetch Exception:", error);
            setFetchError(`Failed to load videos: ${error.message}`);
            setVideos([]);
        } finally {
            setLoading(false);
        }
    }, []);
    
    // EFFECT 1: Fetch videos on mount if class is present in URL
    useEffect(() => {
        if (selectedClass && !videos) {
            fetchVideosForClass(selectedClass);
        }
    }, [selectedClass, videos, fetchVideosForClass]);

    // EFFECT 2: Synchronize state when URL parameter changes (e.g., via browser back/forward)
    useEffect(() => {
        const classFromUrl = searchParams.get('class');
        if (classFromUrl !== selectedClass) {
            setSelectedClass(classFromUrl);
            if (classFromUrl) {
                fetchVideosForClass(classFromUrl);
            } else {
                setVideos(null);
                setFetchError(null);
            }
        }
    }, [searchParams, selectedClass, fetchVideosForClass]);


    const handleClassSelect = useCallback((classYear) => {
        setSelectedClass(classYear);
        // 👈 ROUTER FIX: Use setSearchParams to update the URL
        setSearchParams({ class: classYear }); 
        fetchVideosForClass(classYear);
    }, [fetchVideosForClass, setSearchParams]);

    // Redirection to Standalone Player
    const handleVideoSelect = useCallback((index) => {
        if (!videos || videos.length === 0) return;
        
        const videoLink = videos[index].youtube_link;
        if (!videoLink) {
            console.error("Video link missing.");
            return;
        }

        const encodedVideoLink = encodeURIComponent(videoLink);
        // 👈 ROUTER FIX: Use navigate to switch to the player route safely.
        navigate(`/player?videoUrl=${encodedVideoLink}`); 

    }, [videos, navigate]);
    
    const handleClassChange = useCallback(() => {
        setSelectedClass(null);
        setVideos(null);
        setFetchError(null);
        // 👈 ROUTER FIX: Clear URL parameters to show ClassFilterScreen
        setSearchParams({});
    }, [setSearchParams]);

    // --- RENDER LOGIC ---
    if (selectedClass === null || selectedClass === undefined) {
        return <ClassFilterScreen onSelectClass={handleClassSelect} />;
    }
    
    if (loading || fetchError || !videos) {
        if (loading) {
             return (
                <div className="center-container" style={{height: '100vh', justifyContent: 'center'}}>
                    <div className="spinner"></div>
                    <p className="loading-text">Loading videos for Class {selectedClass}...</p>
                </div>
            );
        }
        
        return (
            <div className="center-container" style={{padding: '20px', height: '100vh', justifyContent: 'center', alignItems: 'center'}}>
                <div className="no-content-container" style={{textAlign: 'center'}}>
                    <h1 className="header">Content Not Available</h1>
                    <p className="no-content-text">{fetchError || `No videos found for Class ${selectedClass}.`}</p>
                    <button 
                        onClick={handleClassChange}
                        className="refresh-button"
                        tabIndex={0}
                        style={{marginTop: '20px'}}
                    >
                        ← BACK TO CLASS SELECTION
                    </button>
                </div>
            </div>
        );
    }
    
    if (videos && videos.length > 0) {
        return (
            <VideoListSection 
                videos={videos}
                selectedClass={selectedClass}
                onVideoSelect={handleVideoSelect}
                onClassChange={handleClassChange}
            />
        );
    }

    return null;
}

export default DashboardContainer;