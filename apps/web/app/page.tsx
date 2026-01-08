"use client";
import React, { useState, useEffect } from 'react';
import { Music, Upload, Home, Play, Pause, SkipForward, SkipBack, MapPin, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getPlaylistService, uploadSongService } from '@/services';

type MoodType = 'HAPPY' | 'SAD' | 'CHILL' | 'ENERGETIC' | 'ANGRY' | 'RELAXED' | 'ROMANTIC' | 'FOCUS';

const MoodBadge = ({ mood }: { mood: MoodType }) => {
  const moodColors: Record<MoodType, string> = {
    HAPPY: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    SAD: 'bg-blue-100 text-blue-800 border-blue-300',
    CHILL: 'bg-green-100 text-green-800 border-green-300',
    ENERGETIC: 'bg-red-100 text-red-800 border-red-300',
    ANGRY: 'bg-orange-100 text-orange-800 border-orange-300',
    RELAXED: 'bg-teal-100 text-teal-800 border-teal-300',
    ROMANTIC: 'bg-pink-100 text-pink-800 border-pink-300',
    FOCUS: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${moodColors[mood] || 'bg-gray-100 text-gray-800'}`}>
      {mood}
    </span>
  );
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const HomePage = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<any | null>(null);
  const [allPlaylists, setAllPlaylists] = useState<any[]>([]);
  const [currentSong, setCurrentSong] = useState<any | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [location, setLocation] = useState<{ longitude: number; latitude: number } | null>(null);

  useEffect(() => {
    requestLocation();
  }, []);

  const requestLocation = () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { longitude, latitude } = position.coords;
        setLocation({ longitude, latitude });
        
        try {
          const response = await getPlaylistService(longitude, latitude);
          setPlaylist(response.data.playlist);
          setAllPlaylists(response.data.allPlaylists);
          if (response.data.playlist.songs.length > 0) {
            setCurrentSong(response.data.playlist.songs[0]);
          }
        } catch (err) {
          setError('Failed to fetch playlists');
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError('Unable to retrieve your location. Please enable location services.');
        setLoading(false);
      }
    );
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (!playlist || !currentSong) return;
    const currentIndex = playlist.songs.findIndex((s: any) => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % playlist.songs.length;
    setCurrentSong(playlist.songs[nextIndex]);
  };

  const handlePrevious = () => {
    if (!playlist || !currentSong) return;
    const currentIndex = playlist.songs.findIndex((s: any) => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + playlist.songs.length) % playlist.songs.length;
    setCurrentSong(playlist.songs[prevIndex]);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <Music className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-linear-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Moodify
              </h1>
              <p className="text-sm text-gray-600">AI-Powered Music Mood Classification</p>
            </div>
          </div>
          <Button onClick={() => onNavigate('upload')} className="bg-linear-to-r from-purple-600 to-pink-600">
            <Upload className="w-4 h-4 mr-2" />
            Upload Song
          </Button>
        </div>

        {/* Location Info */}
        {location && (
          <Alert className="mb-6 border-purple-200 bg-purple-50">
            <MapPin className="h-4 w-4 text-purple-600" />
            <AlertDescription className="text-purple-900">
              Playing music based on your location: {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E
            </AlertDescription>
          </Alert>
        )}

        {/* Error State */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-900">
              {error}
              <Button onClick={requestLocation} variant="outline" size="sm" className="ml-4">
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-purple-600" />
          </div>
        )}

        {/* Main Content */}
        {!loading && playlist && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Current Playlist */}
            <div className="lg:col-span-2">
              <Card className="border-0 pt-0 overflow-hidden shadow-lg">
                <CardHeader className="bg-linear-to-r p-2 from-purple-600 to-pink-600 text-white">
                  <CardTitle className="flex items-center justify-between">
                    <span>{playlist.name}</span>
                    <MoodBadge mood={playlist.mood} />
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    {playlist.songs && playlist.songs.map((song: any) => (
                      <div
                        key={song.id}
                        onClick={() => setCurrentSong(song)}
                        className={`p-4 rounded-lg cursor-pointer transition-all ${
                          currentSong?.id === song.id
                            ? 'bg-purple-100 border-2 border-purple-600'
                            : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{song.title}</h3>
                            <p className="text-sm text-gray-600">{song.artist}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            {song.mood && <MoodBadge mood={song.mood} />}
                            <span className="text-sm text-gray-600">{formatTime(song.duration)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* All Playlists Sidebar */}
            <div>
              <Card className="border-0 pt-0 overflow-hidden shadow-lg">
                <CardHeader className="bg-linear-to-r p-2 from-blue-600 to-cyan-600 text-white">
                  <CardTitle>All Playlists</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    {allPlaylists.map((pl) => (
                      <div
                        key={pl.id}
                        className="p-4 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer transition-all"
                      >
                        <h4 className="font-medium text-gray-900">{pl.name}</h4>
                        <div className="flex items-center justify-between mt-2">
                          <MoodBadge mood={pl.mood} />
                          {pl.isSystem && (
                            <span className="text-xs text-gray-500">System</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Music Player */}
        {currentSong && (
          <Card className="mt-6 border-0 pt-0 overflow-hidden shadow-2xl fixed bottom-0 left-0 right-0 rounded-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between max-w-6xl mx-auto">
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-900">{currentSong.title}</h3>
                  <p className="text-sm text-gray-600">{currentSong.artist}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <Button onClick={handlePrevious} variant="outline" size="icon" className="rounded-full">
                    <SkipBack className="w-5 h-5" />
                  </Button>
                  <Button
                    onClick={handlePlayPause}
                    size="icon"
                    className="w-14 h-14 rounded-full bg-linear-to-r from-purple-600 to-pink-600"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </Button>
                  <Button onClick={handleNext} variant="outline" size="icon" className="rounded-full">
                    <SkipForward className="w-5 h-5" />
                  </Button>
                </div>

                <div className="flex-1 flex justify-end items-center gap-3">
                  {currentSong.mood && <MoodBadge mood={currentSong.mood} />}
                  <span className="text-sm text-gray-600">{formatTime(currentSong.duration)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

const UploadPage = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [duration, setDuration] = useState('');
  const [language, setLanguage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: any) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = async () => {
    if (!file || !title || !duration || !artist || !language) {
      alert('Please fill in all fields');
      return;
    }

    setUploading(true);
    try {
      await uploadSongService(file, title, parseInt(duration), artist, language);
      setSuccess(true);
      setTimeout(() => {
        onNavigate('home');
      }, 2000);
    } catch (err) {
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <Music className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-linear-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Moodify
              </h1>
              <p className="text-sm text-gray-600">Upload Your Music</p>
            </div>
          </div>
          <Button onClick={() => onNavigate('home')} variant="outline">
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>

        {/* Upload Form */}
        <Card className="border-0 pt-0 overflow-hidden shadow-xl">
          <CardHeader className="bg-linear-to-r p-2 from-purple-600 to-pink-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-6 h-6" />
              Upload Song for AI Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            {success ? (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-900 text-center text-lg">
                  ✓ Song uploaded successfully! Redirecting to home...
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-6">
                <div>
                  <Label htmlFor="file" className="text-base font-semibold">Music File</Label>
                  <Input
                    id="file"
                    type="file"
                    accept="audio/*"
                    onChange={handleFileChange}
                    className="mt-2"
                    required
                  />
                  {file && (
                    <p className="text-sm text-gray-600 mt-2">Selected: {file.name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="title" className="text-base font-semibold">Song Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter song title"
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="artist" className="text-base font-semibold">Artist</Label>
                  <Input
                    id="artist"
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="Enter artist name"
                    className="mt-2"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration" className="text-base font-semibold">Duration (seconds)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="180"
                      className="mt-2"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="language" className="text-base font-semibold">Language</Label>
                    <Input
                      id="language"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      placeholder="English"
                      className="mt-2"
                      required
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={uploading}
                  className="w-full bg-linear-to-r from-purple-600 to-pink-600 h-12 text-base font-semibold"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing & Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 mr-2" />
                      Upload & Analyze Song
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 p-6 bg-white rounded-lg shadow-md">
          <h3 className="font-semibold text-lg mb-3">How it works:</h3>
          <ol className="space-y-2 text-sm text-gray-700">
            <li>1. Upload your music file (MP3, WAV, etc.)</li>
            <li>2. Our AI analyzes the mood and characteristics</li>
            <li>3. Song is automatically categorized and added to playlists</li>
            <li>4. Enjoy personalized recommendations based on mood!</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');

  return (
    <>
      {currentPage === 'home' && <HomePage onNavigate={setCurrentPage} />}
      {currentPage === 'upload' && <UploadPage onNavigate={setCurrentPage} />}
    </>
  );
}