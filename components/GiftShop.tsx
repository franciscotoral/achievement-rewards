
import React from 'react';
import type { Gift } from '../types';
import { StarIcon } from './icons';

interface GiftShopProps {
  gifts: Gift[];
  userPoints: number;
  onRedeemGift: (gift: Gift) => void;
}

const GiftShop: React.FC<GiftShopProps> = ({ gifts, userPoints, onRedeemGift }) => {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <header>
          <h1 className="text-3xl font-bold text-gray-800">Gift Shop</h1>
          <p className="text-gray-500">Redeem your points for amazing rewards!</p>
      </header>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {gifts.map(gift => {
          const canAfford = userPoints >= gift.cost;
          return (
            <div key={gift.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col transition-transform transform hover:-translate-y-1">
              <img src={gift.imageUrl} alt={gift.name} className="w-full h-48 object-cover"/>
              <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-gray-800">{gift.name}</h3>
                <p className="text-sm text-gray-500 mt-1 flex-grow">{gift.description}</p>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-1 text-lg font-bold text-yellow-500">
                    <StarIcon className="w-5 h-5"/>
                    <span>{gift.cost}</span>
                  </div>
                  <button
                    onClick={() => onRedeemGift(gift)}
                    disabled={!canAfford}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                      canAfford
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Redeem' : 'Not enough points'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GiftShop;
