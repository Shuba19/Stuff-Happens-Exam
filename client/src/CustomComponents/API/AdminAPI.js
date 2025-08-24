const URL = "http://localhost:3001/";

async function createDeck(deckInfo) {
    const response = await fetch(`${URL}deck`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(deckInfo),
    });
    if (response.ok) {
        return response;
    } else {
        const errorText = await response.text();
        throw errorText;
    }
}
async function deleteDeck(deckName) {
    const response = await fetch(`${URL}deck/${deckName}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });
    if (response.ok) {
        return response;
    } else {
        const errorText = await response.text();
        throw errorText;
    }
}

async function addCard(cardInfo) {
    const response = await fetch(`${URL}admin/card`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(cardInfo),
    });
    if (response.ok) {
        return response;
    } else {
        const errorText = await response.text();
        throw errorText;
    }
}
async function deleteCard(cardInfo) {
    const response = await fetch(`${URL}deck/${cardInfo.deckName}/card/${cardInfo.Name}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });
    if (response.ok) {
        return response;
    } else {
        const errorText = await response.text();
        throw errorText;
    }
}

async function updateDeckInfo(deckInfo) {
    const body = {
        Name: deckInfo.Name,
        Description: deckInfo.Description,
        Difficulty: deckInfo.Difficulty,
        Enabled: deckInfo.Enabled ? 1 : 0,
    };
    const reponse = await fetch(`${URL}deck/${deckInfo.oldName}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(body),
    });
    if (reponse.ok) {
        return reponse;
    } else {
        const errorText = await reponse.text();
        throw errorText;
    }
}
async function createCard(cardInfo) {
    const response = await fetch(`${URL}deck/${cardInfo.deckName}/card`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(cardInfo),
    });
    if (response.ok) {
        return response;
    } else {
        const errorText = await response.text();
        throw errorText;
    }
}
async function updateCard(cardInfo) {
    const body ={
        Name: cardInfo.Name,
        Description: cardInfo.Description,
        cardIndex: cardInfo.cardIndex,
    }
    const response = await fetch(`${URL}deck/${cardInfo.deckName}/card/${cardInfo.oldName}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(body),
    });
    if (response.ok) {
        return response;
    } else {
        const errorText = await response.text();
        throw errorText;
    }
}
async function getAllDecks() {
    const response = await fetch(`${URL}allDecks`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });
    if (response.ok) {
        return response.json();
    } else {
        const errorText = await response.text();
        throw errorText;
    }
}
export {createDeck,deleteDeck,addCard,deleteCard,updateDeckInfo,createCard,updateCard,getAllDecks};