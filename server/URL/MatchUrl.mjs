import { verify } from 'crypto';
import app from '../index.mjs';
import { DBManager } from '../sqlManager.mjs';
import passport from 'passport';

const isLoggedIn = (req, res, next) => {
    if (req.isAuthenticated())
        return next();

    return res.status(400).json({ message: "not authenticated" });
}
const dbManager = new DBManager();

app.post("/game", isLoggedIn, async (req, res) => {
    const { deckName } = req.body;
    if (!deckName) {
        return res.status(400).json({ message: "Deck name is required" });
    }
    try {
        const match = await dbManager.createMatch(req.user.idUser, deckName);
        return res.status(200).json(match);
    } catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});

app.get("/game", isLoggedIn, async (req, res) => {
    try {
        const matches = await dbManager.getMatchesByUser(req.user.idUser);
        return res.status(200).json(matches);
    } catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});

app.get("/game/:idMatch", isLoggedIn, async (req, res) => {
    const { idMatch } = req.params;
    try {
        const state = await dbManager.getStateMatch(idMatch, req.user.idUser);
        if (!state) {
            return res.status(404).json({ message: "Match not found" });
        }
        if (state.State === "NotFinished") {
            const gameTableInfo = await dbManager.gameStart(idMatch, req.user.idUser);
            const response = {
                State: state.State,
                gameTableInfo
            }
            return res.status(200).json(response);
        }
        return res.status(200).json(state);
    } catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});
app.get("/game/:idMatch/draw", isLoggedIn, async (req, res) => {
    const { idMatch } = req.params;
    try {
        const matchInfo = await dbManager.getMatchInfo(idMatch, req.user.idUser);
        if (!matchInfo) {
            return res.status(404).json({ message: "Match not found" });
        }
        const card = await dbManager.drawCard(idMatch, req.user.idUser, matchInfo);
        return res.status(200).json(card);
    } catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});
app.get("/game/:idMatch/history", isLoggedIn, async (req, res) => {
    const { idMatch } = req.params;
    try {
        let matchHistory;
        if (idMatch !== "allMatches") {
            const matchInfo = await dbManager.getMatchInfo(idMatch, req.user.idUser);
            if (!matchInfo) {
                return res.status(404).json({ message: "Match not found" });
            }
            matchHistory = await dbManager.getMatchHistory(idMatch, req.user.idUser);
        } else {
            matchHistory = await dbManager.getAllMatchesHistories(req.user.idUser);
        }
        return res.status(200).json(matchHistory);
    } catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});
app.post("/game/:idMatch", isLoggedIn, async (req, res) => {
    const { idMatch } = req.params;
    const body = req.body;
    if (!body) {
        return res.status(400).json({ message: "Card ID and result are required" });
    }
    try {
        let response = null;
        if (body.timer === true) {
            response = await dbManager.updateMatchTimer(idMatch, req.user.idUser, body.action);
        } else {
            response = await dbManager.createMatchHistory(idMatch, req.user.idUser, body.action.action);
        }
        const updatedState = await dbManager.updateMatchState(idMatch, req.user.idUser)
        response.State = updatedState.State;
        response.winned = updatedState.winned;
        if (updatedState.State != "NotFinished")
            return res.status(200).json(updatedState);
        else
            return res.status(200).json(response);
    } catch (error) {
        console.error(error);
        return res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
    }
});

