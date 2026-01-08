import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
export const getPlaylist = async (req: Request, res: Response, next: NextFunction) => {
    const { long, lat } = req.query;
    const weatherData = await axios.get("http://localhost:3016", {
        params: {
            long,
            lat
        }
    });

    const weather = weatherData.data.data.weather;
    const recomandationData = await axios.get("http://localhost:3015", {
        params: {
            weather
        }
    });
    const mood = recomandationData.data.data.mood;
    console.log("Recommended mood:", mood);
    const playlistData = await axios.get("http://localhost:3014/mood/" + mood);
    const allPlaylist = await axios.get("http://localhost:3014");
    console.log({
        playlist: playlistData.data.data,
        allPlaylists: allPlaylist.data.data
    })

    res.status(200).json({
        playlist: playlistData.data.data,
        allPlaylists: allPlaylist.data.data
    });
}