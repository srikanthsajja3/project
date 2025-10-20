import React from 'react';

const GlobalStyles = () => (
    <style>
        {`
        /* Setup for TV/Large Screen Viewport */
        body {
            background-color: #0d1117;
            color: #c9d1d9;
            font-family: 'Inter', sans-serif;
            margin: 0;
            padding: 0;
            overflow-y: scroll; /* Keep scrolling only on the main screen */
        }
        
        .center-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;
            min-height: 100vh;
            width: 100%;
            box-sizing: border-box;
        }

        .header {
            color: #58a6ff;
            margin: 40px 0 30px 0;
            font-size: 2.5rem;
            text-shadow: 0 0 10px rgba(88, 166, 255, 0.5);
        }

        /* Grid Styling */
        .class-selection-grid, .video-grid-container {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 20px;
            width: 90%;
            max-width: 1400px;
            padding: 20px 0;
        }

        .class-card-button, .video-thumbnail-button {
            aspect-ratio: 16/9;
            border: none;
            cursor: pointer;
            background-size: cover;
            background-position: center;
            background-color: #21262d;
            border-radius: 12px;
            overflow: hidden;
            position: relative;
            transition: all 0.2s ease-in-out;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
            outline: none;
        }

        /* Focus/Hover State for TV Remote */
        .class-card-button:hover, .video-thumbnail-button:hover,
        .class-card-button:focus, .video-thumbnail-button:focus {
            transform: scale(1.05);
            border: 4px solid #58a6ff;
            box-shadow: 0 0 20px #58a6ff;
        }
        
        .class-label-overlay, .thumbnail-title-overlay {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: linear-gradient(to top, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0));
            color: white;
            padding: 15px 10px;
            font-size: 1.2rem;
            font-weight: 600;
            text-align: center;
        }

        /* Button Styling */
        .refresh-button {
            padding: 12px 25px;
            font-size: 1rem;
            font-weight: 700;
            border: 2px solid #58a6ff;
            background-color: #58a6ff;
            color: #0d1117;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
            outline: none;
            margin-bottom: 20px;
        }

        .refresh-button:focus, .refresh-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(88, 166, 255, 0.4);
        }

        .refresh-button.secondary {
            background-color: transparent;
            color: #58a6ff;
        }
        
        /* Loading Spinner */
        .spinner {
            border: 6px solid #21262d;
            border-top: 6px solid #58a6ff;
            border-radius: 50%;
            width: 60px;
            height: 60px;
            animation: spin 1s linear infinite;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .loading-text, .no-content-text {
            margin-top: 20px;
            font-size: 1.2rem;
            color: #8b949e;
        }

        /* Video Player Specific Styles */
        .video-player-container {
            width: 90%;
            max-width: 1200px;
            aspect-ratio: 16/9;
            box-shadow: 0 0 40px rgba(0, 0, 0, 0.8);
            border-radius: 12px;
            overflow: hidden;
            margin-top: 20px;
        }
        
        /* Ensures YouTube iframe fits container */
        .youtube-iframe {
            display: block;
            width: 100%;
            height: 100%;
            border: none;
        }
        `}
    </style>
);

export default GlobalStyles;