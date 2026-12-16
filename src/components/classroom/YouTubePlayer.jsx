import React, { useState, useEffect } from 'react';
import { Play, AlertTriangle, ExternalLink } from 'lucide-react';
import './YouTubePlayer.css';

export default function YouTubePlayer({ videoId, title }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setIsLoading(false);
    setUnavailable(false);
  }, [videoId]);

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  const handlePlay = () => {
    setIsPlaying(true);
    setIsLoading(true);
  };

  if (unavailable) {
    return (
      <div className="youtube-player-wrapper">
        <div className="yt-player-fallback">
          <AlertTriangle size={34} />
          <h4>Video stream unavailable</h4>
          <p>
            YouTube could not be reached. This is usually a network or firewall
            restriction rather than a problem with the lesson.
          </p>
          <a className="yt-fallback-link" href={watchUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={15} />
            <span>Open lesson on YouTube</span>
          </a>
          <code className="yt-fallback-id">Video ID: {videoId}</code>
        </div>
      </div>
    );
  }

  return (
    <div className="youtube-player-wrapper">
      {!isPlaying && (
        <button type="button" className="yt-poster" onClick={handlePlay}>
          <img
            className="yt-poster-img"
            src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
            alt={title || 'Lesson thumbnail'}
            loading="lazy"
            onError={() => setUnavailable(true)}
          />
          <span className="yt-poster-shade" />
          <span className="yt-play-btn"><Play size={28} fill="currentColor" /></span>
          {title && <span className="yt-poster-title">{title}</span>}
        </button>
      )}

      {isPlaying && isLoading && (
        <div className="yt-player-loading">
          <div className="yt-player-spinner" />
          <span className="yt-player-loading-text">Loading HD Video Stream…</span>
        </div>
      )}

      {isPlaying && (
        <iframe
          className="yt-player-iframe"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&rel=0&modestbranding=1&autoplay=1`}
          title={title || 'Educational Video Lesson'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onLoad={() => setIsLoading(false)}
        />
      )}

      {isPlaying && (
        <a className="yt-open-external" href={watchUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={13} />
          <span>YouTube</span>
        </a>
      )}
    </div>
  );
}