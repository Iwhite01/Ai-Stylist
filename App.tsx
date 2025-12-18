
import React, { useState, useEffect } from 'react';
import { 
  GenderPreference, 
  StyleVibe, 
  UserProfile, 
  ClosetItem, 
  OutfitRecommendation,
  AppView
} from './types';
import { getOutfitRecommendation, generateOutfitImage } from './services/geminiService';
import OutfitDisplay from './components/OutfitDisplay';
import VirtualCloset from './components/VirtualCloset';

const App: React.FC = () => {
  // Navigation State
  const [activeView, setActiveView] = useState<AppView>('STYLIST');

  // UI State
  const [profile, setProfile] = useState<UserProfile>({
    gender: GenderPreference.WOMENSWEAR,
    vibe: StyleVibe.CASUAL
  });
  const [weather, setWeather] = useState('');
  const [occasion, setOccasion] = useState('');
  const [closetItems, setClosetItems] = useState<ClosetItem[]>([]);
  
  // Recommendation State
  const [recommendation, setRecommendation] = useState<OutfitRecommendation | null>(null);
  const [outfitImageUrl, setOutfitImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence for Archives
  const [archives, setArchives] = useState<OutfitRecommendation[]>([]);

  useEffect(() => {
    const savedArchives = localStorage.getItem('luxestyle_archives');
    if (savedArchives) setArchives(JSON.parse(savedArchives));
  }, []);

  const handleGenerate = async () => {
    if (!weather || !occasion) {
      setError("Please specify the weather and occasion.");
      return;
    }
    
    setError(null);
    setIsGenerating(true);
    setRecommendation(null);
    setOutfitImageUrl(null);

    try {
      const result = await getOutfitRecommendation(profile, { weather, occasion }, closetItems);
      const newRec = { ...result, id: Date.now().toString(), timestamp: Date.now() };
      setRecommendation(newRec);
      
      setIsGeneratingImage(true);
      const img = await generateOutfitImage(result.visualPrompt);
      setOutfitImageUrl(img);

      // Save to archives
      const finalRec = { ...newRec, imageUrl: img };
      const updatedArchives = [finalRec, ...archives].slice(0, 20);
      setArchives(updatedArchives);
      localStorage.setItem('luxestyle_archives', JSON.stringify(updatedArchives));
    } catch (err: any) {
      setError(err.message || "An error occurred while styling your look.");
    } finally {
      setIsGenerating(false);
      setIsGeneratingImage(false);
    }
  };

  const addClosetItem = (item: ClosetItem) => {
    setClosetItems(prev => [item, ...prev]);
  };

  const removeClosetItem = (id: string) => {
    setClosetItems(prev => prev.filter(i => i.id !== id));
  };

  const renderContent = () => {
    switch(activeView) {
      case 'RUNWAY':
        return (
          <div className="py-12 animate-fadeIn">
            <h2 className="text-4xl font-serif font-bold text-indigo-900 mb-8">Seasonal Runway</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="group relative overflow-hidden rounded-2xl aspect-[3/4] bg-indigo-100 shadow-xl">
                  <img src={`https://picsum.photos/seed/${i + 40}/600/800`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Runway" />
                  <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/80 to-transparent flex flex-col justify-end p-6 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <h3 className="text-xl font-bold">Fall Collection {2024 + i}</h3>
                    <p className="text-sm text-indigo-200">Featured by AI Stylist</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'COLLECTIONS':
        return (
          <div className="py-12 animate-fadeIn">
            <h2 className="text-4xl font-serif font-bold text-teal-900 mb-8">Curated Collections</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {['Midnight Gala', 'Desert Minimalist', 'Tokyo Streetwear', 'Parisian Mornings'].map((col, idx) => (
                <div key={col} className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-teal-500 hover:-translate-y-2 transition-transform">
                  <div className={`w-12 h-12 rounded-full mb-4 flex items-center justify-center text-white ${idx % 2 === 0 ? 'bg-teal-500' : 'bg-rose-400'}`}>
                    {col[0]}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{col}</h3>
                  <p className="text-gray-500 text-sm mb-4">A curated set of 12 essentials for the {col.toLowerCase()} aesthetic.</p>
                  <button className="text-teal-600 font-bold text-xs uppercase tracking-widest hover:text-teal-800">Explore Pack</button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'ARCHIVES':
        return (
          <div className="py-12 animate-fadeIn">
            <h2 className="text-4xl font-serif font-bold text-amber-900 mb-8">Your Lookbook Archives</h2>
            {archives.length === 0 ? (
              <div className="bg-white rounded-3xl p-20 text-center shadow-inner border border-amber-100">
                <p className="text-amber-800/40 text-lg italic">Your fashion history is currently blank...</p>
                <button onClick={() => setActiveView('STYLIST')} className="mt-4 text-amber-600 font-bold underline">Start Styling</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {archives.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-lg border border-amber-50 flex">
                    <div className="w-1/3 aspect-[3/4] bg-amber-50">
                      {item.imageUrl && <img src={item.imageUrl} className="w-full h-full object-cover" alt={item.headline} />}
                    </div>
                    <div className="w-2/3 p-6 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-lg mb-2">{item.headline}</h3>
                        <p className="text-xs text-gray-400 mb-4">{new Date(item.timestamp).toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600 line-clamp-3">{item.whyItWorks}</p>
                      </div>
                      <button 
                        onClick={() => { setRecommendation(item); setOutfitImageUrl(item.imageUrl || null); setActiveView('STYLIST'); }}
                        className="text-amber-600 font-bold text-xs uppercase tracking-widest hover:text-amber-800 self-start"
                      >
                        Revisit Look
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      default:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12">
            {/* Left Panel: Inputs */}
            <div className="lg:col-span-4 space-y-8">
              <section className="bg-white rounded-3xl p-8 shadow-xl border-b-4 border-indigo-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                <h2 className="text-2xl font-bold mb-6 text-indigo-950 relative z-10">Styling Profile</h2>
                
                <div className="space-y-6 relative z-10">
                  <div>
                    <label className="block text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">Preferred Cut</label>
                    <div className="grid grid-cols-1 gap-2">
                      {Object.values(GenderPreference).map(g => (
                        <button
                          key={g}
                          onClick={() => setProfile({ ...profile, gender: g })}
                          className={`px-4 py-4 rounded-2xl text-sm font-bold transition-all border-2 ${profile.gender === g ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg scale-105' : 'bg-white text-indigo-900 border-indigo-50 hover:border-indigo-200'}`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">Desired Aesthetic</label>
                    <select 
                      value={profile.vibe}
                      onChange={(e) => setProfile({ ...profile, vibe: e.target.value as StyleVibe })}
                      className="w-full px-4 py-4 rounded-2xl bg-indigo-50 border-none text-sm font-bold text-indigo-900 focus:ring-4 focus:ring-indigo-200"
                    >
                      {Object.values(StyleVibe).map(v => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-3xl p-8 shadow-xl border-b-4 border-rose-500 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                <h2 className="text-2xl font-bold mb-6 text-rose-950 relative z-10">The Agenda</h2>
                <div className="space-y-6 relative z-10">
                  <div>
                    <label className="block text-xs font-bold text-rose-400 uppercase tracking-widest mb-2">Environment</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Sunny afternoon, 24°C"
                      value={weather}
                      onChange={(e) => setWeather(e.target.value)}
                      className="w-full px-4 py-4 rounded-2xl bg-rose-50 border-none text-sm font-medium focus:ring-4 focus:ring-rose-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-rose-400 uppercase tracking-widest mb-2">Activity</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Cocktail party, Morning hike"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full px-4 py-4 rounded-2xl bg-rose-50 border-none text-sm font-medium focus:ring-4 focus:ring-rose-200"
                    />
                  </div>

                  <button 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full bg-gradient-to-r from-rose-500 to-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-xl disabled:from-gray-300 disabled:to-gray-400 flex items-center justify-center gap-3 transform active:scale-95"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Crafting...</span>
                      </>
                    ) : (
                      <span>Consult Stylist</span>
                    )}
                  </button>
                  {error && <p className="text-rose-500 font-bold text-xs mt-2 text-center bg-rose-50 p-3 rounded-xl">{error}</p>}
                </div>
              </section>
            </div>

            {/* Right Panel: Results */}
            <div className="lg:col-span-8">
              {!recommendation && !isGenerating ? (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 bg-gradient-to-br from-indigo-50/50 to-rose-50/50 border-2 border-dashed border-indigo-100 rounded-[3rem]">
                  <div className="w-32 h-32 mb-8 bg-white rounded-full flex items-center justify-center shadow-xl animate-bounce">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-16 h-16 text-indigo-400">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <h3 className="text-4xl font-serif text-indigo-900 font-bold mb-4">Your Style Canvas</h3>
                  <p className="text-indigo-600/70 max-w-md text-lg leading-relaxed">Let our Neural Engine curate a masterpiece for your unique silhouette.</p>
                </div>
              ) : (
                isGenerating ? (
                  <div className="animate-pulse space-y-8 bg-white p-12 rounded-[3rem] shadow-xl border border-gray-50 h-full">
                    <div className="h-[450px] bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl mb-8 shadow-inner"></div>
                    <div className="h-12 bg-gray-100 w-2/3 rounded-2xl"></div>
                    <div className="space-y-4">
                      <div className="h-6 bg-gray-100 rounded-xl"></div>
                      <div className="h-6 bg-gray-100 rounded-xl w-5/6"></div>
                      <div className="h-6 bg-gray-100 rounded-xl w-4/6"></div>
                    </div>
                  </div>
                ) : recommendation && (
                  <OutfitDisplay 
                    outfit={recommendation} 
                    imageUrl={outfitImageUrl} 
                    isLoadingImage={isGeneratingImage}
                  />
                )
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-[#fdfcff]">
      {/* Dynamic Background Accents */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 opacity-30">
        <div className="absolute top-[10%] left-[5%] w-[40vw] h-[40vw] bg-rose-200/50 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[5%] w-[50vw] h-[50vw] bg-indigo-200/50 rounded-full blur-[120px] animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-xl border-b border-indigo-50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <button onClick={() => setActiveView('STYLIST')} className="flex items-center gap-4 group">
            <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 to-rose-500 flex items-center justify-center rounded-2xl text-white font-serif text-2xl font-black shadow-lg transform group-hover:rotate-6 transition-transform">L</div>
            <h1 className="text-2xl font-black tracking-tighter uppercase text-indigo-950">LuxeStyle <span className="text-rose-500 font-serif lowercase italic font-normal tracking-normal ml-1">Atelier</span></h1>
          </button>
          
          <div className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.25em] text-indigo-900/40">
            <button 
              onClick={() => setActiveView('RUNWAY')} 
              className={`hover:text-indigo-600 transition-colors py-1 ${activeView === 'RUNWAY' ? 'text-indigo-600 border-b-2 border-indigo-600' : ''}`}
            >
              Runway
            </button>
            <button 
              onClick={() => setActiveView('COLLECTIONS')} 
              className={`hover:text-indigo-600 transition-colors py-1 ${activeView === 'COLLECTIONS' ? 'text-indigo-600 border-b-2 border-indigo-600' : ''}`}
            >
              Collections
            </button>
            <button 
              onClick={() => setActiveView('STYLIST')} 
              className={`hover:text-indigo-600 transition-colors py-1 ${activeView === 'STYLIST' ? 'text-indigo-600 border-b-2 border-indigo-600' : ''}`}
            >
              AI Stylist
            </button>
            <button 
              onClick={() => setActiveView('ARCHIVES')} 
              className={`hover:text-indigo-600 transition-colors py-1 ${activeView === 'ARCHIVES' ? 'text-indigo-600 border-b-2 border-indigo-600' : ''}`}
            >
              Archives
            </button>
          </div>

          <div className="flex gap-4">
            <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-indigo-900 hover:bg-indigo-50 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
            <button className="px-6 py-2.5 bg-indigo-950 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full hover:bg-black transition-all shadow-md">
              Sign In
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6">
        {renderContent()}

        {activeView === 'STYLIST' && (
          <VirtualCloset 
            items={closetItems} 
            onAddItem={addClosetItem} 
            onRemoveItem={removeClosetItem} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-32 border-t border-indigo-50 py-20 px-6 bg-white/50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-xl font-black text-indigo-950 uppercase mb-6 tracking-tighter">LuxeStyle AI</h4>
            <p className="text-indigo-900/60 max-w-sm mb-8 leading-relaxed">Defining the intersection of neural architecture and high-fashion curation. Elevate your daily presence with AI-driven elegance.</p>
            <div className="flex gap-4">
              {[1, 2, 3, 4].map(i => <div key={i} className="w-8 h-8 rounded-lg bg-indigo-50 hover:bg-indigo-100 cursor-pointer transition-colors"></div>)}
            </div>
          </div>
          <div>
            <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-950 mb-6">Atelier</h5>
            <ul className="space-y-4 text-sm text-indigo-900/60 font-medium">
              <li><button onClick={() => setActiveView('STYLIST')} className="hover:text-indigo-600">The Stylist</button></li>
              <li><button onClick={() => setActiveView('RUNWAY')} className="hover:text-indigo-600">Virtual Runway</button></li>
              <li><button onClick={() => setActiveView('COLLECTIONS')} className="hover:text-indigo-600">Curated Packs</button></li>
            </ul>
          </div>
          <div>
            <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-950 mb-6">Maison</h5>
            <ul className="space-y-4 text-sm text-indigo-900/60 font-medium">
              <li><button className="hover:text-indigo-600">Our Heritage</button></li>
              <li><button className="hover:text-indigo-600">Terms of Service</button></li>
              <li><button className="hover:text-indigo-600">Privacy House</button></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-indigo-50/50 flex flex-col md:flex-row justify-between items-center gap-4">
           <p className="text-xs font-bold text-indigo-900/40 uppercase tracking-widest">© 2024 LUXESTYLE AI ATELIER • ALL RIGHTS RESERVED</p>
           <p className="text-xs font-bold text-indigo-900/40 uppercase tracking-widest">PARIS • NEW YORK • MILAN • TOKYO</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
