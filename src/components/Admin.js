// src/components/Admin.js

import React, { useState, useEffect, useCallback } from 'react';
import Login from './Login';
import ResetPassword from './ResetPassword';
import '../App1.css'; // Keep or remove based on your setup

// --- API Configuration ---
const API_BASE_URL = 'https://lms.childinfo.in'; 
const API_PREFIX = '/web_php';

// --- HELPER FUNCTIONS ---
const getYouTubeVideoId = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(?:embed|v)\/))([^&?]+)/);
  return match ? match[1] : null;
};

/**
 * Groups a flat array of video objects into an object where keys are subjects.
 * @param {Array<Object>} videoList 
 * @returns {Object<string, Array<Object>>}
 */
const groupVideosBySubject = (videoList) => {
    return videoList.reduce((acc, video) => {
        const subject = video.subject || 'Uncategorized'; // Default subject if missing
        if (!acc[subject]) {
            acc[subject] = [];
        }
        acc[subject].push(video);
        return acc;
    }, {});
};
// --- END HELPER FUNCTIONS ---

function Admin() { 
  // State for Authentication and View Management
  const [authToken, setAuthToken] = useState(localStorage.getItem('adminAuthToken'));
  const [adminView, setAdminView] = useState(authToken ? 'dashboard' : 'login');
  
  // --- VIDEO MANAGEMENT STATE ---
  const [activePage, setActivePage] = useState('add'); 
  const [videos, setVideos] = useState([]);
  const [classFilter, setClassFilter] = useState('All'); // 👈 NEW FILTER STATE
  
  const [videoForm, setVideoForm] = useState({
    title: '',
    description: '',
    youtubeLink: '', 
    videoClass: '',
    videoYear: '',
    videoSubject: '',
  });
  
  const [message, setMessage] = useState('');
  const [apiError, setApiError] = useState(null); 

  // --- AUTH HANDLERS ---
  const handleLoginSuccess = (token) => {
    localStorage.setItem('adminAuthToken', token);
    setAuthToken(token);
    setAdminView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuthToken');
    setAuthToken(null);
    setAdminView('login');
    setMessage('Logged out successfully.');
  };
  
  // --- DASHBOARD LOGIC ---
  
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setVideoForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));
  };

  // 1. UPDATED fetchVideos: Accepts classFilter
  const fetchVideos = useCallback(async (filter) => {
    if (!authToken) return; 
    
    setApiError(null);
    try {
      // Use the filter in the API request URL
      const url = `${API_BASE_URL}${API_PREFIX}/get_videos.php?class_filter=${filter}`;
      const response = await fetch(url); 
      
      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      if (Array.isArray(data)) {
        setVideos(data);
      } else {
        console.error("API did not return an array for videos. Received:", data);
        setVideos([]);
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
      setApiError(`Connection failed: ${error.message}.`);
      setVideos([]);
    }
  }, [authToken]);

  // 2. UPDATED useEffect: Triggers fetch on authToken or classFilter change
  useEffect(() => {
    if (authToken) {
      // Pass the current classFilter to fetchVideos
      fetchVideos(classFilter);
    } else {
      setVideos([]);
    }
  }, [authToken, fetchVideos, classFilter]); // 👈 ADDED classFilter dependency

  const handleAddVideo = async (e) => {
    e.preventDefault();
    setMessage('');
    setApiError(null);
    
    if (!authToken) {
        setMessage('Error: You must be logged in to add videos.');
        return;
    }

    const { title, description, youtubeLink, videoClass, videoYear, videoSubject } = videoForm;

    if (!youtubeLink || !videoSubject) {
      setMessage('YouTube Link and Subject are required.');
      return;
    }
    
    const videoId = getYouTubeVideoId(youtubeLink);
    if (!videoId) {
        setMessage('Invalid YouTube link format. Please check the URL.');
        return;
    }
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('youtube_link', youtubeLink);
    formData.append('class', videoClass);
    formData.append('year', videoYear);
    formData.append('subject', videoSubject); 
    
    try {
      const response = await fetch(`${API_BASE_URL}${API_PREFIX}/add_video.php`, {
        method: 'POST',
        body: formData, 
      });

      if (!response.ok) {
        let errorMsg = 'Failed to add video.';
        try {
             const errorData = await response.json();
             errorMsg = errorData.message || errorMsg;
        } catch (jsonError) {
             errorMsg = `Server error (${response.status} ${response.statusText}). Check network tab.`;
        }
        throw new Error(errorMsg);
      }
      
      const successData = await response.json(); 
      setMessage(successData.message || 'Video added successfully! ✅');
      
      setVideoForm({
        title: '',
        description: '',
        youtubeLink: '',
        videoClass: '',
        videoYear: '',
        videoSubject: '',
      });
      
      // Refresh with the current filter applied
      fetchVideos(classFilter); 
    } catch (error) {
      setMessage(`Failed: ${error.message}`);
      console.error(error);
    }
  };

  const handleDeleteVideo = async (id) => {
    if (!authToken) {
        setApiError('Error: You must be logged in to delete videos.');
        return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${API_PREFIX}/delete_video.php`, {
        method: 'POST', 
        headers: {
          'Content-Type': 'application/json', 
        },
        body: JSON.stringify({ id: id }), 
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete video.');
      }
      
      const successData = await response.json();
      setMessage(successData.message); 

      setVideos(videos.filter((v) => v.id !== id));
      
    } catch (error) {
      console.error("Error deleting video:", error);
      setApiError(`Deletion failed: ${error.message}`);
    }
  };

  const handleViewVideo = (link) => {
    window.open(link, '_blank');
  };

  // --- CONDITIONAL RENDERING ---

  if (adminView === 'login') {
    return (
        <Login 
            onLoginSuccess={handleLoginSuccess}
            onNavigateReset={() => setAdminView('reset')}
        />
    );
  }

  if (adminView === 'reset') {
    return (
        <ResetPassword
            onNavigateLogin={() => setAdminView('login')}
        />
    );
  }

  // Group videos for display
  const groupedVideos = groupVideosBySubject(videos);
  const subjectNames = Object.keys(groupedVideos).sort();

  // Assuming a list of possible classes for the dropdown
  // NOTE: You may need to dynamically fetch this list from your API
  const classOptions = ['All', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'];


  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Admin Portal</h2>
        <nav>
          <button 
            className={activePage === 'add' ? 'active' : ''} 
            onClick={() => { setActivePage('add'); setApiError(null); }}>
            ➕ Add New Video
          </button>
          <button 
            className={activePage === 'manage' ? 'active' : ''} 
            onClick={() => { setActivePage('manage'); setMessage(''); }}>
            📂 Manage Videos
          </button>
          <button className="logout-button" onClick={handleLogout}>
            🔒 Logout
          </button> 
        </nav>
      </aside>

      {/* Main Content */}
      <main className="content">
        {activePage === 'add' && (
          <section>
            <h2>Add New Video</h2>
            <form onSubmit={handleAddVideo}>
              <input type="text" name="title" value={videoForm.title} onChange={handleFormChange} placeholder="Title" required />
              <textarea name="description" value={videoForm.description} onChange={handleFormChange} placeholder="Description"></textarea>
              <input 
                type="url" 
                name="youtubeLink" 
                value={videoForm.youtubeLink} 
                onChange={handleFormChange} 
                placeholder="YouTube Link (e.g., https://youtu.be/dQw4w9WgXcQ)" 
                required 
              />
              <input 
                type="text" 
                name="videoSubject" 
                value={videoForm.videoSubject} 
                onChange={handleFormChange} 
                placeholder="Subject (e.g., Maths, Science)" 
                required 
              />
              <input type="text" name="videoClass" value={videoForm.videoClass} onChange={handleFormChange} placeholder="Class" required />
              <input type="number" name="videoYear" value={videoForm.videoYear} onChange={handleFormChange} placeholder="Year" required />
              
              <button type="submit">Add Video</button>
            </form>
            {message && <p className="message">{message}</p>}
          </section>
        )}

        {activePage === 'manage' && (
          <section>
            <h2>Manage Videos</h2>
            {apiError && <p className="error-message" style={{ color: 'red', fontWeight: 'bold' }}>⚠️ API Connection Error: {apiError}</p>}
            
            {/* 3. CLASS FILTER SELECTOR */}
            <div className="filter-group" style={{ marginBottom: '20px' }}>
                <label htmlFor="class-filter" style={{ marginRight: '10px', fontWeight: 'bold' }}>Filter by Class:</label>
                <select 
                    id="class-filter" 
                    value={classFilter} 
                    onChange={(e) => setClassFilter(e.target.value)}
                >
                    {classOptions.map(cls => (
                        <option key={cls} value={cls}>{cls}</option>
                    ))}
                </select>
            </div>

            {videos.length === 0 ? (
              <p>{apiError ? "Cannot load videos due to a connection error." : "No videos found for this class. Start by adding one."}</p>
            ) : (
              // 4. DISPLAY VIDEOS GROUPED BY SUBJECT
              <div>
                {subjectNames.map(subject => (
                    <div key={subject} className="subject-group">
                        <h3 style={{ borderBottom: '2px solid #ccc', paddingBottom: '5px', marginTop: '30px' }}>
                            📚 {subject}
                        </h3>
                        <div className="video-grid">
                            {groupedVideos[subject].map((video) => {
                                const thumbnailUrl = video.thumbnail_url; 
                                
                                return (
                                    <div key={video.id} className="video-card">
                                        {thumbnailUrl ? (
                                            <img 
                                                src={thumbnailUrl} 
                                                alt={`Thumbnail for ${video.title}`} 
                                                className="video-thumbnail"
                                            />
                                        ) : (
                                            <div className="video-thumbnail placeholder">No Image</div>
                                        )}
                                        <h4>{video.title}</h4>
                                        <p className="card-meta">
                                            <strong>Class:</strong> {video.class}, 
                                            <strong>Year:</strong> {video.year}
                                            <br />
                                            {video.description && `Description: ${video.description}`}
                                        </p>
                                        <div className="video-actions">
                                            <button onClick={() => handleViewVideo(video.youtube_link)} className="view-button">View</button>
                                            <button onClick={() => handleDeleteVideo(video.id)} className="delete-button">Delete</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default Admin;