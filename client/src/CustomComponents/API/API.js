const URL = "http://localhost:3001/";
async function Auth() {
    const response = await fetch(`${URL}auth`, {
        method: 'GET',
        credentials: 'include',
    });
    if (response.ok) {
        const data = await response.json();
        return data;
    } 
    return Promise.resolve({message:"Not authenticated"});
}

async function Login(username, password) {
    const response = await fetch(`${URL}login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
        let errorText;
        try {
            const data = await response.json();
            errorText = data.message || JSON.stringify(data);
        } catch {
            errorText = await response.text();
        }
        throw new Error(errorText);
    }

    return response;
}
async function Logout() {
    try {
        const response = await fetch(`${URL}logout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response;
    } catch (error) {
        throw error;
    }
}

async function Register(username, password) {
    const response = await fetch(`${URL}users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
    });
    if (response.ok) {
        return response;
    }
    else {
        const errorText = await response.text();
        throw errorText;
    }
}

async function fetchAnonymGame() {

    const response = await fetch('http://localhost:3001/anonym/Game', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data
}

async function responseAnonymGame(action) {
    const response = await fetch('http://localhost:3001/anonym/Game', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(action),
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}

async function CreateNewGame(deckName) {
    const response = await fetch('http://localhost:3001/game', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ deckName }),
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}
async function RetrieveCards(idGame) {
    const response = await fetch(`http://localhost:3001/game/${idGame}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}
async function getAllMatches() {
    const response = await fetch('http://localhost:3001/game', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}
async function ValidateUserAction(idGame, action) {
    const response = await fetch('http://localhost:3001/game/' + idGame, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(action),
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data =await response.json();
    return data;
}

async function drawCard(idGame) {
    const response = await fetch(`http://localhost:3001/game/${idGame}/draw`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}

async function getDeckName() {
    const response = await fetch('http://localhost:3001/deck', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}
async function getDeckInfo(idDeck) {
    const response = await fetch(`http://localhost:3001/deck/${idDeck}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}
async function getMatchHistory(idMatch) {
    const response = await fetch(`http://localhost:3001/game/${idMatch}/history`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}


export { Auth, Login, Logout, Register, fetchAnonymGame, responseAnonymGame, CreateNewGame, RetrieveCards, getAllMatches, drawCard, ValidateUserAction, getDeckName, getDeckInfo, getMatchHistory };