
import React, { useRef } from 'react';
import { ClosetItem } from '../types';
import { analyzeClosetItem } from '../services/geminiService';

interface VirtualClosetProps {
  items: ClosetItem[];
  onAddItem: (item: ClosetItem) => void;
  onRemoveItem: (id: string) => void;
}

const VirtualCloset: React.FC<VirtualClosetProps> = ({ items, onAddItem, onRemoveItem }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        const description = await analyzeClosetItem(base64);
        
        onAddItem({
          id: Date.now().toString(),
          imageUrl: base64,
          description: description,
          category: 'Clothing'
        });
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setIsUploading(false);
    }
  };

  return (
    <div className="mt-24 border-t border-indigo-50 pt-16">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-black text-indigo-950 tracking-tighter uppercase mb-2">Neural Closet</h2>
          <p className="text-indigo-600/60 font-medium tracking-tight">Sync your physical wardrobe with our neural recommendation engine.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-3 bg-gradient-to-tr from-indigo-900 to-indigo-800 text-white px-8 py-4 rounded-2xl hover:shadow-2xl hover:-translate-y-1 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100 group"
        >
          {isUploading ? (
            <>
              <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="font-bold uppercase tracking-widest text-[10px]">Analyzing DNA...</span>
            </>
          ) : (
            <>
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="font-black uppercase tracking-[0.2em] text-[10px]">Import Piece</span>
            </>
          )}
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-[3rem] p-24 text-center border border-indigo-50 shadow-sm relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-rose-50/50 opacity-50"></div>
          <div className="relative z-10">
            <svg className="w-20 h-20 mx-auto mb-8 text-indigo-200 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4L4 17M4 7v10l8 4" />
            </svg>
            <p className="text-indigo-900/40 text-lg font-serif italic">Your virtual archive is currently empty...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
          {items.map((item) => (
            <div key={item.id} className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-indigo-50 hover:-translate-y-2">
              <div className="aspect-square relative overflow-hidden bg-indigo-50">
                <img src={item.imageUrl} alt={item.description} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-indigo-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <button 
                    onClick={() => onRemoveItem(item.id)}
                    className="p-3 bg-white/90 rounded-full text-rose-600 hover:bg-white transition-colors shadow-lg transform translate-y-4 group-hover:translate-y-0 duration-300"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-4 bg-white">
                <p className="text-[10px] font-black text-indigo-900/60 uppercase tracking-widest truncate">{item.description}</p>
                <div className="flex gap-1 mt-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-200"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-200"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VirtualCloset;
