import React, { useState } from 'react';
import type { Achievement } from '../types';
import { StarIcon, TrophyIcon } from './icons';

interface DashboardProps {
  userPoints: number;
  achievements: Achievement[];
  onAddAchievement: (title: string, code: string, imageUrl: string) => Promise<void>;
  motivationalMessage: string;
  isLoadingMessage: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ userPoints, achievements, onAddAchievement, motivationalMessage, isLoadingMessage }) => {
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim() || !imageFile) {
      setError('Por favor, añade un título, un código y sube una foto.');
      return;
    }
    setError('');
    setIsAdding(true);
    const imageUrl = await fileToBase64(imageFile);
    await onAddAchievement(title, code, imageUrl);
    
    // Reset form
    setTitle('');
    setCode('');
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    setIsAdding(false);
  };

  return (
    <div className="space-y-8 p-4 md:p-6">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-800">Mi Álbum</h1>
            <p className="text-gray-500">¡Bienvenido de nuevo! Sigue creando recuerdos.</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-lg flex items-center gap-4 border border-yellow-300">
            <StarIcon className="w-10 h-10 text-yellow-400" />
            <div>
                <p className="text-gray-500 text-sm">Tus Puntos</p>
                <p className="text-3xl font-bold text-gray-800">{userPoints}</p>
            </div>
        </div>
      </header>
        
      {motivationalMessage && (
        <div className={`p-4 rounded-lg ${isLoadingMessage ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-800'} transition-all duration-300`}>
          <p className="font-semibold">{isLoadingMessage ? 'Generando un poco de ánimo...' : 'Un poco de motivación para ti:'}</p>
          <p>{isLoadingMessage ? '...' : `\"${motivationalMessage}\"`}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Añadir un Recuerdo (+20 pts)</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Título</label>
              <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2" placeholder="Ej: Viaje a la playa" />
            </div>
             <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700">Código del Recuerdo</label>
              <input type="text" id="code" value={code} onChange={e => setCode(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2" placeholder="Ej: BEACH-01" />
            </div>
             <div>
              <label htmlFor="photo" className="block text-sm font-medium text-gray-700">Foto del Recuerdo</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  {imagePreview ? (
                     <img src={imagePreview} alt="Vista previa del recuerdo" className="mx-auto h-24 w-auto rounded-md object-cover" />
                  ) : (
                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  <div className="flex text-sm text-gray-600">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                      <span>Sube una foto</span>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                    </label>
                    <p className="pl-1">o arrástrala aquí</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF hasta 10MB</p>
                </div>
              </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={isAdding} className="w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:bg-indigo-300 disabled:cursor-not-allowed">
              {isAdding ? 'Creando Recuerdo...' : 'Añadir Recuerdo'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Álbum de Recuerdos</h2>
            <div className="max-h-[70vh] overflow-y-auto pr-2">
                {achievements.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {achievements.map(ach => (
                          <div key={ach.id} className="bg-white rounded-lg shadow-md border border-slate-100 overflow-hidden group">
                              <img src={ach.imageUrl} alt={ach.title} className="w-full h-40 object-cover" />
                              <div className="p-4">
                                  <div className="flex justify-between items-start">
                                      <h3 className="font-bold text-gray-900 flex-1 pr-2">{ach.title}</h3>
                                      <span className="text-sm font-bold text-yellow-500 whitespace-nowrap">+{ach.points} pts</span>
                                  </div>
                                  <p className="text-gray-600 text-sm mt-2">{ach.description}</p>
                                  <p className="text-xs text-gray-400 mt-3">{ach.date}</p>
                              </div>
                          </div>
                      ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-lg shadow-md border border-slate-100">
                        <TrophyIcon className="mx-auto w-12 h-12 text-gray-300" />
                        <p className="mt-2 text-gray-500">Tu álbum de recuerdos está vacío.</p>
                        <p className="text-sm text-gray-400">¡Añade tu primera foto para empezar a ganar puntos!</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;