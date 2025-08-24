[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/ArqHNgsV)
# Exam #1: "Stuff Happens"
## Student: s349485 BASCIU NICOLA 

## React Client Application Routes

- Route `/`: Home page with game introduction and navigation options
- Route `/login`: Login form for user authentication
- Route `/register`: User registration form
- Route `/SingleRound`: Anonymous single round game mode
- Route `/newGame`: Game setup page 
- Route `/game/:idGame`: Main game interface for playing 
- Route `/History`: User's match history 
- Route `/admin`: Admin panel

## API Server
### Folders
The server folder contains 3 folders:
- Request: example of API Calls
- SQL_Modules: contains file that permit sqlManager to connect and manage the db
- URL: contain the various URL path and are included in index.mjs, one file per typology of Route
### Routes
- POST `/login`: User authentication with username/password, returns user info
- POST `/logout`: User logout
- POST `/users`: User registration with username/password
- GET `/auth`: Check authentication status, returns user info if logged in
- GET `/deck`: Get all enabled decks for game selection
- GET `/allDecks`: Get all decks including disabled ones (admin only)
- GET `/deck/:idDeck`: Get specific deck information by match ID
- POST `/deck`: Create new deck (admin only)
- PUT `/deck/:Name`: Update deck information (admin only)
- DELETE `/deck/:Name`: Delete deck (admin only)
- POST `/deck/:Name/card`: Create new card in specific deck (admin only)
- DELETE `/deck/:Name/card/:cardName`: Delete card from deck (admin only)
- PUT `/deck/:Name/card/:cardName`: Update card information (admin only)
- POST `/game`: Create new match with selected deck
- GET `/game`: Get all user's matches
- GET `/game/:idMatch`: Get match state and game table info
- POST `/game/:idMatch`: Submit player action (card placement/timer)
- GET `/game/:idMatch/draw`: Draw next card in match
- GET `/game/:idMatch/history`: Get match history and results
- GET `/anonym/Game`: Start anonymous single round game
- POST `/anonym/Game`: Submit action in anonymous game

## Database Tables

- Table `USER` - contains user info (idUser, Username, Password, Salt, Role)
- Table `DECK` - contains game decks (idDeck, Name, Description, Difficulty, Enabled)
- Table `CARD` - contains cards for each deck (idCard, Name, Description, cardIndex, idDeck)
- Table `MATCH` - contains game matches (idMatch, idUser, idDeck, State, DeckSeed, Result)
- Table `MATCHHISTORY` - contains match play history (idMatchHistory, idMatch, idCard, result, R_Card, L_Card)

![Relations](./mdImages/relations.png)

## React
### Public
The public folder contains various file, like card Images, Backgrounds and BG music (last one not implemented).
### Folders
Inside the src folder there is the CustomComponent, where there are all the components needed for the project.
In this folder there are more folders:
- AdminCom, for the Admin component (contains both .jsx and .css files)
- Css, for the css files
- API, for both the API file (normal user API.js, and admin one AdminAPI.js)

### Main React Components

- `App` : Main application component with routing and authentication state management
- `Home` : Welcome page with game introduction and navigation buttons
- `LoginForm` : User authentication form with form validation
- `RegisterForm` : User registration form
- `MyNavbar` : Navigation bar with dynamic menu based on authentication status
- `Game` : Main game component for playing matches with deck loading and game state
- `SingleRound` : Anonymous single round game mode
- `Table` : Game table with drag-and-drop card mechanics and game logic
- `CustomCard` : Individual card component displaying card information
- `NewGame` : Deck selection and game creation interface
- `History` : User match history display
- `MatchRow` : Individual match row component with summary popup
- `MatchSummary` : Detailed match results popup with card list
- `Admin` : Admin panel for deck and card management

## Screenshot
![Decks](./mdImages/decks.png)
![History](./mdImages/History.png)
![In Game](./mdImages/inGame.png)
![Admin](./mdImages/admin.png)
## Users Credentials
| Username      | Password    | Role  |
|---------------|-------------|-------|
| `shuba_admin` | pswSecure   | admin |
| `shuba2`      | pswSecure   | user  |
| `shuba`       | pswSecure   | user  |
