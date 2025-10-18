"use client";
import { useRef, useState, useEffect } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Volume1,
  Maximize,
  Minimize,
  SkipForward,
  SkipBack,
  PictureInPicture2,
  Loader2,
  Settings,
} from "lucide-react";
import { toArabicDigits } from "@/lib/utils";

export default function ProFancyVideoPlayer({
  src,
  poster,
  autoPlay = false,
  pauseOnScroll = true,
  isVisible = true,
  className = "",
  locale = "en",
}) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [lastMove, setLastMove] = useState(Date.now());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showCenterButton, setShowCenterButton] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60).toString().padStart(2, "0");
    const formatted = `${minutes}:${seconds}`;
    return locale === "ar" ? toArabicDigits(formatted) : formatted;
  };

  useEffect(() => {
    const handleMouseMove = () => {
      setShowControls(true);
      setShowCenterButton(true);
      setLastMove(Date.now());
    };
    window.addEventListener("mousemove", handleMouseMove);

    const interval = setInterval(() => {
      if (Date.now() - lastMove > 3000 && isPlaying) {
        setShowControls(false);
        setShowCenterButton(false);
      }
    }, 1000);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearInterval(interval);
    };
  }, [lastMove, isPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (autoPlay && isVisible) {
      video.muted = !userInteracted;
      video.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [isVisible, autoPlay, userInteracted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handleEnded = () => {
      setIsPlaying(false);
      setShowCenterButton(true);
    };
    video.addEventListener("ended", handleEnded);
    return () => video.removeEventListener("ended", handleEnded);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
      setShowCenterButton(false);
    } else {
      video.pause();
      setIsPlaying(false);
      setShowCenterButton(true);
    }
  };

  const handleVolumeChange = (e) => {
    const value = parseFloat(e.target.value);
    setVolume(value);
    const video = videoRef.current;
    if (video) {
      video.volume = value;
      setIsMuted(value === 0);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleProgress = (e) => {
    const video = videoRef.current;
    const value = parseFloat(e.target.value);
    if (video) {
      video.currentTime = (value / 100) * video.duration;
      setProgress(value);
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video) {
      setProgress((video.currentTime / video.duration) * 100);
    }
  };

  const toggleFullscreen = () => {
    const videoContainer = videoRef.current.parentElement;
    if (!document.fullscreenElement) {
      videoContainer.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const togglePiP = async () => {
    const video = videoRef.current;
    if (video) {
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    }
  };

  const skipTime = (seconds) => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = Math.min(Math.max(video.currentTime + seconds, 0), video.duration);
    }
  };

  const handleSpeedChange = (rate) => {
    setPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
    setShowSpeedMenu(false);
  };

  return (
    <div className={`relative group bg-black ${className} overflow-hidden `}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay && isVisible}
        muted={autoPlay && !userInteracted}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        className="w-full h-full object-cover rounded-2xl"
      ></video>

      {/* Loader overlay */}
      <div className={`absolute inset-0 bg-black flex justify-center items-center z-30 transition-opacity duration-500 ${isBuffering ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        <Loader2 className="w-12 h-12 animate-spin text-[#8A1538]" />
      </div>

      {/* Top progress bar */}
      <div className="absolute top-0 left-0 h-0.5 bg-[#8A1538] transition-all" style={{ width: `${progress}%` }}></div>

      {/* Center play button */}
      <button
        onClick={() => {
          const video = videoRef.current;
          if (!video) return;
          if (!userInteracted) {
            setUserInteracted(true);
            video.muted = false;
            setIsMuted(false);
          }
          togglePlay();
        }}
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#8A1538] rounded-full p-5 md:p-6 shadow-lg transition-transform duration-300 ${showCenterButton && !isPlaying && !isBuffering ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"}`}
      >
        <Play className="text-white w-8 md:w-10 h-8 md:h-10" />
      </button>

      {/* Controls */}
      <div className={`absolute bottom-0 w-full bg-gradient-to-t from-black/70 via-black/50 to-transparent p-2 md:p-3 space-y-1 md:space-y-2 transition-opacity duration-500 ${showControls ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        <input type="range" min="0" max="100" value={progress} onChange={handleProgress} className="w-full h-1 accent-[#8A1538] cursor-pointer" />

        <div className="flex flex-wrap justify-between items-center text-white text-[10px] sm:text-xs md:text-sm gap-y-2">
          {/* Left controls */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 md:gap-3">
            <button onClick={togglePlay} className="p-1 sm:p-1.5 md:p-2 rounded-full hover:bg-[#8A1538] transition">
              {isPlaying ? <Pause className="w-4 sm:w-5 h-4 sm:h-5" /> : <Play className="w-4 sm:w-5 h-4 sm:h-5" />}
            </button>
            <button onClick={() => skipTime(-10)} className="p-1 sm:p-1.5 md:p-2 rounded-full hover:bg-[#8A1538] transition">
              <SkipBack className="w-4 sm:w-5 h-4 sm:h-5" />
            </button>
            <button onClick={() => skipTime(10)} className="p-1 sm:p-1.5 md:p-2 rounded-full hover:bg-[#8A1538] transition">
              <SkipForward className="w-4 sm:w-5 h-4 sm:h-5" />
            </button>

            <div className="flex items-center gap-1 sm:gap-2">
              <button onClick={toggleMute} className="p-1 sm:p-1.5 md:p-2 rounded-full hover:bg-[#8A1538] transition">
                {isMuted || volume === 0 ? <VolumeX className="w-4 sm:w-5 h-4 sm:h-5" /> : volume < 0.5 ? <Volume1 className="w-4 sm:w-5 h-4 sm:h-5" /> : <Volume2 className="w-4 sm:w-5 h-4 sm:h-5" />}
              </button>
              <input type="range" min="0" max="1" step="0.01" value={volume} onChange={handleVolumeChange} className="w-12 sm:w-14 md:w-20 accent-[#8A1538] cursor-pointer hidden sm:block" />
            </div>

            <span className="block w-full sm:w-auto text-[10px] sm:text-xs md:text-sm mt-1 sm:mt-0">
              {formatTime(videoRef.current?.currentTime || 0)} / {formatTime(duration)}
            </span>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-3 rtl:mr-auto ltr:ml-auto">
            <div className="relative">
              <button onClick={() => setShowSpeedMenu(!showSpeedMenu)} className="p-1 sm:p-1.5 md:p-2 rounded-full hover:bg-[#8A1538] transition text-[10px] sm:text-xs md:text-sm">
                <Settings />
              </button>
              {showSpeedMenu && (
                <div className="absolute bottom-10 right-0 w-20 bg-black/90 rounded-md shadow-lg flex flex-col py-1 overflow-hidden">
                  {[0.25, 0.5, 1, 1.25, 1.5, 2].map(rate => (
                    <button key={rate} onClick={() => handleSpeedChange(rate)} className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-white hover:bg-[#8A1538] transition truncate">
                      {locale === "ar" ? toArabicDigits(rate.toString()) : rate}x
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={togglePiP} className="p-1 sm:p-1.5 md:p-2 rounded-full hover:bg-[#8A1538] transition">
              <PictureInPicture2 className="w-4 sm:w-5 h-4 sm:h-5" />
            </button>
            <button onClick={toggleFullscreen} className="p-1 sm:p-1.5 md:p-2 rounded-full hover:bg-[#8A1538] transition">
              {isFullscreen ? <Minimize className="w-4 sm:w-5 h-4 sm:h-5" /> : <Maximize className="w-4 sm:w-5 h-4 sm:h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}