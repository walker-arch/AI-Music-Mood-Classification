import "dotenv/config"
import { app } from "./app";

import { NODE_ENV, PORT } from "./constant";


app.get("/health-check", (req, res) => {
    res.json({
        success: "true",
        message: "recommendation service is working"
    })
})

app.listen(PORT, () => {
    console.log(`Recommendation Server is running in ${NODE_ENV} environment at http://localhost:${PORT}`);
})