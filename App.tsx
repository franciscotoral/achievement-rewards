import React, { useState, useCallback } from 'react';
import type { Achievement, Gift, UserProfile, Page, UserData } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import GiftShop from './components/GiftShop';
import Profile from './components/Profile';
import { TrophyIcon, GiftIcon, UserIcon, StarIcon } from './components/icons';
import getMotivationalMessage from './services/geminiService';

const initialGifts: Gift[] = [
  { id: '1', name: 'Premium Coffee Mug', description: 'Start your day right with this stylish, high-quality ceramic mug.', cost: 50, imageUrl: 'https://picsum.photos/id/30/400/300' },
  { id: '2', name: 'Gourmet Chocolate Box', description: 'A selection of fine, handcrafted chocolates for a sweet reward.', cost: 120, imageUrl: 'https://picsum.photos/id/431/400/300' },
  { id: '3', name: 'Wireless Earbuds', description: 'Enjoy your favorite music and podcasts with these sleek wireless earbuds.', cost: 500, imageUrl: 'https://picsum.photos/id/2/400/300' },
  { id: '4', name: 'Hardcover Journal', description: 'A beautiful hardcover journal to pen down your thoughts and future goals.', cost: 80, imageUrl: 'https://picsum.photos/id/24/400/300' },
  { id: '5', name: 'Insulated Water Bottle', description: 'Stay hydrated with a durable and stylish insulated water bottle.', cost: 150, imageUrl: 'https://picsum.photos/id/1025/400/300' },
  { id: '6', name: 'Board Game', description: 'A fun and engaging board game for a night in with friends or family.', cost: 300, imageUrl: 'https://picsum.photos/id/312/400/300' },
  { id: '7', name: 'Ergonomic Mousepad', description: 'Upgrade your workspace with a comfortable, ergonomic mousepad.', cost: 75, imageUrl: 'https://picsum.photos/id/5/400/300' },
  { id: '8', name: 'Smart Home Plug', description: 'Control your devices from anywhere with this easy-to-use smart plug.', cost: 250, imageUrl: 'https://picsum.photos/id/42/400/300' },
];

const createInitialUserData = (username: string): UserData => ({
  profile: {
    name: username.split('_').map(n => n.charAt(0).toUpperCase() + n.slice(1)).join(' '),
    email: `${username}@example.com`,
    address: {
      street: '',
      city: '',
      state: '',
      zip: ''
    }
  },
  points: 25,
  achievements: [],
});

const memoryDatabase: Record<string, string> = {
  'BEACH-01': 'Un día soleado en la playa de Santa Mónica, construyendo castillos de arena.',
  'HIKE-22': 'Alcanzando la cima de la montaña después de una larga caminata matutina.',
  'CITY-NY': 'Una noche mágica en Times Square, rodeado de luces brillantes y energía.',
  'GRAD-24': 'Celebrando el día de la graduación con familiares y amigos. ¡Un nuevo comienzo!',
  'FOOD-IT': 'Disfrutando de una auténtica pizza italiana en un pequeño restaurante de Roma.'
};


const NavItem: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void }> = ({ icon, label, isActive, onClick }) => (
    <button onClick={onClick} className={`flex items-center w-full text-left p-3 rounded-lg transition-colors ${isActive ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 hover:bg-indigo-100 hover:text-indigo-700'}`}>
        {icon}
        <span className="ml-3 font-semibold">{label}</span>
    </button>
);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [users, setUsers] = useState<Record<string, UserData>>({});
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [motivationalMessage, setMotivationalMessage] = useState('');
  const [isLoadingMessage, setIsLoadingMessage] = useState(false);

  const handleLogin = (username: string) => {
    if (!users[username]) {
      setUsers(prev => ({
        ...prev,
        [username]: createInitialUserData(username)
      }));
    }
    setCurrentUser(username);
  };

  const handleAddAchievement = useCallback(async (title: string, code: string, imageUrl: string) => {
    if (!currentUser) return;

    const description = memoryDatabase[code.toUpperCase().trim()];
    if (!description) {
      alert('Código de recuerdo no válido. Por favor, inténtalo de nuevo.');
      return; 
    }
    
    const newAchievement: Achievement = {
      id: Date.now().toString(),
      title,
      description,
      points: 20,
      date: new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }),
      imageUrl,
    };
    
    setUsers(prev => ({
      ...prev,
      [currentUser]: {
        ...prev[currentUser],
        achievements: [newAchievement, ...prev[currentUser].achievements],
        points: prev[currentUser].points + 20,
      }
    }));

    setIsLoadingMessage(true);
    setMotivationalMessage('Generando un poco de ánimo...');
    const message = await getMotivationalMessage(title);
    setMotivationalMessage(message);
    setIsLoadingMessage(false);
  }, [currentUser]);

  const handleRedeemGift = useCallback((gift: Gift) => {
    if (!currentUser) return;
    const currentUserData = users[currentUser];

    if (currentUserData.points >= gift.cost) {
      if (currentUserData.profile.address.street && currentUserData.profile.address.city) {
        setUsers(prev => ({
          ...prev,
          [currentUser]: {
            ...prev[currentUser],
            points: prev[currentUser].points - gift.cost,
          }
        }));
        alert(`¡Felicidades! Tu regalo "${gift.name}" será enviado a:\n${currentUserData.profile.address.street}, ${currentUserData.profile.address.city}, ${currentUserData.profile.address.state}`);
      } else {
        alert('Por favor, completa tu dirección de envío en la sección de Perfil antes de canjear regalos.');
        setCurrentPage('profile');
      }
    } else {
      alert('No tienes suficientes puntos para canjear este regalo.');
    }
  }, [currentUser, users]);

  const handleUpdateProfile = useCallback((updatedProfile: UserProfile) => {
    if (!currentUser) return;
    setUsers(prev => ({
      ...prev,
      [currentUser]: {
        ...prev[currentUser],
        profile: updatedProfile,
      }
    }));
  }, [currentUser]);

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const currentUserData = users[currentUser];
  if (!currentUserData) {
      // This case should ideally not happen if login logic is correct
      return <div>Error: No data found for current user.</div>;
  }

  const { points: userPoints, achievements, profile: userProfile } = currentUserData;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard userPoints={userPoints} achievements={achievements} onAddAchievement={handleAddAchievement} motivationalMessage={motivationalMessage} isLoadingMessage={isLoadingMessage} />;
      case 'gifts':
        return <GiftShop gifts={initialGifts} userPoints={userPoints} onRedeemGift={handleRedeemGift} />;
      case 'profile':
        return <Profile profile={userProfile} onUpdateProfile={handleUpdateProfile} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans">
      <aside className="w-64 bg-white p-4 border-r border-gray-200 hidden md:flex flex-col">
        <div className="flex items-center gap-3 p-3 mb-6">
            <StarIcon className="w-10 h-10 text-yellow-400"/>
            <h1 className="text-xl font-bold text-gray-800">Recompensas</h1>
        </div>
        <nav className="space-y-2">
            <NavItem icon={<TrophyIcon className="w-5 h-5"/>} label="Mi Álbum" isActive={currentPage === 'dashboard'} onClick={() => setCurrentPage('dashboard')} />
            <NavItem icon={<GiftIcon className="w-5 h-5"/>} label="Tienda de Regalos" isActive={currentPage === 'gifts'} onClick={() => setCurrentPage('gifts')} />
            <NavItem icon={<UserIcon className="w-5 h-5"/>} label="Perfil" isActive={currentPage === 'profile'} onClick={() => setCurrentPage('profile')} />
        </nav>
        <div className="mt-auto bg-slate-100 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">Puntos Totales</p>
            <p className="text-4xl font-bold text-indigo-600 mt-1">{userPoints}</p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
        {renderPage()}
      </main>

       {/* Bottom navigation for mobile */}
       <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-2 shadow-top">
            <button onClick={() => setCurrentPage('dashboard')} className={`flex flex-col items-center p-2 rounded-md ${currentPage === 'dashboard' ? 'text-indigo-600' : 'text-gray-500'}`}>
                <TrophyIcon className="w-6 h-6"/>
                <span className="text-xs">Álbum</span>
            </button>
            <button onClick={() => setCurrentPage('gifts')} className={`flex flex-col items-center p-2 rounded-md ${currentPage === 'gifts' ? 'text-indigo-600' : 'text-gray-500'}`}>
                <GiftIcon className="w-6 h-6"/>
                <span className="text-xs">Regalos</span>
            </button>
            <button onClick={() => setCurrentPage('profile')} className={`flex flex-col items-center p-2 rounded-md ${currentPage === 'profile' ? 'text-indigo-600' : 'text-gray-500'}`}>
                <UserIcon className="w-6 h-6"/>
                <span className="text-xs">Perfil</span>
            </button>
      </nav>
    </div>
  );
};

export default App;