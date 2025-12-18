
import React from 'react';
import { OutfitRecommendation } from '../types';

interface OutfitDisplayProps {
  outfit: OutfitRecommendation;
  imageUrl: string | null;
  isLoadingImage: boolean;
}

const OutfitDisplay: React.FC<OutfitDisplayProps> = ({ outfit, imageUrl, isLoadingImage }) => {
  return (
    <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-fadeIn border border-indigo-50 h-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-12 flex-grow">
        {/* Left: Image */}
        <div className="md:col-span-5 bg-gradient-to-br from-indigo-50 to-white aspect-[3/4] md:aspect-auto relative flex items-center justify-center overflow-hidden border-r border-indigo-50">
          {isLoadingImage ? (
            <div className="flex flex-col items-center p-12 text-center">
              <div className="relative mb-8">
                <div className="w-24 h-24 border-b-4 border-rose-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 border-t-4 border-indigo-600 rounded-full animate-spin-slow"></div>
                </div>
              </div>
              <p className="text-sm font-black text-indigo-900 uppercase tracking-[0.3em]">Rendering Silhouette...</p>
              <p className="text-xs text-indigo-400 mt-2 font-medium">Synthesizing high-fashion textures</p>
            </div>
          ) : imageUrl ? (
            <div className="w-full h-full group relative">
              <img src={imageUrl} alt="Outfit visualization" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-indigo-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button className="px-6 py-2 bg-white/90 backdrop-blur text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">View Full Details</button>
              </div>
            </div>
          ) : (
            <div className="text-indigo-300 text-center p-12">
              <svg className="w-24 h-24 mx-auto mb-6 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="font-bold text-sm tracking-widest uppercase">Canvas Empty</p>
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="md:col-span-7 p-10 md:p-16 flex flex-col justify-center bg-white">
          <div className="flex items-center gap-3 mb-4">
             <span className="w-8 h-px bg-rose-300"></span>
             <span className="text-[10px] font-black text-rose-500 uppercase tracking-[0.4em]">Curated Look</span>
          </div>
          
          <h2 className="text-5xl font-black text-indigo-950 mb-10 leading-none tracking-tighter">{outfit.headline}</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 mb-12">
            <div>
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400"></span> The Ensemble
              </h3>
              <ul className="space-y-4">
                {outfit.pieces.map((piece, idx) => (
                  <li key={idx} className="flex items-start text-indigo-900 group">
                    <span className="font-serif italic text-rose-400 mr-3 text-lg leading-none opacity-50 group-hover:opacity-100 transition-opacity">0{idx + 1}</span>
                    <span className="text-sm font-semibold tracking-tight">{piece}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-indigo-50/50 p-8 rounded-[2rem] border border-indigo-50">
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Maison Logic</h3>
              <p className="text-indigo-900 leading-relaxed text-sm font-medium italic">
                "{outfit.whyItWorks}"
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-10 flex items-center justify-between">
            <div>
              <h3 className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-2">Stylist Verdict</h3>
              <p className="font-serif text-xl italic text-indigo-800 leading-tight">"{outfit.styleTip}"</p>
            </div>
            <button className="w-14 h-14 rounded-2xl bg-indigo-950 text-white flex items-center justify-center hover:bg-black transition-colors shadow-lg shadow-indigo-200">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutfitDisplay;
