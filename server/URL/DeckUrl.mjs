import app from '../index.mjs';
import { DBManager } from '../sqlManager.mjs';
import passport from 'passport';

const isLoggedIn = (req, res, next) => {
    if (req.isAuthenticated())
        return next();
    return res.status(400).json({ message: "not authenticated" });
}
const dbManager = new DBManager();
{
    app.get('/deck', (req, res) => {
        dbManager.getDecks()
            .then(decks => res.json(decks))
            .catch(err => {
                console.error('Error fetching decks:', err);
                res.status(err.code || 500).send(err.message || 'Error fetching cards');
            });
    });
    app.get('/allDecks', isLoggedIn, (req, res) => {
        if (req.user.Role !== 'admin') {
            return res.status(403).json({ message: "Forbidden" });
        }
        dbManager.getAllDecks()
            .then(decks => res.json(decks))
            .catch(err => {
                console.error('Error fetching all decks:', err);
                res.status(err.code || 500).send(err.message || 'Error fetching cards');
            });
    }
    );
    app.get('/deck/:idDeck',isLoggedIn, (req, res) => {
        const id = req.params.idDeck;
        dbManager.getDeckInfoByMatch(id, req.user.idUser)
            .then(deck => {
                if (deck) {
                    res.json(deck);
                } else {
                    res.status(404).send('Deck not found');
                }
            })
            .catch(err => {
                console.error('Error fetching deck:', err);
                res.status(err.code || 500).send(err.message || 'Error fetching cards');
            });
    });
    app.post('/deck', isLoggedIn, (req, res) => {
        if (req.user.Role !== 'admin') {
            return res.status(403).json({ message: "Forbidden" });
        }
        const { Name, Description, Difficulty, Enabled } = req.body;
        if (!Name || !Description) {
            return res.status(400).json({ message: "Name and Description are required" });
        }
        dbManager.createDeck(Name, Description)
            .then(deck => res.status(201).json(deck))
            .catch(err => {                
                res.status(err.code || 500).send(err.message || 'Error fetching cards');
            });
    });

    app.delete('/deck/:Name', isLoggedIn, (req, res) => {
        if (req.user.Role !== 'admin') {
            return res.status(403).json({ message: "Forbidden" });
        }        
        const deckName = req.params.Name;
        dbManager.deleteDeck(deckName)
            .then(() => res.status(204).send("Deck deleted successfully"))
            .catch(err => {
                res.status(err.code || 500).send(err.message || 'Error fetching cards');
            });
    }
    );
    app.put('/deck/:Name', isLoggedIn, (req, res) => {
        if (req.user.Role !== 'admin') {
            return res.status(403).json({ message: "Forbidden" });
        }
        const deckName = req.params.Name;
        const { Name, Description, Difficulty, Enabled } = req.body;
        if (!Name || !Description || !Difficulty || Enabled === undefined) {
            return res.status(400).json({ message: "Name, Description, Difficulty and Enabled are required " });
        }
        dbManager.updateDeck(deckName, Name, Description, Difficulty, Enabled)
            .then(deck => res.json(deck))
            .catch(err => {
                console.error('Error updating deck:', err);
                res.status(err.code || 500).send(err.message || 'Error fetching cards');
            });
    });
}

//Card Calls
{
    

    app.post('/deck/:Name/card', isLoggedIn, async (req, res) => {
        if (req.user.Role !== 'admin') {
            return res.status(403).json({ message: "Forbidden" });
        }
        const deckName = req.params.Name;
        try {
            const { Name, Description, cardIndex } = req.body;
            const card = await dbManager.createCard( Name, Description, cardIndex,deckName);
            res.status(201).json(card);
        } catch (err) {
            console.error('Error creating card:', err);
            res.status(err.code || 500).send(err.message || 'Error fetching cards');
        }
    });

    app.delete('/deck/:Name/card/:cardName',isLoggedIn, async (req, res) => {
        
        if (req.user.Role !== 'admin') {
            return res.status(403).json({ message: "Forbidden" });
        }
        dbManager.deleteCard(req.params.cardName, req.params.Name)
            .then(() => res.status(204).send("Card deleted successfully"))
            .catch(err => {
                console.error('Error deleting card:', err);
                res.status(err.code || 500).send(err.message || 'Error fetching cards');
            });
    });
    app.put('/deck/:Name/card/:cardName', isLoggedIn, async (req, res) => {
        if (req.user.Role !== 'admin') {
            return res.status(403).json({ message: "Forbidden" });
        }
        const deckName = req.params.Name;
        const cardName = req.params.cardName;
        const { Name, Description, cardIndex } = req.body;
        console.log("Updating card:", cardName, deckName, Name, Description, cardIndex);
        try {
            const updatedCard = await dbManager.updateCard(cardName, deckName, Name, Description, cardIndex);
            res.json(updatedCard);
        } catch (err) {
            console.error('Error updating card:', err);
            res.status(err.code || 500).send(err.message || 'Error fetching cards');
        }
    });

}