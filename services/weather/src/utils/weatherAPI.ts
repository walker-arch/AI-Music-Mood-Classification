import axios from "axios"
import { WEATHER_API_KEY } from "../constant";

export const weatherAPI = async (long: string, lat: string): Promise<string> => {
    try {
        console.log("long: ",long)
        console.log("lat: ",lat)
        // return "Funny"; // Mocked response for testing
        const response = await axios.get(`https://api.weatherapi.com/v1/current.json`, {
            params: {
                key: WEATHER_API_KEY,
                q: `${lat},${long}`,
            },
        });
        return response.data.current.condition.text;
    } catch (error) {
        console.error("Error fetching weather data:", error);
        return "Unknown";
    }
}

// Example usage:
(async () => {
    const weather = await weatherAPI("77.7634", "30.0078");
    console.log(weather); // e.g., "Sunny"
})();