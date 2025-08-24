import app from '../index.mjs';
import { DBManager } from '../sqlManager.mjs';


const dbManager = new DBManager();

app.get("/anonym/Game", async (req, res) => {
    try{
        const response  = await dbManager.anonymStartGame();
        if (!response) {
            return res.status(404).json({ message: "No game found" });
        }
        return res.status(200).json(response);
    }
    catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});

app.post("/anonym/Game", async (req, res) => {
    const {action} = req.body;
    if (!action) {
        return res.status(400).json({ message: "Action is required" });
    }
    try {
        const result = await dbManager.getAnonymAction(action);
        return res.status(200).json(result);
    } catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});