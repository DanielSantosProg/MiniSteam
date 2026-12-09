import { useEffect, useState, type FormEvent } from 'react'
import { useBackendRequest } from './hooks/useBackendRequest'
import steamLogo from './assets/img/steamlogo2.png'
import admin from './assets/img/admin.png'
import customer from './assets/img/customer.png'
import guest from './assets/img/guest.png'
import './App.css'

interface Game {
  title: string;
  price: number;
  developer: string;
  publisher: string;
  tags: string[];
  image: string;
}

interface NewGame {
  title: string;
  price: number;
  developer: string;
  publisher: string;
  tags: string[];
  image: string;
}

type UserType  = "admin" | "customer" | "guest";

const userProfiles: Record<UserType, { label: string; icon: string }> = {
  guest: { label: 'Guest', icon: guest },
  customer: { label: 'Customer', icon: customer },
  admin: { label: 'Admin', icon: admin },
};

const userTypes: UserType[] = ['guest', 'customer', 'admin'];

function App() {
  const [userType, setUserType] = useState<UserType>('guest');
  const [isAddGameOpen, setIsAddGameOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [newGame, setNewGame] = useState({
    title: '',
    price: '',
    developer: '',
    publisher: '',
    tags: '',
    image: ''
  });
  const [isLibraryOpen, setIsLibraryOpen] = useState<boolean>(false);
  const currentUser = userProfiles[userType];

  function switchUserType() {
    const currentIndex = userTypes.indexOf(userType);
    setUserType(userTypes[(currentIndex + 1) % userTypes.length]);
  }

  function toggleLibrary() {
    setIsLibraryOpen((open) => !open);
  }

  function addNewGame() {
    setFormError(null);
    setIsAddGameOpen(true);
  }

  const { request: requestGames, data: games, loading, error } = useBackendRequest<Game[]>();
  const { request: createGame, loading: creatingGame } = useBackendRequest<Game, NewGame>();
  const { request: deleteGame, loading: deletingGame } = useBackendRequest<unknown, { title: string }>();
  const { request: purchaseGame, loading: purchasingGame } = useBackendRequest<unknown, { title: string }>();
  const { request: requestLibrary, data: libraryGames, loading: loadingLibrary, error: libraryError } = useBackendRequest<Game[]>();

  useEffect(() => {
    void requestGames('GET', '/games').catch(() => undefined);
  }, [requestGames]);

  useEffect(() => {
    if (isLibraryOpen && userType === 'customer') {
      void requestLibrary('GET', '/users/customer/library').catch(() => undefined);
    }
  }, [isLibraryOpen, userType, requestLibrary]);

  function isGameInLibrary(title: string) {
    if(!libraryGames) {
      return false
    }

    return !libraryGames.some((game) => game.title === title);
  }

  async function confirmAddGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const game: NewGame = {
      title: newGame.title.trim(),
      price: Number(newGame.price),
      developer: newGame.developer.trim(),
      publisher: newGame.publisher.trim(),
      tags: newGame.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      image: newGame.image.trim(),
    };

    try {
      await createGame('POST', '/games', game);
      const refreshedGames = await requestGames('GET', '/games');
      if (refreshedGames) {
        setIsAddGameOpen(false);
        setNewGame({ title: '', price: '', developer: '', publisher: '', tags: '', image: 'https://www.legrand.com.br/modules/custom/legrand_ecat/assets/img/no-image.png' });
      }
    } catch {
      setFormError('Could not add the game. Check the information and try again.');
    }
  }

  async function removeGame(title: string) {
    setRemoveError(null);
    try {
      await deleteGame('DELETE', '/games', { title });
      await requestGames('GET', '/games');
    } catch {
      setRemoveError(`Could not remove "${title}". Please try again.`);
    }
  }

  async function purchaseGameUser(title: string) {
    setPurchaseError(null);
    try {
      await purchaseGame('POST', '/users/customer/library', { title });
      await requestLibrary('GET', '/users/customer/library');
    } catch {
      setPurchaseError(`Could not purchase "${title}". Please try again.`);
    }
  }

  return (
    <>
      <section id="header">
        <div>
          <h2>Mini</h2>
          <img className="steam-logo" src={steamLogo} alt="Steamlogo" />
        </div>
        <div className='user-nav'>
          {userType === 'customer' && 
            <button
              className={isLibraryOpen ? 'user-games-toggle-active' : 'user-games-toggle'}
              type='button'
              onClick={toggleLibrary}
              aria-label='Toggle Library'
              title='Toggle Library'
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Library icon">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                <path d="M8 7h6" />
                <path d="M8 11h8" />
              </svg>    
            </button>
          }          
          <div className="user-profile">
            <img src={currentUser.icon} alt={`${currentUser.label} icon`} />
            <p>{currentUser.label}</p>
          </div>
          <button
            className="switch-user-button"
            type="button"
            onClick={switchUserType}
            aria-label="Switch user type"
            title="Switch user type"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m17 2 4 4-4 4" />
              <path d="M3 11V9a3 3 0 0 1 3-3h15" />
              <path d="m7 22-4-4 4-4" />
              <path d="M21 13v2a3 3 0 0 1-3 3H3" />
            </svg>
          </button>
        </div>
      </section>
      <main className="games-section">
        {loading && <p className="request-message">Loading...</p>}
        {error && <p className="request-message error-message">Error: {error}</p>}
        {removeError && <p className="request-message error-message" role="alert">{removeError}</p>}
        {purchaseError && <p className="request-message error-message" role="alert">{purchaseError}</p>}
        {!loading && !error && games?.length === 0 && (
          <p className="request-message">No games found.</p>
        )}
        {userType === "admin" && 
          <button 
            className='green-button' 
            type='button'
            onClick={addNewGame}
            aria-label='Add new game'
            title='Add new game' >Add Game          
          </button>
        }        
        {games && games.length > 0 && (
          <div className='main-section'>
            <ul className="games-grid">
              {games.map((game) => (
                <li className="game-card" key={game.title}>
                  <div className='game-image'>
                    <img src={game.image} alt="" />
                  </div>                  
                  <h2>{game.title}</h2>
                  <p className="game-price">{game.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                  <p><strong>Developer:</strong> <span className='game-dev'>{game.developer}</span></p>
                  <p><strong>Publisher:</strong> <span className='game-dev'>{game.publisher}</span></p>
                  {game.tags.length > 0 && (
                    <ul className="game-tags" aria-label="Categorias">
                      {game.tags.map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                  )}
                  {userType === 'admin' && (
                    <div className='remove-div'>
                      <button
                        className="remove-game-button"
                        type="button"
                        disabled={deletingGame}
                        onClick={() => removeGame(game.title)}
                      >
                        {deletingGame ? 'Removing...' : 'Remove Game'}
                      </button>
                    </div>                  
                  )}
                  {userType === 'customer' && isGameInLibrary(game.title)  && (
                    <div className='purchase-div'>
                      <button
                        className="green-button"
                        type="button"
                        disabled={purchasingGame }
                        onClick={() => purchaseGameUser(game.title)}
                      >
                        {purchasingGame ? 'Processing...' : 'Purchase'}
                      </button>
                    </div>                  
                  )}
                </li>
              ))}
            </ul>
          </div>          
        )}
        {isLibraryOpen && userType === 'customer' && (
          <aside className="library-sidebar">
            <h2>Library</h2>
            {loadingLibrary && <p className="request-message">Loading library...</p>}
            {libraryError && <p className="request-message error-message">Could not load your library.</p>}
            {!loadingLibrary && !libraryError && libraryGames?.length === 0 && (
              <p className="request-message">Your library is empty.</p>
            )}
            {libraryGames && libraryGames.length > 0 && (
              <ul className="library-games-list">
                {libraryGames.map((game) => <li key={game.title}>{game.title}</li>)}
              </ul>
            )}
          </aside>
        )}
        
      </main>
      {isAddGameOpen && userType == 'admin' && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !creatingGame && !loading) setIsAddGameOpen(false);
        }}>
          <section className="game-modal" role="dialog" aria-modal="true" aria-labelledby="add-game-title">
            <h2 id="add-game-title">Add Game</h2>
            <form onSubmit={confirmAddGame}>
              <label>
                Title
                <input required autoFocus value={newGame.title} onChange={(event) => setNewGame({ ...newGame, title: event.target.value })} />
              </label>
              <label>
                Price
                <input required type="number" min="0" step="0.01" value={newGame.price} onChange={(event) => setNewGame({ ...newGame, price: event.target.value })} />
              </label>
              <label>
                Developer
                <input required value={newGame.developer} onChange={(event) => setNewGame({ ...newGame, developer: event.target.value })} />
              </label>
              <label>
                Publisher
                <input required value={newGame.publisher} onChange={(event) => setNewGame({ ...newGame, publisher: event.target.value })} />
              </label>
              <label>
                Tags <span className="optional-label">(optional, comma separated)</span>
                <input value={newGame.tags} onChange={(event) => setNewGame({ ...newGame, tags: event.target.value })} />
              </label>
              <label>
                Image <span className="optional-label">(optional, paste the url)</span>
                <input value={newGame.image} onChange={(event) => setNewGame({ ...newGame, image: event.target.value })} />
              </label>
              {formError && <p className="modal-error" role="alert">{formError}</p>}
              <div className="modal-actions">
                <button className="modal-cancel-button" type="button" disabled={creatingGame || loading} onClick={() => setIsAddGameOpen(false)}>Cancel</button>
                <button className="green-button" type="submit" disabled={creatingGame || loading}>{creatingGame || loading ? 'Saving...' : 'Confirm'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}

export default App
