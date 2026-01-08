import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api/v1', // Example base URL
  timeout: 6000,
  headers: { 'Content-Type': 'application/json' },
});

export const getPlaylistService = (long: number, lat: number) => {
  return apiClient.get('/get-playlist', {
    params: { long, lat },
  });
};

export const uploadSongService = (file: File, title: string, duration: number, artist: string, language: string) => {
  const formData = new FormData();
  formData.append('file', file);
    formData.append('title', title);
    formData.append('duration', duration.toString());
    formData.append('artist', artist);
    formData.append('language', language);
    return apiClient.post('/upload-song', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};