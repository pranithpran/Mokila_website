
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, 
  X, 
  UserCircle2, 
  LogOut, 
  Settings, 
  Plus, 
  Trash2, 
  ChevronRight, 
  ShieldCheck, 
  Eye, 
  Info, 
  Users, 
  Home, 
  Megaphone, 
  Image as ImageIcon, 
  History as HistoryIcon,
  MessageSquare,
  Play,
  Save,
  Send,
  User,
  ThumbsUp,
  Layout,
  FileText,
  Video,
  Bell,
  Heart,
  Clock,
  Award,
  PlusCircle,
  Camera,
  Globe,
  Upload,
  ImagePlus,
  ChevronDown
} from 'lucide-react';
import { NAV_ITEMS, MOCK_SARPANCHS, MOCK_POSTS, DEFAULT_PANCHAYAT_NAME, PANCHAYAT_NAME_KEY } from './constants';
import { Post, Sarpanch, GalleryItem, ForumMessage, VillageStats, HeroContent, DailyPost, SiteConfig, WardMember, UserRequest, ApprovedUser, VideoItem } from './types';
import {
  savePost, getPosts, updatePost, deletePost,
  saveSarpanch, getSarpanchs, updateSarpanch, deleteSarpanch,
  saveDailyPost, getDailyPosts, updateDailyPost, deleteDailyPost,
  saveGalleryItem, getGallery, deleteGalleryItem,
  saveForumMessage, getForumMessages, updateForumMessage,
  saveUserRequest, getUserRequests, updateUserRequest,
  saveApprovedUser, getApprovedUsers, deleteApprovedUser,
  saveVideo, getVideos, deleteVideo, uploadVideo, resolveVideoUrl, isFirebaseConfigured,
  saveSiteConfig, getSiteConfig,
  saveVillageStats, getVillageStats,
  saveHeroContent, getHeroContent,
  saveWardMember, getWardMembers, deleteWardMember,
  uploadImage
} from './local-db';

// --- Utilities ---

const badWords = [
  'fuck', 'shit', 'damn', 'bitch', 'asshole', 'bastard', 'crap', 'piss', 'dick', 'cock', 'pussy', 'tits', 'boobs', 'ass', 'sex', 'porn', 'nude', 'naked', 'rape', 'kill', 'murder', 'hate', 'racist', 'nazi', 'terrorist'
  // Add more as needed
];

const moderateContent = (content: string): boolean => {
  const lowerContent = content.toLowerCase();
  return badWords.some(word => lowerContent.includes(word));
};

const fileToBase64 = (file: File, maxWidth: number = 800, maxHeight: number = 600): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Calculate new dimensions
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;

        ctx?.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8); // Compress to 80% quality
        resolve(compressedBase64);
      };
      img.onerror = reject;
      img.src = event.target?.result as string;
    };
    reader.onerror = reject;
  });
};

// --- Shared Components ---

const NotificationBanner = ({ message, onClose }: { message: string, onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-24 right-4 z-[100] animate-in slide-in-from-right duration-500">
      <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-2xl border-l-8 border-green-500 flex items-center gap-4 max-w-sm">
        <div className="bg-green-500 p-2 rounded-xl animate-bounce">
          <Bell size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-green-400 mb-1">Panchayat Alert</p>
          <p className="font-bold text-sm leading-tight">{message}</p>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

const Navbar = ({ isAdmin, panchayatName }: { isAdmin: boolean, panchayatName: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="bg-white border-b sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3">
              <div className="bg-green-700 text-white p-2.5 rounded-xl shadow-md">
                <ShieldCheck size={26} />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tighter leading-none uppercase">{panchayatName}</h1>
                <p className="text-[10px] text-green-700 font-black tracking-widest mt-1">OFFICIAL CITIZEN PORTAL</p>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  location.pathname === item.path 
                    ? 'text-green-700 bg-green-50 shadow-inner' 
                    : 'text-slate-600 hover:text-green-700 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link to="/admin" className="ml-2 p-2 bg-slate-900 text-white rounded-xl shadow-lg hover:scale-105 transition-transform">
                <Settings size={18} />
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center gap-3">
            {isAdmin && <Link to="/admin" className="p-2 text-slate-900"><Settings size={20} /></Link>}
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600 p-2">
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white border-t px-2 pt-2 pb-3 space-y-1 shadow-lg animate-in slide-in-from-top duration-300">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-4 rounded-xl text-base font-bold text-slate-700 hover:bg-green-50 hover:text-green-700"
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};

const Footer = ({ panchayatName, onLogout, isAdmin, footerText }: { panchayatName: string, onLogout: () => void, isAdmin: boolean, footerText: string }) => (
  <footer className="bg-slate-900 text-white py-16 px-4 mt-auto border-t-8 border-green-700">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="col-span-1 md:col-span-1">
        <h3 className="text-2xl font-black mb-4 tracking-tighter uppercase">{panchayatName}</h3>
        <p className="text-slate-400 text-sm leading-relaxed font-medium">
          {footerText}
        </p>
      </div>
      <div>
        <h4 className="font-bold mb-6 text-slate-200 uppercase tracking-widest text-xs">Directory</h4>
        <ul className="space-y-3 text-sm font-bold">
          <li><Link to="/history" className="text-slate-400 hover:text-green-400 transition-colors">Legacy Hall</Link></li>
          <li><Link to="/announcements" className="text-slate-400 hover:text-green-400 transition-colors">Bulletins</Link></li>
          <li><Link to="/gallery" className="text-slate-400 hover:text-green-400 transition-colors">Visuals</Link></li>
          <li><Link to="/community" className="text-slate-400 hover:text-green-400 transition-colors">Chaupal</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold mb-6 text-slate-200 uppercase tracking-widest text-xs">Citizen Help</h4>
        <div className="space-y-3 text-sm font-bold">
          <div className="text-slate-400">Emergency: <span className="text-red-500">100 / 102</span></div>
          <div className="text-slate-400">Office: <span className="text-white">+91 123456789</span></div>
          <div className="text-slate-400">Email: <span className="text-white">help@panchayat.gov.in</span></div>
        </div>
      </div>
      <div>
        <h4 className="font-bold mb-6 text-slate-200 uppercase tracking-widest text-xs">Administrative</h4>
        <div className="space-y-4">
          {!isAdmin ? (
            <Link to="/login" className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl text-xs font-black transition-all">
              <UserCircle2 size={16} className="text-green-500" /> DEPT LOGIN
            </Link>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to="/admin" className="inline-flex items-center gap-2 bg-green-700 hover:bg-green-600 px-4 py-2.5 rounded-xl text-xs font-black transition-all">
                <Settings size={16} /> DASHBOARD
              </Link>
              <button onClick={onLogout} className="inline-flex items-center gap-2 bg-red-900/40 hover:bg-red-800 px-4 py-2.5 rounded-xl text-xs font-black transition-all">
                <LogOut size={16} /> DISCONNECT
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto border-t border-slate-800 mt-16 pt-8 text-center text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
      &copy; 2026 {panchayatName}. Empowering Rural India Through Digital Innovation.
    </div>
  </footer>
);

// --- Pages ---

const DailyPulseComposer = ({ onAddPost }: { onAddPost: (content: string, imageUrl?: string) => void }) => {
  const [content, setContent] = useState('');
  const [imgBase64, setImgBase64] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file, 600, 400); // Resize for feed display
      setImgBase64(base64);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddPost(content, imgBase64 || undefined);
    setContent('');
    setImgBase64('');
  };

  return (
    <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border-2 border-slate-100 mb-12 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 border shrink-0">
          <User size={24} />
        </div>
        <form onSubmit={handleSubmit} className="flex-1">
          <textarea 
            placeholder="What is happening in the village right now?"
            className="w-full bg-transparent border-none text-lg font-medium outline-none resize-none pt-2 placeholder:text-slate-400 min-h-[80px]"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          
          {imgBase64 && (
            <div className="mt-4 relative group w-fit">
              <img src={imgBase64} className="max-h-64 rounded-2xl object-cover shadow-md border" />
              <button 
                type="button" 
                onClick={() => setImgBase64('')}
                className="absolute -top-2 -right-2 bg-slate-900 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
            <div className="flex items-center gap-3">
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileChange}
              />
              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                className={`p-2.5 rounded-full transition-colors ${imgBase64 ? 'bg-green-600 text-white' : 'text-green-600 hover:bg-green-50'}`}
                title="Upload from device"
              >
                <Camera size={22} />
              </button>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Public Board</span>
            </div>
            <button 
              type="submit"
              disabled={!content.trim()}
              className="bg-slate-900 text-white px-8 py-2.5 rounded-full font-black uppercase tracking-widest text-xs hover:bg-green-700 transition-all shadow-lg active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Post Pulse
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DailyFeed = ({ 
  dailyPosts, 
  onLike, 
  onAddPost, 
  config 
}: { 
  dailyPosts: DailyPost[], 
  onLike: (id: string) => void, 
  onAddPost: (content: string, imageUrl?: string) => void,
  config: SiteConfig
}) => {
  return (
    <section className="bg-slate-50 py-20 border-y">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4 text-center md:text-left">
          <div>
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">Live</span>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mt-2 italic flex items-center justify-center md:justify-start gap-2">
              {config.dailyFeedHeader} <Clock size={24} className="text-slate-400" />
            </h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">Directly shared village moments</p>
          </div>
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-green-600 animate-pulse" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Village Open Board</span>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
           <DailyPulseComposer onAddPost={onAddPost} />
        </div>

        <div className="flex overflow-x-auto pb-8 gap-6 scrollbar-hide snap-x">
          {dailyPosts.map(post => (
            <div key={post.id} className="snap-start shrink-0 w-[300px] md:w-[350px] bg-white rounded-[2.5rem] border shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col">
              {post.imageUrl && (
                <div className="h-[350px] overflow-hidden">
                  <img src={post.imageUrl} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" alt="" />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border">
                      <User size={16} />
                    </div>
                    <span className="font-black text-[10px] uppercase tracking-widest text-slate-400 italic">Citizen moment</span>
                  </div>
                  <span className="text-[9px] font-black text-slate-400">{post.timestamp}</span>
                </div>
                <p className="text-sm font-medium leading-relaxed mb-6 text-slate-700 flex-1">{post.content}</p>
                <div className="flex items-center gap-4 pt-4 border-t">
                  <button onClick={() => onLike(post.id)} className="flex items-center gap-1.5 text-slate-400 hover:text-green-600 transition-colors font-black text-[10px] bg-slate-50 px-3 py-1.5 rounded-full hover:bg-green-50">
                    <Award size={16} className={post.likes > 0 ? "fill-green-600 text-green-600" : ""} /> {post.likes} SUPPORT
                  </button>
                  <button className="flex items-center gap-1.5 text-slate-400 font-black text-[10px] bg-slate-50 px-3 py-1.5 rounded-full hover:bg-slate-100">
                    <MessageSquare size={16} /> DISCUSS
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const HomePage = ({ 
  posts, 
  currentSarpanch, 
  stats, 
  hero, 
  dailyPosts, 
  onLikeDaily, 
  config, 
  onAddDaily 
}: { 
  posts: Post[], 
  currentSarpanch: Sarpanch, 
  stats: VillageStats, 
  hero: HeroContent, 
  dailyPosts: DailyPost[], 
  onLikeDaily: (id: string) => void, 
  config: SiteConfig,
  onAddDaily: (content: string, imageUrl?: string) => void
}) => {
  // Only show ward members that match the current sarpanch's term
  const currentWardMembers = (currentSarpanch.wardMembers || []).filter(w => w.period === currentSarpanch.term);
  return (
  <div className="pb-20">
    <section className="bg-slate-900 text-white relative overflow-hidden py-24">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-green-700/10 skew-x-12 transform translate-x-1/4"></div>
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div className="order-2 md:order-1">
            <span className="inline-block bg-green-600 text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.3em] mb-6">Current Administration</span>
            <h2 className="text-5xl md:text-7xl font-black leading-none mb-4 uppercase tracking-tighter">
              {hero.headline}
            </h2>
            <p className="text-xl text-slate-400 font-medium mb-8 border-l-4 border-green-600 pl-6 leading-relaxed">
              {hero.subheadline}
            </p>
            <div className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-[2.5rem] border border-slate-700/50 mb-10 shadow-2xl">
              <p className="text-xl italic text-slate-300 font-medium leading-relaxed">
                "{currentSarpanch.description}"
              </p>
              <div className="mt-6 flex items-center gap-4">
                <div className="w-12 h-1.5 bg-green-600 rounded-full"></div>
                <div>
                  <h4 className="font-black text-lg text-white uppercase tracking-tighter">{currentSarpanch.name}</h4>
                  <p className="text-green-500 font-bold text-xs">Sarpanch, {currentSarpanch.term}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link to="/announcements" className="bg-green-600 hover:bg-green-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl transition-all">
                Active Notices
              </Link>
              <Link to="/community" className="bg-white hover:bg-slate-50 text-slate-900 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl transition-all">
                Join Chaupal
              </Link>
            </div>
          </div>
          <div className="order-1 md:order-2 flex justify-center">
            <div className="relative">
              <div className="border-[12px] border-slate-800 shadow-2xl rounded-[3rem] overflow-hidden">
                <img 
                  src={currentSarpanch.photo} 
                  className="w-full md:w-[450px] h-[600px] object-cover" 
                  alt={currentSarpanch.name} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="bg-white py-12 -mt-10 relative z-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-[3rem] shadow-2xl border p-8 md:p-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Citizens', value: stats.population, icon: <Users size={32} className="text-green-600" /> },
            { label: 'Homes', value: stats.households, icon: <Home size={32} className="text-blue-600" /> },
            { label: 'Literacy', value: stats.literacy, icon: <Eye size={32} className="text-purple-600" /> },
            { label: 'Area', value: stats.area, icon: <Layout size={32} className="text-orange-600" /> }
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center text-center p-4">
              <div className="bg-slate-50 p-4 rounded-2xl mb-4 shadow-inner">{s.icon}</div>
              <div className="text-4xl font-black text-slate-900 tracking-tighter">{s.value}</div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Ward Council Quick Glance */}
    {currentWardMembers.length > 0 && (
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Village Ward Council</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2 italic">Representing every corner of our community</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
          {currentWardMembers.map(wm => (
            <div key={wm.id} className="text-center group">
              <div className="relative mb-4 mx-auto w-24 h-24 md:w-28 md:h-28">
                <img src={wm.photo} className="w-full h-full object-cover rounded-full border-4 border-white shadow-xl grayscale group-hover:grayscale-0 transition-all duration-500" alt={wm.name} />
                <div className="absolute -bottom-1 right-1 bg-green-600 text-white p-1 rounded-full shadow-lg"><ShieldCheck size={12} /></div>
              </div>
              <h4 className="font-black text-sm uppercase italic tracking-tighter">{wm.name}</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ward {wm.wardNumber}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    <DailyFeed 
      dailyPosts={dailyPosts} 
      onLike={onLikeDaily} 
      onAddPost={onAddDaily}
      config={config} 
    />

    <section className="max-w-7xl mx-auto px-4 py-20">
      <div className="flex justify-between items-end mb-16">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">{config.announcementHeader}</h2>
          <p className="text-green-600 font-bold uppercase tracking-widest text-xs mt-2">Official administrative updates</p>
        </div>
        <Link to="/announcements" className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all">View All Bulletins</Link>
      </div>
      <div className="grid md:grid-cols-2 gap-10">
        {posts.slice(0, 2).map(post => (
          <div key={post.id} className="group bg-white rounded-[3rem] border-2 border-slate-100 p-4 shadow-lg hover:shadow-2xl transition-all">
            <div className="relative h-64 rounded-[2.2rem] overflow-hidden mb-8">
              <img src={post.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
              <div className="absolute top-4 left-4">
                <span className="bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-sm">{post.type}</span>
              </div>
            </div>
            <div className="px-6 pb-6">
              <div className="text-xs text-slate-400 font-bold mb-3">{post.date} &bull; BY {post.author}</div>
              <h3 className="text-2xl font-black text-slate-900 mb-4 group-hover:text-green-700 transition-colors uppercase tracking-tight">{post.title}</h3>
              <p className="text-slate-500 font-medium leading-relaxed line-clamp-2 mb-6">{post.content}</p>
              <Link to="/announcements" className="inline-flex items-center gap-2 text-green-700 font-black text-sm uppercase tracking-widest hover:translate-x-1 transition-transform">
                Read More <ChevronRight size={18} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  </div>
  );
};

const HistoryPage = ({ sarpanchs, config }: { sarpanchs: Sarpanch[], config: SiteConfig }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 py-24 bg-slate-50/50">
      <div className="text-center mb-20">
        <div className="inline-flex p-4 bg-white rounded-3xl shadow-xl border mb-8"><HistoryIcon size={40} className="text-green-700" /></div>
        <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 uppercase tracking-tighter">{config.historyHeader}</h2>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto font-bold uppercase tracking-widest leading-loose">A tribute to the architects of our village history.</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-16 px-4">
        {sarpanchs.map((s) => (
          <div key={s.id} className="relative group">
            <div className="bg-[#1a1a1a] p-8 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] transform hover:-translate-y-4 transition-all duration-500 rounded-sm">
              <div className="relative aspect-[4/5] overflow-hidden border-[12px] border-slate-200">
                 <img src={s.photo} alt={s.name} className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700" />
                 <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.4)] pointer-events-none"></div>
                 {s.isCurrent && (
                   <div className="absolute top-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl">Current</div>
                 )}
              </div>
              <div className="mt-8 text-center px-4">
                <div className="inline-block px-4 py-1 bg-white/10 text-white text-[10px] font-black uppercase tracking-[0.3em] mb-4 border border-white/20">
                  Term: {s.term}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2 font-serif">{s.name}</h3>
                <div className="w-12 h-0.5 bg-green-500 mx-auto mb-6"></div>
                
                {s.achievements && s.achievements.length > 0 && (
                  <div className="mt-6 text-left border-t border-white/10 pt-4 bg-white/5 p-4 rounded-xl">
                    <p className="text-[8px] font-black uppercase text-green-500 tracking-widest mb-3 flex items-center gap-1">
                      <Award size={10} /> Key Achievements
                    </p>
                    <ul className="grid grid-cols-1 gap-3">
                      {s.achievements.slice(0, 4).map((ach, idx) => (
                        <li key={idx} className="text-[10px] text-slate-300 font-bold uppercase flex items-start gap-2">
                          <span className="text-green-500 shrink-0">{idx + 1}.</span>
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <p className="text-slate-400 text-xs italic mt-6 leading-relaxed">"{s.description}"</p>

                {s.wardMembers && s.wardMembers.length > 0 && (
                  <button 
                    onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                    className="mt-6 w-full py-3 bg-white/5 text-slate-300 font-black uppercase tracking-widest text-[9px] hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                  >
                    {/* Fixed: Use 'Users' icon instead of non-existent 'Users2' */}
                    {expandedId === s.id ? <X size={12} /> : <Users size={12} />}
                    {expandedId === s.id ? 'Hide Ward Council' : 'View Ward Council'}
                  </button>
                )}

                {expandedId === s.id && s.wardMembers && (
                  <div className="mt-6 grid grid-cols-3 gap-4 animate-in slide-in-from-top-4">
                    {s.wardMembers.map(wm => (
                      <div key={wm.id} className="flex flex-col items-center">
                        <img src={wm.photo} className="w-12 h-12 rounded-full object-cover border-2 border-green-500 mb-2" />
                        <span className="text-[7px] text-white uppercase tracking-tighter line-clamp-1">{wm.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-48 h-12 bg-gradient-to-br from-[#d4af37] to-[#b8860b] shadow-lg flex items-center justify-center border-2 border-[#8b6508] transform -rotate-1">
                 <span className="text-black font-serif font-black text-[10px] uppercase tracking-widest text-center px-2">{s.name}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const WardCouncilPage = ({ wardMembers, setWardMembers, config, triggerNotification, isAdmin }: { wardMembers: WardMember[], setWardMembers: any, config: SiteConfig, triggerNotification: (msg: string) => void, isAdmin: boolean }) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [wardNumber, setWardNumber] = useState('');
  const [period, setPeriod] = useState('2020-2025');
  const [photo, setPhoto] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        if (file.size > 20 * 1024 * 1024) {
          alert('File size too large. Please select an image under 20MB.');
          return;
        }
        
        if (!file.type.startsWith('image/')) {
          alert('Please select a valid image file.');
          return;
        }
        
        const base64 = await fileToBase64(file, 300, 300); // Medium for sarpanch
        setPhoto(base64);
        triggerNotification('Photo uploaded successfully!');
      } catch (error) {
        console.error('Error processing photo:', error);
        alert('Error processing photo. Please try again.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !wardNumber.trim() || !period.trim() || !photo) {
      alert('Please fill all required fields');
      return;
    }
    
    const newMember: WardMember = {
      id: Date.now().toString(),
      name: name.trim(),
      wardNumber: wardNumber.trim(),
      period: period.trim(),
      photo
    };
    
    // Add to wardMembers state
    setWardMembers(prev => [...prev, newMember]);
    
    // Try to save to Firebase in background
    try {
      await saveWardMember(newMember);
      triggerNotification(`Ward member ${name.trim()} added successfully!`);
    } catch (error) {
      console.error('Firebase save failed, using local storage:', error);
      triggerNotification(`Ward member ${name.trim()} added locally!`);
    }
    
    // Reset form
    setName('');
    setWardNumber('');
    setPeriod('2020-2025');
    setPhoto('');
    setShowForm(false);
  };

  // Get all ward members
  const allWardMembers = wardMembers;
  
  // Group members by period
  const membersByPeriod = allWardMembers.reduce((acc, member) => {
    if (!acc[member.period]) {
      acc[member.period] = [];
    }
    acc[member.period].push(member);
    return acc;
  }, {} as Record<string, WardMember[]>);

  return (
    <div className="max-w-7xl mx-auto px-4 py-24">
      <div className="text-center mb-20">
        <div className="inline-flex p-4 bg-white rounded-3xl shadow-xl border mb-8"><Users size={40} className="text-green-700" /></div>
        <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 uppercase tracking-tighter">Ward Council</h2>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto font-bold uppercase tracking-widest leading-loose">Representatives serving our village community.</p>
        
        <div className="max-w-md mx-auto mt-12">
          {!showForm ? (
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-3 mx-auto bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-700 shadow-2xl transition-all"
            >
              <Plus size={18} /> Add Ward Member
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-50 animate-in zoom-in-95 duration-500">
              <h3 className="text-xl font-black uppercase tracking-tight mb-6">New Ward Representative</h3>
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Full Name"
                  className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:border-green-600"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input 
                  type="text" 
                  placeholder="Ward Number"
                  className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:border-green-600"
                  value={wardNumber}
                  onChange={(e) => setWardNumber(e.target.value)}
                  required
                />
                <input 
                  type="text" 
                  placeholder="Period (e.g., 2020-2025)"
                  className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:border-green-600"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  required
                />
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Upload Photo *</label>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-slate-50 border-2 border-dashed border-slate-300 p-6 rounded-2xl flex flex-col items-center gap-3 hover:border-green-600 hover:bg-green-50 transition-all"
                  >
                    {photo ? (
                      <div className="flex flex-col items-center gap-2">
                        <img src={photo} className="h-24 w-24 rounded-full object-cover shadow-sm" />
                        <span className="text-[10px] font-black uppercase text-green-600">Photo Selected ✓</span>
                      </div>
                    ) : (
                      <>
                        <ImagePlus size={32} className="text-slate-300" />
                        <span className="text-[10px] font-black uppercase text-slate-400">Click to Upload Photo</span>
                        <span className="text-[8px] text-red-500 font-bold">Required</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="flex gap-2 pt-4">
                   <button 
                    type="submit" 
                    disabled={!name.trim() || !wardNumber.trim() || !period.trim() || !photo}
                    className="flex-1 bg-green-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-600 transition-all"
                   >
                     {(!name.trim() || !wardNumber.trim() || !period.trim() || !photo) ? 'Fill All Fields' : 'Add Ward Member'}
                   </button>
                   <button type="button" onClick={() => {
                     setShowForm(false);
                     setName('');
                     setWardNumber('');
                     setPeriod('2020-2025');
                     setPhoto('');
                   }} className="px-6 bg-slate-100 text-slate-500 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all">Cancel</button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="space-y-12">
        {Object.entries(membersByPeriod).sort(([a], [b]) => b.localeCompare(a)).map(([period, members]) => (
          <div key={period} className="bg-white rounded-[3rem] p-8 shadow-xl border-2 border-slate-100">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{period}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{members.length} Ward Representatives</p>
              </div>
              <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">
                {period === '2020-2025' ? 'Current Term' : 'Previous Term'}
              </div>
            </div>
            
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-4">
              {members.map((member) => (
                <div key={member.id} className="relative group text-center">
                  <div className="relative">
                    <img 
                      src={member.photo} 
                      alt={member.name} 
                      className="w-20 h-20 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 border-2 border-white shadow-md mx-auto" 
                    />
                    {isAdmin && (
                    <button 
                      onClick={async () => {
                        if (confirm('Remove this ward member?')) {
                          setWardMembers(prev => prev.filter(w => w.id !== member.id));
                          try {
                            await deleteWardMember(member.id);
                            triggerNotification('Ward member removed from database.');
                          } catch (error) {
                            console.error('Failed to delete from database, trying localStorage:', error);
                            // Fallback to localStorage
                            setWardMembers(prev => prev.filter(w => w.id !== member.id));
                            triggerNotification('Ward member removed locally.');
                          }
                        }
                      }}
                      className="absolute -top-1 -right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <X size={8} />
                    </button>
                    )}
                  </div>
                  <div className="mt-2">
                    <h4 className="text-[8px] font-black text-slate-900 uppercase tracking-tighter line-clamp-1">{member.name}</h4>
                    <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Ward {member.wardNumber}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AnnouncementsPage = ({ posts, config }: { posts: Post[], config: SiteConfig }) => (
  <div className="max-w-5xl mx-auto px-4 py-24">
    <div className="flex flex-col md:flex-row justify-between items-center mb-20 gap-8">
      <div>
        <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">{config.announcementHeader}</h2>
        <p className="text-green-700 font-black uppercase tracking-widest text-xs mt-2">Verified administrative communications</p>
      </div>
    </div>
    <div className="space-y-12">
      {posts.map(post => (
        <article key={post.id} className="bg-white rounded-[3rem] overflow-hidden border-2 border-slate-50 shadow-lg hover:shadow-2xl transition-all flex flex-col md:flex-row group">
          {post.imageUrl && (
            <div className="md:w-1/3 h-72 md:h-auto overflow-hidden">
              <img src={post.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
            </div>
          )}
          <div className={`p-10 md:p-12 ${post.imageUrl ? 'md:w-2/3' : 'w-full'}`}>
            <div className="flex items-center justify-between mb-8">
              <span className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">{post.type}</span>
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{post.date}</span>
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-6 uppercase tracking-tighter leading-none">{post.title}</h3>
            <p className="text-slate-600 text-lg leading-relaxed font-medium mb-10 whitespace-pre-wrap">{post.content}</p>
            <div className="flex items-center gap-3 pt-8 border-t border-slate-100">
               <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                <User size={20} />
               </div>
               <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ISSUING AUTHORITY</p>
                <p className="text-sm font-black text-slate-900 uppercase">{post.author}</p>
               </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  </div>
);

const GalleryPage = ({ items, config, onAddPhoto }: { items: GalleryItem[], config: SiteConfig, onAddPhoto: (url: string, caption: string) => void }) => {
  const [showForm, setShowForm] = useState(false);
  const [base64, setBase64] = useState('');
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const b64 = await fileToBase64(file, 800, 600); // Larger for gallery
      setBase64(b64);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!base64.trim()) return;
    onAddPhoto(base64, caption);
    setBase64('');
    setCaption('');
    setShowForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-24">
      <div className="text-center mb-20">
        <h2 className="text-6xl font-black text-slate-900 mb-4 tracking-tighter uppercase">{config.galleryHeader}</h2>
        <p className="text-green-700 font-black uppercase tracking-widest text-sm mb-12">Village through the lens</p>
        
        <div className="max-w-md mx-auto">
          {!showForm ? (
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-3 mx-auto bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-700 shadow-2xl transition-all"
            >
              <Upload size={18} /> Contribute Photo
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-50 animate-in zoom-in-95 duration-500">
              <h3 className="text-xl font-black uppercase tracking-tight mb-6">Share Village Image</h3>
              <div className="space-y-4">
                <div className="text-left">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-2 block">Choose Photo</label>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-slate-50 border-2 border-dashed border-slate-300 p-6 rounded-2xl flex flex-col items-center gap-3 hover:border-green-600 hover:bg-green-50 transition-all group"
                  >
                    {base64 ? (
                      <img src={base64} className="h-32 rounded-xl object-cover shadow-sm" />
                    ) : (
                      <>
                        <ImagePlus size={32} className="text-slate-300 group-hover:text-green-600" />
                        <span className="text-[10px] font-black uppercase text-slate-400">Browse from device</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="text-left">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-2 block">Caption (Optional)</label>
                  <input 
                    type="text" 
                    placeholder="What is this photo about?"
                    className="w-full bg-slate-50 border p-4 rounded-2xl font-bold text-xs outline-none focus:border-green-600 transition-all"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 pt-4">
                   <button 
                    type="submit" 
                    disabled={!base64}
                    className="flex-1 bg-green-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg disabled:opacity-50"
                   >
                     Upload Now
                   </button>
                   <button type="button" onClick={() => setShowForm(false)} className="px-6 bg-slate-100 text-slate-500 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px]">Cancel</button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mt-12">
        {items.map(item => (
          <div key={item.id} className="group relative rounded-[2.5rem] overflow-hidden shadow-xl bg-white border-4 border-white aspect-[4/5]">
            {item.type === 'image' ? (
              <img src={item.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
            ) : (
              <div className="relative w-full h-full bg-slate-900">
                <video src={item.url} className="w-full h-full object-cover" controls playsInline />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none group-hover:bg-black/40 transition-all">
                   <div className="bg-white/20 backdrop-blur-xl p-6 rounded-full text-white shadow-2xl border border-white/30 transform group-hover:scale-110 transition-transform">
                     <Play size={40} fill="currentColor" />
                   </div>
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-10 flex flex-col justify-end">
              <span className="text-green-500 text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                {item.type === 'image' ? <ImageIcon size={14} /> : <Video size={14} />} {item.type}
              </span>
              <p className="text-white font-black text-2xl leading-none uppercase tracking-tighter">{item.caption}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const VillageMomentsPage = ({ videos, onAddVideo, onDeleteVideo, isAdmin, config, isFirebaseConfigured }: { videos: VideoItem[], onAddVideo: (url: string, title: string, description: string) => void, onDeleteVideo: (id: string) => void, isAdmin: boolean, config: SiteConfig, isFirebaseConfigured: boolean }) => {
  const [showForm, setShowForm] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [resolvedVideos, setResolvedVideos] = useState<VideoItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Resolve video URLs on mount and when videos change
  useEffect(() => {
    const resolveUrls = async () => {
      const resolved = await Promise.all(
        videos.map(async (video) => ({
          ...video,
          url: await resolveVideoUrl(video.url).catch(() => video.url) // Fallback to original URL if resolution fails
        }))
      );
      setResolvedVideos(resolved);
    };
    resolveUrls();
  }, [videos]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      // Check file size (50MB limit for demo)
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        alert('Video file is too large. Maximum size is 50MB. Please choose a smaller video.');
        return;
      }

      // Validate video duration
      try {
        const duration = await getVideoDuration(file);
        if (duration > 90) {
          alert('Video must be 1.30 minutes (90 seconds) or less. Please choose a shorter video.');
          return;
        }
        setVideoFile(file);
      } catch (error) {
        console.error('Error checking video duration:', error);
        alert('Error processing video. Please try again.');
      }
    }
  };

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        resolve(video.duration);
      };
      video.onerror = reject;
      video.src = URL.createObjectURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile || !title.trim()) return;

    setUploading(true);
    try {
      const url = await uploadVideo(videoFile);
      onAddVideo(url, title.trim(), description.trim());
      setVideoFile(null);
      setTitle('');
      setDescription('');
      setShowForm(false);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-24">
      <div className="text-center mb-20">
        <h2 className="text-6xl font-black text-slate-900 mb-4 tracking-tighter uppercase">{config.villageMomentsHeader}</h2>
        <p className="text-green-700 font-black uppercase tracking-widest text-sm mb-12">Captured memories and stories</p>

        {isAdmin && (
          <div className="max-w-md mx-auto">
            {!showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-3 mx-auto bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-700 shadow-2xl transition-all"
              >
                <Upload size={18} /> Upload Video
              </button>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-50 animate-in zoom-in-95 duration-500">
                <h3 className="text-xl font-black uppercase tracking-tight mb-6">Share Village Video</h3>
                <div className="space-y-4">
                  <div className="text-left">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-2 block">Choose Video</label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="video/*"
                      onChange={handleFileChange}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full bg-slate-50 border-2 border-dashed border-slate-300 p-6 rounded-2xl flex flex-col items-center gap-3 hover:border-green-600 hover:bg-green-50 transition-all group"
                    >
                      {videoFile ? (
                        <div className="text-center">
                          <Video size={32} className="text-green-600 mx-auto mb-2" />
                          <span className="text-xs font-bold text-slate-700">{videoFile.name}</span>
                        </div>
                      ) : (
                        <>
                          <Video size={32} className="text-slate-300 group-hover:text-green-600" />
                          <span className="text-[10px] font-black uppercase text-slate-400">Browse video files</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-left">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-2 block">Title</label>
                    <input
                      type="text"
                      placeholder="Video title"
                      className="w-full bg-slate-50 border p-4 rounded-2xl font-bold text-xs outline-none focus:border-green-600 transition-all"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="text-left">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-2 block">Description (Optional)</label>
                    <textarea
                      placeholder="Describe this video..."
                      className="w-full bg-slate-50 border p-4 rounded-2xl font-bold text-xs outline-none focus:border-green-600 transition-all resize-none"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 pt-4">
                     <button
                      type="submit"
                      disabled={!videoFile || !title.trim() || uploading}
                      className="flex-1 bg-green-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg disabled:opacity-50"
                     >
                      {uploading ? 'Uploading...' : 'Upload Now'}
                     </button>
                     <button type="button" onClick={() => setShowForm(false)} className="px-6 bg-slate-100 text-slate-500 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px]">Cancel</button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-12">
        {resolvedVideos.map(video => (
          <div key={video.id} className="group relative rounded-2xl overflow-hidden shadow-xl bg-white border-4 border-white aspect-video">
            <video
              src={video.url}
              className="w-full h-full object-cover"
              controls
              playsInline
              preload="metadata"
              onError={(e) => {
                console.error('Video load error:', e);
                console.error('Video src:', video.url);
                console.error('Video element:', e.currentTarget);
              }}
              onLoadStart={() => console.log('Video load started for:', video.url)}
              onLoadedData={() => console.log('Video data loaded for:', video.url)}
              onCanPlay={() => console.log('Video can play:', video.url)}
            />
            {/* Overlay that doesn't cover controls */}
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4">
              <span className="text-green-500 text-xs font-black uppercase tracking-widest flex items-center gap-1">
                <Video size={12} /> Video
              </span>
              <h3 className="text-white font-black text-sm leading-tight uppercase tracking-tight line-clamp-2">{video.title}</h3>
              {video.description && <p className="text-white/80 text-xs font-medium line-clamp-2">{video.description}</p>}
            </div>
            {isAdmin && (
              <button
                onClick={() => onDeleteVideo(video.id)}
                className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 z-10"
                title="Delete video"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const CommunityForum = ({ messages, onSendMessage, onLike, config, approvedUsers, onRequestAccess, userRequests }: { messages: ForumMessage[], onSendMessage: (user: string, msg: string, cat: string) => void, onLike: (id: string) => void, config: SiteConfig, approvedUsers: ApprovedUser[], onRequestAccess: (name: string, email: string, reason: string) => void, userRequests: UserRequest[] }) => {
  const [userIdInput, setUserIdInput] = useState('');
  const [msg, setMsg] = useState('');
  const [cat, setCat] = useState('GENERAL');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showStatusCheck, setShowStatusCheck] = useState(false);
  const [requestName, setRequestName] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestReason, setRequestReason] = useState('');
  const [checkEmail, setCheckEmail] = useState('');
  const [statusResult, setStatusResult] = useState<string | null>(null);
  const [approvedUserForStatus, setApprovedUserForStatus] = useState<ApprovedUser | null>(null);

  // Simple lookup card state
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupResult, setLookupResult] = useState<string | null>(null);
  const [lookupApprovedUser, setLookupApprovedUser] = useState<ApprovedUser | null>(null);

  // Sign-in state (persisted)
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try { return localStorage.getItem('community_user_id'); } catch { return null; }
  });
  const [currentUserName, setCurrentUserName] = useState<string | null>(() => {
    try { return localStorage.getItem('community_user_name'); } catch { return null; }
  });

  const categories = ['GENERAL', 'DEVELOPMENT', 'FEEDBACK', 'HELP', 'EVENTS'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idToUse = currentUserId || userIdInput;
    if (!idToUse || !msg) return;
    const user = approvedUsers.find(u => u.assignedId === idToUse);
    if (user) {
      onSendMessage(user.assignedId, msg, cat);
      setMsg('');
      if (!currentUserId) setUserIdInput('');
    } else {
      alert('Invalid ID. Please check your ID and try again.');
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestName || !requestEmail || !requestReason) return;
    onRequestAccess(requestName, requestEmail, requestReason);
    setRequestName('');
    setRequestEmail('');
    setRequestReason('');
    setShowRequestForm(false);
    alert('Request submitted! Admin will review and approve your access.');
  };

  const handleStatusCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkEmail) return;

    const approvedUser = approvedUsers.find(u => {
      const request = userRequests.find(r => r.id === u.id);
      return request?.email === checkEmail;
    });

    if (approvedUser) {
      setApprovedUserForStatus(approvedUser);
      setStatusResult(`✅ APPROVED - Your ID: ${approvedUser.assignedId}`);
    } else {
      setApprovedUserForStatus(null);
      const pendingRequest = userRequests.find(r => r.email === checkEmail && r.status === 'pending');
      if (pendingRequest) {
        setStatusResult('⏳ PENDING - Your request is under review');
      } else {
        const rejectedRequest = userRequests.find(r => r.email === checkEmail && r.status === 'rejected');
        if (rejectedRequest) {
          setStatusResult('❌ REJECTED - Your request was not approved');
        } else {
          setStatusResult('❓ NOT FOUND - No request found with this email');
        }
      }
    }
  };

  // Simple immediate lookup for users: enter email and get ID (if approved)
  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupEmail) return;
    const approvedUser = approvedUsers.find(u => {
      const request = userRequests.find(r => r.id === u.id);
      return request?.email === lookupEmail;
    });
    if (approvedUser) {
      setLookupApprovedUser(approvedUser);
      setLookupResult(`✅ Your ID: ${approvedUser.assignedId}`);
    } else {
      setLookupApprovedUser(null);
      const pendingRequest = userRequests.find(r => r.email === lookupEmail && r.status === 'pending');
      if (pendingRequest) setLookupResult('⏳ Your request is pending');
      else {
        const rejectedRequest = userRequests.find(r => r.email === lookupEmail && r.status === 'rejected');
        if (rejectedRequest) setLookupResult('❌ Your request was rejected');
        else setLookupResult('❓ No request found with this email');
      }
    }
  }; 

  return (
    <div className="max-w-4xl mx-auto px-4 py-24">
      <div className="text-center mb-16">
        <h2 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter uppercase">{config.forumHeader}</h2>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">A respectful digital space for our village community</p>
      </div>

      {/* ---------- Quick ID lookup card (moved here) ---------- */}
      <div className="max-w-md mx-auto mb-6 p-6 bg-white rounded-2xl shadow-md">
        <h3 className="text-lg font-black mb-3">Find your Forum ID</h3>
        <form onSubmit={handleLookupSubmit} className="flex gap-2">
          <input type="email" value={lookupEmail} onChange={e => setLookupEmail(e.target.value)} placeholder="Enter your email" className="w-full p-3 border rounded-2xl" required />
          <button type="submit" className="bg-blue-700 text-white px-4 py-2 rounded-2xl">Find ID</button>
        </form>
        {lookupResult && (
          <div className="mt-3 p-3 bg-slate-100 rounded-2xl">
            <p className="font-bold">{lookupResult}</p>
            {lookupApprovedUser && (
              <div className="mt-2">
                <button onClick={() => { try { navigator.clipboard?.writeText(lookupApprovedUser.assignedId); alert('Copied ID'); } catch { alert('Copy failed'); } }} className="px-3 py-1 bg-slate-50 rounded-2xl">Copy ID</button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-[3.5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] border-2 border-slate-50 overflow-hidden flex flex-col h-[800px]">
        <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-green-600 p-3 rounded-2xl shadow-lg"><MessageSquare size={24} /></div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-tight">Community Feed</h3>
              <p className="text-slate-400 text-xs font-bold">{messages.length} active discussions</p>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-slate-50/30">
          {messages.map(m => (
            <div key={m.id} className="group flex gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="w-14 h-14 shrink-0 bg-white border-2 border-slate-100 rounded-[1.2rem] flex items-center justify-center text-slate-300 shadow-sm group-hover:shadow-md transition-all">
                <User size={32} />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-slate-900 uppercase tracking-tighter text-lg">{m.user}</span>
                    <span className="bg-slate-200 text-slate-500 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest">{m.category}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{m.timestamp}</span>
                </div>
                <div className="bg-white p-6 rounded-[2rem] rounded-tl-none border-2 border-slate-50 shadow-sm text-slate-700 font-medium text-lg leading-relaxed">
                  {m.message}
                </div>
                <button onClick={() => onLike(m.id)} className="flex items-center gap-2 text-slate-400 hover:text-green-600 transition-colors font-black text-[10px] uppercase tracking-widest bg-white px-3 py-1.5 rounded-full border shadow-sm">
                  <ThumbsUp size={14} /> {m.likes} HELPFUL
                </button>
              </div>
            </div>
          ))}
        </div>

        {approvedUsers.length > 0 ? (
          <form onSubmit={handleSubmit} className="p-8 border-t-2 border-slate-50 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <div className="md:col-span-1 space-y-3">
                  {currentUserId ? (
                    <div className="flex items-center gap-3">
                      <div className="px-4 py-3 bg-green-50 rounded-2xl font-black text-sm">Signed in: {currentUserName} ({currentUserId})</div>
                      <button onClick={() => { setCurrentUserId(null); setCurrentUserName(null); try { localStorage.removeItem('community_user_id'); localStorage.removeItem('community_user_name'); } catch {} }} className="px-4 py-2 bg-red-600 text-white rounded-2xl">Sign Out</button>
                    </div>
                  ) : (
                    <input type="text" placeholder="ENTER YOUR ID" className="w-full p-4 bg-slate-50 border-2 rounded-2xl outline-none font-black text-xs uppercase" value={userIdInput} onChange={e => setUserIdInput(e.target.value)} />
                  )}
                  <select className="w-full p-4 bg-slate-50 border-2 rounded-2xl outline-none font-black text-xs uppercase" value={cat} onChange={e => setCat(e.target.value)}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
               </div>
               <div className="md:col-span-3 relative">
                  <textarea placeholder="Share your thoughts..." className="w-full h-full p-6 bg-slate-50 border-2 rounded-[2rem] outline-none font-medium text-lg resize-none" value={msg} onChange={e => setMsg(e.target.value)} />
                  <button className="absolute bottom-4 right-4 bg-green-700 text-white p-4 rounded-2xl hover:bg-green-600 transition-all shadow-xl"><Send size={24} /></button>
               </div>
            </div>
          </form>
        ) : (
          <div className="p-8 border-t-2 border-slate-50 bg-white text-center">
            {!showRequestForm && !showStatusCheck ? (
              <div className="space-y-4">
                <p className="text-slate-600 mb-4 font-bold">Request access to participate in community discussions</p>
                <div className="flex gap-4 justify-center">
                  <button onClick={() => setShowRequestForm(true)} className="bg-green-700 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-600 transition-all">
                    Request Access
                  </button>
                  <button onClick={() => setShowStatusCheck(true)} className="bg-blue-700 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all">
                    Check Status
                  </button>
                </div>
              </div>
            ) : showRequestForm ? (
              <form onSubmit={handleRequestSubmit} className="max-w-md mx-auto space-y-4">
                <h3 className="text-xl font-black uppercase mb-4">Request Forum Access</h3>
                <input type="text" placeholder="Full Name" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none" value={requestName} onChange={e => setRequestName(e.target.value)} required />
                <input type="email" placeholder="Email Address" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none" value={requestEmail} onChange={e => setRequestEmail(e.target.value)} required />
                <textarea placeholder="Reason for joining community forum" className="w-full p-4 bg-slate-50 border rounded-2xl font-medium h-24 resize-none outline-none" value={requestReason} onChange={e => setRequestReason(e.target.value)} required />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-green-700 text-white py-4 rounded-2xl font-black uppercase text-xs">Submit Request</button>
                  <button type="button" onClick={() => setShowRequestForm(false)} className="px-6 bg-slate-100 text-slate-500 py-4 rounded-2xl font-black uppercase text-xs">Cancel</button>
                </div>
              </form>
            ) : (
              <div className="max-w-md mx-auto space-y-4">
                <h3 className="text-xl font-black uppercase mb-4">Check Request Status</h3>
                <form onSubmit={handleStatusCheck} className="space-y-4">
                  <input type="email" placeholder="Enter your email address" className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none" value={checkEmail} onChange={e => setCheckEmail(e.target.value)} required />
                  <button type="submit" className="w-full bg-blue-700 text-white py-4 rounded-2xl font-black uppercase text-xs">Check Status</button>
                </form>
                {statusResult && (
                  <div className="mt-4 p-4 bg-slate-100 rounded-2xl">
                    <p className="font-bold text-sm">{statusResult}</p>
                    {approvedUserForStatus && (
                      <div className="mt-3 flex gap-2">
                        <button onClick={() => {
                          setCurrentUserId(approvedUserForStatus.assignedId);
                          setCurrentUserName(approvedUserForStatus.name);
                          try { localStorage.setItem('community_user_id', approvedUserForStatus.assignedId); localStorage.setItem('community_user_name', approvedUserForStatus.name); } catch {}
                          setShowStatusCheck(false);
                          setStatusResult(null);
                          setCheckEmail('');
                          alert(`Signed in as ${approvedUserForStatus.name} (${approvedUserForStatus.assignedId})`);
                        }} className="bg-green-700 text-white px-4 py-2 rounded-2xl">Sign in as {approvedUserForStatus.name}</button>
                        <button onClick={() => { try { navigator.clipboard?.writeText(approvedUserForStatus.assignedId); alert('Copied ID to clipboard'); } catch { alert('Copy not supported'); } }} className="px-4 py-2 bg-slate-50 rounded-2xl">Copy ID</button>
                      </div>
                    )}
                  </div>
                )}
                <button type="button" onClick={() => { setShowStatusCheck(false); setStatusResult(null); setCheckEmail(''); }} className="px-6 bg-slate-100 text-slate-500 py-3 rounded-2xl font-black uppercase text-xs">Back</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};



const SarpanchForm = ({ onAdd, onCancel }: { onAdd: (sarpanch: Omit<Sarpanch, 'id'>) => void, onCancel: () => void }) => {
  const [name, setName] = useState('');
  const [term, setTerm] = useState('');
  const [description, setDescription] = useState('');
  const [achievements, setAchievements] = useState('');
  const [photo, setPhoto] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file, 800, 1000); // High quality for sarpanch display
      setPhoto(base64);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !term.trim() || !photo) return;
    
    const achArray = achievements ? achievements.split(',').map(s => s.trim()).filter(s => s.length > 0) : [];
    const finalAchievements = [
      ...achArray,
      'Community Development Initiative',
      'Infrastructure Improvement Project', 
      'Education & Healthcare Enhancement',
      'Digital Governance Implementation'
    ].slice(0, 4);

    onAdd({
      name: name.trim().toUpperCase(),
      term: term.trim(),
      photo,
      description: description.trim() || 'Dedicated to serving the village community with integrity and vision.',
      achievements: finalAchievements,
      isCurrent: false,
      wardMembers: []
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[3rem] p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h3 className="text-2xl font-black uppercase mb-6 text-center">Add New Sarpanch</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Sarpanch Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:border-green-600"
              placeholder="Enter full name"
              required
            />
          </div>
          
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Term Period</label>
            <input 
              type="text" 
              value={term} 
              onChange={(e) => setTerm(e.target.value)}
              className="w-full p-4 bg-slate-50 border rounded-2xl font-bold outline-none focus:border-green-600"
              placeholder="e.g. 2024-2029"
              required
            />
          </div>
          
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Photo</label>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
              required
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-slate-50 border-2 border-dashed border-slate-300 p-6 rounded-2xl flex flex-col items-center gap-3 hover:border-green-600 hover:bg-green-50 transition-all"
            >
              {photo ? (
                <img src={photo} className="h-32 rounded-xl object-cover shadow-sm" />
              ) : (
                <>
                  <ImagePlus size={32} className="text-slate-300" />
                  <span className="text-[10px] font-black uppercase text-slate-400">Click to upload photo</span>
                </>
              )}
            </button>
          </div>
          
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Description/Vision</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-4 bg-slate-50 border rounded-2xl font-medium h-24 resize-none outline-none focus:border-green-600"
              placeholder="Leadership vision and goals..."
            />
          </div>
          
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Achievements (comma separated)</label>
            <textarea 
              value={achievements} 
              onChange={(e) => setAchievements(e.target.value)}
              className="w-full p-4 bg-slate-50 border rounded-2xl font-medium h-20 resize-none outline-none focus:border-green-600"
              placeholder="Achievement 1, Achievement 2, Achievement 3..."
            />
          </div>
          
          <div className="flex gap-4 pt-4">
            <button 
              type="submit" 
              disabled={!name.trim() || !term.trim() || !photo}
              className="flex-1 bg-green-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Sarpanch
            </button>
            <button 
              type="button" 
              onClick={onCancel}
              className="px-8 bg-slate-100 text-slate-500 py-4 rounded-2xl font-black uppercase tracking-widest text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Admin Section ---

const AdminDashboard = ({ 
  posts, setPosts, 
  sarpanchs, setSarpanchs, 
  gallery, setGallery, 
  stats, setStats,
  panchayatName, setPanchayatName,
  forum, setForum,
  hero, setHero,
  dailyPosts, setDailyPosts,
  config, setConfig,
  userRequests, setUserRequests,
  approvedUsers, setApprovedUsers,
  triggerNotification
}: { 
  posts: Post[], setPosts: any, 
  sarpanchs: Sarpanch[], setSarpanchs: any,
  gallery: GalleryItem[], setGallery: any,
  stats: VillageStats, setStats: any,
  panchayatName: string, setPanchayatName: any,
  forum: ForumMessage[], setForum: any,
  hero: HeroContent, setHero: any,
  dailyPosts: DailyPost[], setDailyPosts: any,
  config: SiteConfig, setConfig: any,
  userRequests: UserRequest[], setUserRequests: any,
  approvedUsers: ApprovedUser[], setApprovedUsers: any,
  triggerNotification: (msg: string) => void
}) => {
  const [tab, setTab] = useState<'branding' | 'leadership' | 'content' | 'feed' | 'gallery' | 'forum' | 'users'>('branding');
  const [showSarpanchForm, setShowSarpanchForm] = useState(false);
  const [editingPost, setEditingPost] = useState<string | null>(null);
  const [editingDaily, setEditingDaily] = useState<string | null>(null);
  const [editingSarpanch, setEditingSarpanch] = useState<string | null>(null);
  const [editingWardMember, setEditingWardMember] = useState<string | null>(null);

  const addSarpanch = async (sarpanchData: Omit<Sarpanch, 'id'>) => {
    const newSarpanch: Sarpanch = {
      ...sarpanchData,
      id: Date.now().toString()
    };
    
    // Update local state
    setSarpanchs((prev: Sarpanch[]) => [newSarpanch, ...prev]);
    
    // Save to Firebase
    try {
      await saveSarpanch(newSarpanch);
      console.log('Sarpanch saved to Firebase');
    } catch (error) {
      console.error('Failed to save sarpanch to Firebase:', error);
    }
    
    triggerNotification(`LEADERSHIP RECORD CREATED: ${sarpanchData.name}`);
    setShowSarpanchForm(false);
  };

  const addWardMember = async (sid: string) => {
    const name = prompt('WARD MEMBER NAME:');
    if (!name?.trim()) return;
    
    const ward = prompt('WARD NUMBER:');
    if (!ward?.trim()) return;
    
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        try {
          const photo = await fileToBase64(file, 300, 300); // Medium for ward member
          let finalPhoto = photo;
          if (photo.startsWith('data:image/')) {
            // Upload to storage
            try {
              const fileName = `ward-member-${Date.now()}.jpg`;
              finalPhoto = await uploadImage(photo, fileName);
            } catch (error) {
              console.error('Failed to upload ward member photo:', error);
              // Keep base64 as fallback
            }
          }
          
          const newMember: WardMember = { 
            id: Date.now().toString(), 
            name: name.trim(), 
            wardNumber: ward.trim(), 
            period: sarpanchs.find(s => s.id === sid)?.term || 'Current',
            photo: finalPhoto
          };
          
          // Update local state
          setSarpanchs((prev: Sarpanch[]) => prev.map(s => {
            if (s.id === sid) {
              return { ...s, wardMembers: [...(s.wardMembers || []), newMember] };
            }
            return s;
          }));
          
          // Save to Firebase
          try {
            await saveWardMember(newMember);
            console.log('Ward member saved to Firebase');
          } catch (error) {
            console.error('Failed to save ward member to Firebase:', error);
          }
          
          triggerNotification(`WARD MEMBER ADDED TO COUNCIL`);
        } catch (err) {
          console.error('Error adding ward member:', err);
          alert('Error processing photo. Please try again.');
        }
      } else {
        alert('Please select a photo to continue.');
      }
    };
    fileInput.click();
  };

  const removeWardMember = async (sid: string, wmid: string) => {
    if (confirm('Delete this ward representative?')) {
      // Update local state
      setSarpanchs((prev: Sarpanch[]) => prev.map(s => {
        if (s.id === sid) {
          return { ...s, wardMembers: s.wardMembers?.filter(w => w.id !== wmid) };
        }
        return s;
      }));
      
      // Delete from Firebase
      try {
        await deleteWardMember(wmid);
        console.log('Ward member deleted from Firebase');
      } catch (error) {
        console.error('Failed to delete ward member from Firebase:', error);
      }
    }
  };

  // Announcement creation (modal)
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContentText, setAnnouncementContentText] = useState('');
  const [announcementType, setAnnouncementType] = useState<Post['type']>('announcement');
  const [announcementImage, setAnnouncementImage] = useState('');

  const handleAnnouncementFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const b64 = await fileToBase64(file, 800, 600); // Large for announcements
      setAnnouncementImage(b64);
    }
  };

  const publishAnnouncement = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!announcementTitle.trim() || !announcementContentText.trim()) return;
    
    let finalImageUrl = announcementImage;
    if (announcementImage && announcementImage.startsWith('data:image/')) {
      // Upload to storage
      try {
        const fileName = `announcement-${Date.now()}.jpg`;
        finalImageUrl = await uploadImage(announcementImage, fileName);
      } catch (error) {
        console.error('Failed to upload announcement image:', error);
        // Keep base64 as fallback
      }
    }
    
    const newPost: Post = {
      id: Date.now().toString(),
      title: announcementTitle.trim().toUpperCase(),
      content: announcementContentText.trim(),
      type: announcementType,
      date: new Date().toLocaleDateString(),
      author: 'ADMIN OFFICE',
      imageUrl: finalImageUrl || undefined
    };
    
    // Update local state
    setPosts(prev => [newPost, ...prev]);
    
    // Save to Firebase
    try {
      await savePost(newPost);
      console.log('Post saved to Firebase');
    } catch (error) {
      console.error('Failed to save post to Firebase:', error);
    }
    
    triggerNotification(`BULLETIN PUBLISHED: ${announcementTitle.trim().toUpperCase()}`);
    setShowAnnouncementForm(false);
    setAnnouncementTitle('');
    setAnnouncementContentText('');
    setAnnouncementImage('');
    setAnnouncementType('announcement');
  }; 

  return (
    <div className="max-w-7xl mx-auto px-4 py-24">
      <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
        <div className="flex items-center gap-6">
          <div className="bg-slate-900 text-white p-5 rounded-[2rem] shadow-2xl rotate-3"><Settings size={40} /></div>
          <div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">ADMIN HUB</h2>
            <p className="text-green-700 font-black uppercase tracking-[0.4em] text-[10px]">MASTER MODERATION ACTIVE</p>
          </div>
        </div>
        <button onClick={() => { localStorage.setItem('panchayat_state', JSON.stringify({ posts, sarpanchs, gallery, userRequests, approvedUsers, stats, forum, hero, dailyPosts, config })); alert('DATABASE SYNC SUCCESSFUL'); }} className="bg-green-700 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-2xl hover:bg-green-600 transition-all flex items-center gap-2">
          <Save size={20} /> SYNC DATABASE
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-12 bg-slate-100 p-2 rounded-[2.5rem] shadow-inner overflow-x-auto">
        {(['branding', 'leadership', 'content', 'feed', 'gallery', 'forum', 'users'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-8 py-5 rounded-[2rem] font-black uppercase tracking-widest text-[10px] transition-all shrink-0 ${tab === t ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-400'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white p-12 rounded-[4rem] border shadow-2xl">
        {tab === 'branding' && (
          <div className="space-y-12 max-w-3xl">
            <h3 className="text-2xl font-black uppercase flex items-center gap-3"><Layout className="text-green-600" /> Site Customization</h3>
            <div className="grid gap-8">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 block mb-3">SITE TITLE</label>
                <input type="text" value={panchayatName} onChange={e => setPanchayatName(e.target.value.toUpperCase())} className="w-full p-6 bg-slate-50 border rounded-3xl font-black text-3xl outline-none focus:border-green-600 transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                {Object.keys(stats).map((key) => (
                  <div key={key}>
                    <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">{key.toUpperCase()}</label>
                    <input type="text" value={(stats as any)[key]} onChange={e => setStats({...stats, [key]: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl font-black" />
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-8">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Notice Board Header</label>
                  <input type="text" value={config.announcementHeader} onChange={e => setConfig({...config, announcementHeader: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl font-black" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">History Tab Header</label>
                  <input type="text" value={config.historyHeader} onChange={e => setConfig({...config, historyHeader: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl font-black" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Daily Pulse Header</label>
                  <input type="text" value={config.dailyFeedHeader} onChange={e => setConfig({...config, dailyFeedHeader: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl font-black" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2">Footer Slogan</label>
                  <textarea value={config.footerText} onChange={e => setConfig({...config, footerText: e.target.value})} className="w-full p-4 bg-slate-50 border rounded-2xl font-medium text-sm h-24" />
                </div>
              </div>
            </div>
            
            <div className="space-y-6 pt-10 border-t">
               <h3 className="text-2xl font-black uppercase flex items-center gap-3"><ImageIcon className="text-blue-600" /> Landing Page Messaging</h3>
               <div className="grid gap-6">
                  <input type="text" value={hero.headline} onChange={e => setHero({...hero, headline: e.target.value})} className="w-full p-5 bg-slate-50 border rounded-3xl font-black text-2xl outline-none" />
                  <textarea value={hero.subheadline} onChange={e => setHero({...hero, subheadline: e.target.value})} className="w-full p-5 bg-slate-50 border rounded-3xl font-medium text-lg h-32 resize-none outline-none" />
               </div>
            </div>
          </div>
        )}

        {tab === 'leadership' && (
          <div className="space-y-12">
            <div className="flex justify-between items-center mb-10 border-b pb-6">
              <div>
                <h3 className="text-2xl font-black uppercase">Leadership Directory</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Manage Sarpanchs and their Ward Council</p>
              </div>
              <button onClick={() => setShowSarpanchForm(true)} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] flex items-center gap-2 shadow-xl hover:bg-green-700 transition-all"><Plus size={18} /> NEW SARPANCH PROFILE</button>
            </div>
            <div className="space-y-8">
              {sarpanchs.map(s => (
                <div key={s.id} className="p-10 bg-slate-50 rounded-[3rem] border border-slate-100 flex flex-col gap-10 hover:border-green-400 transition-all">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex flex-col md:flex-row items-center gap-8">
                      <div className="relative">
                        <img src={s.photo} className="w-32 h-32 rounded-[2.5rem] object-cover border-4 border-white shadow-2xl" alt="" />
                        {s.isCurrent && (
                          <div className="absolute -top-2 -right-2 bg-green-600 text-white p-2 rounded-full shadow-xl animate-pulse"><ShieldCheck size={16} /></div>
                        )}
                      </div>
                      <div className="text-center md:text-left">
                        {editingSarpanch === s.id ? (
                          <div className="space-y-3">
                            <input 
                              type="text" 
                              value={s.name} 
                              onChange={e => setSarpanchs(sarpanchs.map(sarp => sarp.id === s.id ? {...sarp, name: e.target.value} : sarp))}
                              className="w-full p-3 bg-white border rounded-2xl font-black text-xl"
                            />
                            <input 
                              type="text" 
                              value={s.term} 
                              onChange={e => setSarpanchs(sarpanchs.map(sarp => sarp.id === s.id ? {...sarp, term: e.target.value} : sarp))}
                              className="w-full p-2 bg-white border rounded-xl font-bold text-sm"
                            />
                            <textarea 
                              value={s.description} 
                              onChange={e => setSarpanchs(sarpanchs.map(sarp => sarp.id === s.id ? {...sarp, description: e.target.value} : sarp))}
                              className="w-full p-3 bg-white border rounded-2xl h-20 text-sm"
                            />
                            <div className="flex gap-2">
                              <button onClick={() => { setEditingSarpanch(null); triggerNotification('Sarpanch details updated'); }} className="bg-green-700 text-white px-4 py-2 rounded-xl text-xs">Save</button>
                              <button onClick={() => setEditingSarpanch(null)} className="bg-slate-100 px-4 py-2 rounded-xl text-xs">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <h4 className="font-black text-2xl text-slate-900 uppercase tracking-tighter italic">{s.name}</h4>
                            <p className="text-sm text-green-700 font-black tracking-widest uppercase">{s.term} ADMINISTRATION</p>
                            <p className="text-[10px] text-slate-400 font-bold max-w-xs mt-2 italic">"{s.description.substring(0, 100)}..."</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      {editingSarpanch !== s.id && (
                        <button onClick={() => setEditingSarpanch(s.id)} className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 shadow-sm"><Settings size={20} /></button>
                      )}
                      <button 
                        onClick={() => setSarpanchs(sarpanchs.map(x => x.id === s.id ? {...x, isCurrent: true} : {...x, isCurrent: false}))} 
                        className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${s.isCurrent ? 'bg-green-700 text-white shadow-xl' : 'bg-white border text-slate-400 hover:text-green-700 shadow-sm'}`}
                      >
                        {s.isCurrent ? 'ACTIVE HEAD' : 'SET AS CURRENT'}
                      </button>
                      <button onClick={() => setSarpanchs(sarpanchs.filter(x => x.id !== s.id))} className="p-4 bg-white border text-red-500 hover:bg-red-50 rounded-2xl shadow-sm"><Trash2 size={24} /></button>
                    </div>
                  </div>

                  {/* Ward Council Moderation */}
                  <div className="pt-10 border-t border-slate-200">
                    <div className="flex justify-between items-center mb-6">
                      <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2 italic">
                        <Users size={16} className="text-green-700" /> Ward Council Members ({s.wardMembers?.length || 0})
                      </h5>
                      <button onClick={() => addWardMember(s.id)} className="text-[9px] font-black text-white bg-slate-900 px-4 py-2 rounded-xl uppercase hover:bg-green-700 transition-all flex items-center gap-1">
                        <PlusCircle size={14} /> Add Ward Rep
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-6">
                      {s.wardMembers?.map(wm => (
                        <div key={wm.id} className="relative group">
                          <img src={wm.photo} className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-md mx-auto mb-2" />
                          <div className="absolute -top-1 -right-1 flex gap-1">
                            <button 
                              onClick={() => setEditingWardMember(editingWardMember === wm.id ? null : wm.id)}
                              className="bg-blue-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                            >
                              <Settings size={8} />
                            </button>
                            <button 
                              onClick={() => removeWardMember(s.id, wm.id)}
                              className="bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                            >
                              <X size={8} />
                            </button>
                          </div>
                          <div className="text-center">
                            {editingWardMember === wm.id ? (
                              <div className="space-y-1">
                                <input 
                                  type="text" 
                                  value={wm.name} 
                                  onChange={e => setSarpanchs(sarpanchs.map(sarp => sarp.id === s.id ? {...sarp, wardMembers: sarp.wardMembers?.map(w => w.id === wm.id ? {...w, name: e.target.value} : w)} : sarp))}
                                  className="w-full p-1 text-[7px] border rounded text-center"
                                />
                                <input 
                                  type="text" 
                                  value={wm.wardNumber} 
                                  onChange={e => setSarpanchs(sarpanchs.map(sarp => sarp.id === s.id ? {...sarp, wardMembers: sarp.wardMembers?.map(w => w.id === wm.id ? {...w, wardNumber: e.target.value} : w)} : sarp))}
                                  className="w-full p-1 text-[7px] border rounded text-center"
                                />
                                <button onClick={() => { setEditingWardMember(null); triggerNotification('Ward member updated'); }} className="bg-green-600 text-white px-2 py-1 rounded text-[6px]">Save</button>
                              </div>
                            ) : (
                              <div>
                                <span className="block text-[8px] font-black uppercase tracking-tighter text-slate-700 line-clamp-1">{wm.name}</span>
                                <span className="block text-[7px] font-black text-slate-400 uppercase">Ward {wm.wardNumber}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      {(!s.wardMembers || s.wardMembers.length === 0) && (
                        <div className="col-span-full py-6 text-center bg-white/50 border-2 border-dashed rounded-2xl">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">No Ward Representatives Logged</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'content' && (
          <div className="space-y-10">
            <div className="flex justify-between items-center mb-10 border-b pb-6">
              <h3 className="text-2xl font-black uppercase italic">Administrative Bulletins</h3>
              <button onClick={() => setShowAnnouncementForm(true)} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] flex items-center gap-2 shadow-xl hover:bg-green-700 transition-all"><Megaphone size={18} /> CREATE NEW BULLETIN</button>
            </div>
            <div className="grid gap-6">
              {posts.map(p => (
                <div key={p.id} className="p-8 bg-slate-50 rounded-[3rem] border flex flex-col gap-6 group hover:border-green-400 transition-all">
                  {editingPost === p.id ? (
                    <div className="space-y-4">
                      <input 
                        type="text" 
                        value={p.title} 
                        onChange={e => setPosts(posts.map(post => post.id === p.id ? {...post, title: e.target.value} : post))}
                        className="w-full p-4 bg-white border rounded-2xl font-black text-xl"
                      />
                      <textarea 
                        value={p.content} 
                        onChange={e => setPosts(posts.map(post => post.id === p.id ? {...post, content: e.target.value} : post))}
                        className="w-full p-4 bg-white border rounded-2xl h-32 font-medium"
                      />
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingPost(null); triggerNotification('Post updated'); }} className="bg-green-700 text-white px-4 py-2 rounded-xl">Save</button>
                        <button onClick={() => setEditingPost(null)} className="bg-slate-100 px-4 py-2 rounded-xl">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                      <div className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-lg border-2 border-white bg-slate-200 shrink-0">
                          {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" /> : <FileText size={32} className="w-full h-full p-5 text-slate-400" />}
                        </div>
                        <div>
                          <h4 className="font-black text-xl text-slate-900 uppercase tracking-tighter italic">{p.title}</h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.date} • BY {p.author}</p>
                          <p className="text-sm text-slate-600 mt-2 line-clamp-2">{p.content}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setEditingPost(p.id)} className="p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 shadow-sm"><Settings size={20} /></button>
                        <button onClick={() => setPosts(posts.filter(x => x.id !== p.id))} className="p-4 bg-red-600 text-white rounded-2xl hover:bg-red-700 shadow-sm"><Trash2 size={20} /></button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'feed' && (
          <div className="space-y-10">
            <h3 className="text-2xl font-black uppercase mb-10 italic">Moderate Gram Pulse Feed</h3>
            <div className="grid gap-6">
              {dailyPosts.map(d => (
                <div key={d.id} className="p-8 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] flex flex-col gap-6">
                  {editingDaily === d.id ? (
                    <div className="space-y-4">
                      <textarea 
                        value={d.content} 
                        onChange={e => setDailyPosts(dailyPosts.map(post => post.id === d.id ? {...post, content: e.target.value} : post))}
                        className="w-full p-4 bg-white border rounded-2xl h-24 font-medium"
                      />
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingDaily(null); triggerNotification('Daily post updated'); }} className="bg-green-700 text-white px-4 py-2 rounded-xl">Save</button>
                        <button onClick={() => setEditingDaily(null)} className="bg-slate-100 px-4 py-2 rounded-xl">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                      <div className="flex items-center gap-6">
                         {d.imageUrl && <img src={d.imageUrl} className="w-16 h-16 rounded-xl object-cover shadow border-2 border-white" />}
                         <div className="flex-1">
                            <p className="font-bold text-slate-700 text-sm italic leading-relaxed">"{d.content}"</p>
                            <p className="text-[9px] font-black text-slate-400 uppercase mt-2 tracking-widest">{d.timestamp} • {d.likes} Endorsements</p>
                         </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setEditingDaily(d.id)} className="p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 shadow-sm"><Settings size={20} /></button>
                        <button onClick={() => setDailyPosts(dailyPosts.filter(x => x.id !== d.id))} className="p-4 text-red-500 bg-white border rounded-2xl hover:bg-red-50 shadow-sm shrink-0"><Trash2 size={20} /></button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'gallery' && (
          <div className="space-y-10">
             <h3 className="text-2xl font-black uppercase mb-10 italic">Gallery Moderation Archive</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              {gallery.map(g => (
                <div key={g.id} className="relative group rounded-[2rem] overflow-hidden aspect-square border-4 border-white shadow-lg bg-slate-100">
                  {g.type === 'image' ? <img src={g.url} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-800 flex items-center justify-center text-white"><Play size={24} /></div>}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onClick={() => setGallery(gallery.filter(x => x.id !== g.id))} className="p-4 bg-red-600 text-white rounded-2xl hover:scale-110 transition-transform"><Trash2 size={24} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'forum' && (
          <div className="space-y-10">
            <h3 className="text-2xl font-black uppercase mb-10 italic">Citizen Chaupal Moderation</h3>
            <div className="grid gap-6">
              {forum.map(f => (
                <div key={f.id} className="p-8 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] flex flex-col md:flex-row justify-between items-start gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="font-black text-slate-900 uppercase tracking-tighter text-lg italic">{f.user}</span>
                      <span className="bg-slate-200 text-slate-500 px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest">{f.category}</span>
                    </div>
                    <p className="text-sm text-slate-600 font-medium italic border-l-4 border-green-500 pl-4">"{f.message}"</p>
                  </div>
                  <button onClick={() => setForum(forum.filter(x => x.id !== f.id))} className="p-4 text-red-500 bg-white border rounded-2xl hover:bg-red-50 shadow-sm shrink-0"><Trash2 size={24} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-10">
            <h3 className="text-2xl font-black uppercase mb-10 italic">Forum Access Management</h3>
            
            <div className="mb-8">
              <h4 className="text-lg font-black uppercase mb-4">Pending Requests ({userRequests.filter(r => r.status === 'pending').length})</h4>
              <div className="grid gap-4">
                {userRequests.filter(r => r.status === 'pending').map(request => (
                  <div key={request.id} className="p-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] flex justify-between items-center">
                    <div>
                      <h5 className="font-black text-slate-900 text-lg">{request.name}</h5>
                      <p className="text-slate-600 text-sm">{request.email}</p>
                      <p className="text-slate-500 text-xs italic mt-2">"{request.reason}"</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          const assignedId = Math.floor(Math.random() * 5000) + 1;
                          setApprovedUsers(prev => [...prev, { id: request.id, name: request.name, assignedId: assignedId.toString() }]);
                          setUserRequests(prev => prev.map(r => r.id === request.id ? {...r, status: 'approved' as const} : r));
                          triggerNotification(`User approved with ID: ${assignedId}`);
                        }}
                        className="bg-green-700 text-white px-4 py-2 rounded-xl font-black text-xs"
                      >
                        APPROVE
                      </button>
                      <button 
                        onClick={() => setUserRequests(prev => prev.map(r => r.id === request.id ? {...r, status: 'rejected' as const} : r))}
                        className="bg-red-600 text-white px-4 py-2 rounded-xl font-black text-xs"
                      >
                        REJECT
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-black uppercase mb-4">Approved Users ({approvedUsers.length})</h4>
              <div className="grid gap-4">
                {approvedUsers.map(user => (
                  <div key={user.id} className="p-6 bg-green-50 border-2 border-green-100 rounded-[2rem] flex justify-between items-center">
                    <div>
                      <h5 className="font-black text-slate-900 text-lg">{user.name}</h5>
                      <p className="text-green-700 font-black text-sm">Approved User</p>
                    </div>
                    <button 
                      onClick={() => {
                        if (confirm('Remove this user access?')) {
                          setApprovedUsers(prev => prev.filter(u => u.id !== user.id));
                          triggerNotification('User access removed');
                        }
                      }}
                      className="bg-red-600 text-white p-2 rounded-xl"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {showAnnouncementForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={publishAnnouncement} className="bg-white rounded-[3rem] p-8 max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-center border rounded-2xl p-4">
              <div className="w-full">
                {announcementImage ? (
                  <img src={announcementImage} className="w-full h-64 object-cover rounded-xl" />
                ) : (
                  <div className="h-64 w-full bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">No image selected</div>
                )}
                <input type="file" id="announcementFile" className="hidden" accept="image/*" onChange={handleAnnouncementFileChange} />
                <div className="mt-4 flex gap-2">
                  <label htmlFor="announcementFile" className="bg-slate-50 px-4 py-2 rounded-2xl cursor-pointer">Upload Image</label>
                  <button type="button" onClick={() => setAnnouncementImage('')} className="px-4 py-2 bg-red-50 rounded-2xl">Remove</button>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase mb-4">New Bulletin</h3>
              <input type="text" value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} placeholder="Title" className="w-full p-4 border rounded-2xl mb-4" />
              <select value={announcementType} onChange={e => setAnnouncementType(e.target.value as Post['type'])} className="w-full p-4 border rounded-2xl mb-4">
                <option value="announcement">Announcement</option>
                <option value="festival">Festival</option>
                <option value="work">Work</option>
                <option value="event">Event</option>
              </select>
              <textarea value={announcementContentText} onChange={e => setAnnouncementContentText(e.target.value)} placeholder="Content" className="w-full p-4 border rounded-2xl h-40 mb-4" />
              <div className="flex gap-2">
                <button type="submit" className="bg-green-700 text-white px-6 py-3 rounded-2xl">Publish</button>
                <button type="button" onClick={() => setShowAnnouncementForm(false)} className="bg-slate-100 px-6 py-3 rounded-2xl">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {showSarpanchForm && (
        <SarpanchForm 
          onAdd={addSarpanch} 
          onCancel={() => setShowSarpanchForm(false)} 
        />
      )}
    </div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: () => void }) => {
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass === 'mokila2026') { 
      onLogin();
      navigate('/admin');
    } else {
      setError('ACCESS DENIED: INCORRECT MASTER CODE');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-900">
      <div className="max-w-md w-full bg-white p-12 rounded-[4rem] shadow-2xl border-t-[12px] border-green-700 animate-in zoom-in-95 duration-500">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-green-100 text-green-700 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner ring-4 ring-green-50">
            <ShieldCheck size={48} />
          </div>
          <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter italic">SECURE LOGIN</h2>
          <p className="text-slate-500 mt-2 font-black uppercase tracking-[0.4em] text-[10px]">PANCHAYAT ADMIN PORTAL</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-8">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] block mb-4 ml-2 text-center">ACCESS KEYCODE</label>
            <input 
              type="password" 
              autoFocus
              className={`w-full p-6 bg-slate-50 border-2 rounded-[2rem] focus:ring-8 focus:ring-green-500/10 outline-none transition-all font-black text-center text-2xl tracking-[0.8em] ${error ? 'border-red-500' : 'border-slate-100 focus:border-green-600'}`}
              placeholder="••••"
              value={pass}
              onChange={e => { setPass(e.target.value); setError(''); }}
            />
            {error && <p className="text-red-500 text-[10px] mt-4 font-black text-center uppercase tracking-widest">{error}</p>}
          </div>
          <button type="submit" className="w-full py-6 bg-slate-900 text-white font-black uppercase tracking-widest rounded-[2rem] hover:bg-slate-800 transition-all shadow-2xl flex items-center justify-center gap-3 active:scale-95">
             AUTHORIZE ENTRY <ChevronRight size={20} />
          </button>
        </form>
        <div className="mt-12 text-center">
           <Link to="/" className="text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-slate-900 transition-colors italic">&larr; ABORT MISSION</Link>
        </div>
      </div>
    </div>
  );
};

// --- App Root ---

export default function App() {
  console.log('App component rendering');
  const [posts, setPosts] = useState<Post[]>([]);
  const [sarpanchs, setSarpanchs] = useState<Sarpanch[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [stats, setStats] = useState<VillageStats>({ population: '0', households: '0', literacy: '0%', area: '0 sqkm' });
  const [forum, setForum] = useState<ForumMessage[]>([]);
  const [userRequests, setUserRequests] = useState<UserRequest[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<ApprovedUser[]>([]);
  const [wardMembers, setWardMembersState] = useState<WardMember[]>([]);

  const setWardMembers = (newWardMembers: WardMember[] | ((prev: WardMember[]) => WardMember[])) => {
    const updated = typeof newWardMembers === 'function' ? newWardMembers(wardMembers) : newWardMembers;
    setWardMembersState(updated);
    // Save to separate localStorage key to avoid size issues
    try {
      localStorage.setItem('ward_members', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save ward members to localStorage:', error);
    }
  };
  const [notification, setNotification] = useState<string | null>(null);
  const [hero, setHero] = useState<HeroContent>({ 
    headline: 'EMPOWERING OUR VILLAGE LEGACY', 
    subheadline: 'Leading with integrity and visionary development for a sustainable future.',
    welcomeText: 'Welcome' 
  });
  const [dailyPosts, setDailyPosts] = useState<DailyPost[]>([]);
  const [config, setConfig] = useState<SiteConfig>({
    announcementHeader: 'LATEST FROM GRAM SABHA',
    statsHeader: 'VILLAGE AT A GLANCE',
    galleryHeader: 'VISUAL ARCHIVES',
    villageMomentsHeader: 'VILLAGE MOMENTS',
    forumHeader: 'CITIZEN CHAUPAL',
    historyHeader: 'LEGACY HALL',
    dailyFeedHeader: 'DAILY GRAM PULSE',
    footerText: 'The official digital gateway for our village administration. Committed to progress, transparency, and unity.'
  });
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [panchayatName, setPanchayatName] = useState(DEFAULT_PANCHAYAT_NAME);

  useEffect(() => {
    // Load data synchronously first, then load from Firebase in background
    const saved = localStorage.getItem('panchayat_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.userRequests) setUserRequests(parsed.userRequests);
        if (parsed.approvedUsers) setApprovedUsers(parsed.approvedUsers);
        if (parsed.posts) setPosts(parsed.posts);
        if (parsed.sarpanchs) setSarpanchs(parsed.sarpanchs);
        if (parsed.gallery) setGallery(parsed.gallery);
        if (parsed.stats) setStats(parsed.stats);
        if (parsed.forum) setForum(parsed.forum);
        if (parsed.hero) setHero(parsed.hero);
        if (parsed.dailyPosts) setDailyPosts(parsed.dailyPosts);
        if (parsed.config) setConfig(parsed.config);
        
        // Load ward members from separate localStorage key
        const savedWardMembers = localStorage.getItem('ward_members');
        if (savedWardMembers) {
          try {
            const members = JSON.parse(savedWardMembers);
            if (members && members.length > 0) {
              setWardMembers(members);
            }
          } catch (e) {
            console.error('Error loading ward members:', e);
          }
        }

        // Load videos from separate localStorage key
        const savedVideos = localStorage.getItem('videos');
        if (savedVideos) {
          try {
            const videosData = JSON.parse(savedVideos);
            if (videosData && videosData.length > 0) {
              setVideos(videosData);
            }
          } catch (e) {
            console.error('Error loading videos:', e);
          }
        }
      } catch (e) {
        console.error("Master State Error", e);
      }
    } else {
      // Only set defaults if no saved state exists
      setPosts(MOCK_POSTS);
      setSarpanchs(MOCK_SARPANCHS.map(s => ({
        ...s, 
        achievements: [
          'Awarded Block-Level Cleanest Village (2022)', 
          'Established 100% LED Street Lighting System', 
          'Pioneered Village Self-Employment Schemes', 
          'Developed Advanced Rainwater Harvesting Units'
        ],
        wardMembers: []
      })));
      setStats({ population: '4,250+', households: '820+', literacy: '88%', area: '12.4 sqkm' });
      setGallery([{ id: '1', url: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&q=80&w=800', type: 'image', caption: 'Harvest Ceremony 2024' }]);
      setDailyPosts([{ id: '1', content: 'Today we distributed scholarship certificates to local students! Education is power.', likes: 12, timestamp: '1h ago', imageUrl: 'https://images.unsplash.com/photo-1589317621102-f146d1f1e347?auto=format&fit=crop&q=80&w=800' }]);
    }
    const storedName = localStorage.getItem(PANCHAYAT_NAME_KEY);
    if (storedName) setPanchayatName(storedName);

    // Load Firebase data in background after initial render
    const loadFirebaseData = async () => {
      try {
        const [
          firebasePosts,
          firebaseSarpanchs,
          firebaseGallery,
          firebaseVideos,
          firebaseStats,
          firebaseForum,
          firebaseUserRequests,
          firebaseApprovedUsers,
          firebaseWardMembers,
          firebaseHero,
          firebaseDailyPosts,
          firebaseConfig
        ] = await Promise.allSettled([
          getPosts(),
          getSarpanchs(),
          getGallery(),
          getVideos(),
          getVillageStats(),
          getForumMessages(),
          getUserRequests(),
          getApprovedUsers(),
          getWardMembers(),
          getHeroContent(),
          getDailyPosts(),
          getSiteConfig()
        ]);

        // Set state from Firebase data, checking if each promise was fulfilled
        if (firebasePosts.status === 'fulfilled' && firebasePosts.value.length > 0) setPosts(firebasePosts.value);
        if (firebaseSarpanchs.status === 'fulfilled' && firebaseSarpanchs.value.length > 0) setSarpanchs(firebaseSarpanchs.value);
        if (firebaseGallery.status === 'fulfilled' && firebaseGallery.value.length > 0) setGallery(firebaseGallery.value);
        if (firebaseVideos.status === 'fulfilled' && firebaseVideos.value.length > 0) setVideos(firebaseVideos.value);
        if (firebaseStats.status === 'fulfilled' && firebaseStats.value) setStats(firebaseStats.value);
        if (firebaseForum.status === 'fulfilled' && firebaseForum.value.length > 0) setForum(firebaseForum.value);
        if (firebaseUserRequests.status === 'fulfilled' && firebaseUserRequests.value.length > 0) setUserRequests(firebaseUserRequests.value);
        if (firebaseApprovedUsers.status === 'fulfilled' && firebaseApprovedUsers.value.length > 0) setApprovedUsers(firebaseApprovedUsers.value);
        if (firebaseWardMembers.status === 'fulfilled' && firebaseWardMembers.value.length > 0) setWardMembers(firebaseWardMembers.value);
        if (firebaseHero.status === 'fulfilled' && firebaseHero.value) setHero(firebaseHero.value);
        if (firebaseDailyPosts.status === 'fulfilled' && firebaseDailyPosts.value.length > 0) setDailyPosts(firebaseDailyPosts.value);
        if (firebaseConfig.status === 'fulfilled' && firebaseConfig.value) setConfig(firebaseConfig.value);

        console.log('Data loaded from Firebase successfully');
      } catch (error) {
        console.error('Error loading data from Firebase:', error);
      }
    };

    // Load Firebase data after a short delay to ensure initial render completes
    setTimeout(loadFirebaseData, 100);
  }, []);

  const triggerNotification = (msg: string) => setNotification(msg);

  const handleAddDaily = async (content: string, imageUrl?: string) => {
    // Moderate content
    if (moderateContent(content)) {
      alert('Your post contains inappropriate content and cannot be published. Please keep posts respectful and appropriate for the community.');
      return;
    }

    let finalImageUrl = imageUrl;
    if (imageUrl && imageUrl.startsWith('data:image/')) {
      // It's base64, upload to storage
      try {
        const fileName = `daily-${Date.now()}.jpg`;
        finalImageUrl = await uploadImage(imageUrl, fileName);
      } catch (error) {
        console.error('Failed to upload image:', error);
        // Keep base64 as fallback
      }
    }
    const newFeed: DailyPost = {
      id: Date.now().toString(),
      content,
      imageUrl: finalImageUrl,
      timestamp: 'Just Now',
      likes: 0
    };

    // Update local state
    const updatedDailyPosts = [newFeed, ...dailyPosts];
    setDailyPosts(updatedDailyPosts);

    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.dailyPosts = updatedDailyPosts;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));

    // Save to Firebase
    try {
      await saveDailyPost(newFeed);
      console.log('Daily post saved to Firebase');
    } catch (error) {
      console.error('Failed to save daily post to Firebase:', error);
    }

    triggerNotification('Pulse Updated: ' + content.substring(0, 15) + '...');
  };

  const handleAddGalleryPhoto = async (url: string, caption: string) => {
    // Moderate caption
    if (moderateContent(caption)) {
      alert('Your caption contains inappropriate content and cannot be uploaded. Please keep captions respectful and appropriate for the community.');
      return;
    }

    let finalUrl = url;
    if (url.startsWith('data:image/')) {
      // It's base64, upload to storage
      try {
        const fileName = `gallery-${Date.now()}.jpg`;
        finalUrl = await uploadImage(url, fileName);
      } catch (error) {
        console.error('Failed to upload gallery image:', error);
        // Keep base64 as fallback
      }
    }

    const newItem: GalleryItem = {
      id: Date.now().toString(),
      url: finalUrl,
      caption,
      type: 'image'
    };

    // Update local state
    const updatedGallery = [newItem, ...gallery];
    setGallery(updatedGallery);

    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.gallery = updatedGallery;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));

    // Save to Firebase
    try {
      await saveGalleryItem(newItem);
      console.log('Gallery item saved to Firebase');
    } catch (error) {
      console.error('Failed to save gallery item to Firebase:', error);
    }

    triggerNotification('Archive updated with new visual!');
  };

  const handleAddVideo = async (url: string, title: string, description: string) => {
    // Moderate title and description
    if (moderateContent(title) || moderateContent(description)) {
      alert('Your content contains inappropriate material and cannot be uploaded. Please keep content respectful and appropriate for the community.');
      return;
    }

    const newVideo: VideoItem = {
      id: Date.now().toString(),
      url,
      title,
      description,
      uploadedAt: new Date().toISOString()
    };

    // Update local state
    const updatedVideos = [newVideo, ...videos];
    setVideos(updatedVideos);

    // Save to localStorage
    try {
      localStorage.setItem('videos', JSON.stringify(updatedVideos));
    } catch (error) {
      console.error('Failed to save videos to localStorage:', error);
    }

    // Save to Firebase
    try {
      await saveVideo(newVideo);
      console.log('Video saved to Firebase');
    } catch (error) {
      console.error('Failed to save video to Firebase:', error);
    }

    triggerNotification('Village Moments updated with new video!');
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return;

    try {
      // Update local state
      const updatedVideos = videos.filter(v => v.id !== videoId);
      setVideos(updatedVideos);

      // Save to localStorage
      localStorage.setItem('videos', JSON.stringify(updatedVideos));

      // Delete from storage
      await deleteVideo(videoId);

      triggerNotification('Video deleted successfully!');
    } catch (error) {
      console.error('Error deleting video:', error);
      triggerNotification('Error deleting video. Please try again.');
    }
  };

  // Data is now saved to Firebase instead of localStorage

  const handleRequestAccess = async (name: string, email: string, reason: string) => {
    // Moderate reason
    if (moderateContent(reason)) {
      alert('Your request contains inappropriate content and cannot be submitted. Please keep requests respectful and appropriate.');
      return;
    }

    const newRequest: UserRequest = {
      id: Date.now().toString(),
      name,
      email,
      reason,
      timestamp: 'Now',
      status: 'pending'
    };

    // Update local state
    const updatedUserRequests = [newRequest, ...userRequests];
    setUserRequests(updatedUserRequests);

    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.userRequests = updatedUserRequests;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));

    // Save to Firebase
    try {
      await saveUserRequest(newRequest);
      console.log('User request saved to Firebase');
    } catch (error) {
      console.error('Failed to save user request to Firebase:', error);
    }

    triggerNotification('New forum access request received!');
  };

  const handleSendMessage = async (user: string, message: string, category: string) => {
    // Moderate content
    if (moderateContent(message)) {
      alert('Your message contains inappropriate content and cannot be posted. Please keep discussions respectful and appropriate for the community.');
      return;
    }

    const newMessage: ForumMessage = {
      id: Date.now().toString(),
      user,
      message,
      category,
      likes: 0,
      timestamp: 'Now'
    };

    // Update local state
    const updatedForum = [newMessage, ...forum];
    setForum(updatedForum);

    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.forum = updatedForum;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));

    // Save to Firebase
    try {
      await saveForumMessage(newMessage);
      console.log('Forum message saved to Firebase');
    } catch (error) {
      console.error('Failed to save forum message to Firebase:', error);
    }
  };

  const handleLikeForum = async (id: string) => {
    const updatedForum = forum.map(m => m.id === id ? { ...m, likes: m.likes + 1 } : m);
    setForum(updatedForum);

    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.forum = updatedForum;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));

    // Update in Firebase
    try {
      const message = updatedForum.find(m => m.id === id);
      if (message) {
        await updateForumMessage(id, { likes: message.likes });
        console.log('Forum message likes updated in Firebase');
      }
    } catch (error) {
      console.error('Failed to update forum message likes in Firebase:', error);
    }
  };

  const handleLikeDaily = async (id: string) => {
    const updatedDailyPosts = dailyPosts.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p);
    setDailyPosts(updatedDailyPosts);

    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.dailyPosts = updatedDailyPosts;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));

    // Update in Firebase
    try {
      const post = updatedDailyPosts.find(p => p.id === id);
      if (post) {
        await updateDailyPost(id, { likes: post.likes });
        console.log('Daily post likes updated in Firebase');
      }
    } catch (error) {
      console.error('Failed to update daily post likes in Firebase:', error);
    }
  };
  const handleSetPosts = async (newPosts: Post[]) => {
    setPosts(newPosts);
    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.posts = newPosts;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));
    // Save all posts to Firebase (this is a simplified approach - in production you'd want to sync individual changes)
    try {
      // Clear existing and save all
      const existingPosts = await getPosts();
      for (const post of existingPosts) {
        await deletePost(post.id);
      }
      for (const post of newPosts) {
        await savePost(post);
      }
      console.log('Posts synced to Firebase');
    } catch (error) {
      console.error('Failed to sync posts to Firebase:', error);
    }
  };

  const handleSetSarpanchs = async (newSarpanchs: Sarpanch[]) => {
    setSarpanchs(newSarpanchs);
    // Save to localStorage
    const currentState = JSON.parse(localStorage.getItem('panchayat_state') || '{}');
    currentState.sarpanchs = newSarpanchs;
    localStorage.setItem('panchayat_state', JSON.stringify(currentState));
    try {
      const existingSarpanchs = await getSarpanchs();
      for (const sarpanch of existingSarpanchs) {
        await deleteSarpanch(sarpanch.id);
      }
      for (const sarpanch of newSarpanchs) {
        await saveSarpanch(sarpanch);
      }
      console.log('Sarpanchs synced to Firebase');
    } catch (error) {
      console.error('Failed to sync sarpanchs to Firebase:', error);
    }
  };

  const handleSetStats = async (newStats: VillageStats) => {
    setStats(newStats);
    try {
      await saveVillageStats(newStats);
      console.log('Stats saved to Firebase');
    } catch (error) {
      console.error('Failed to save stats to Firebase:', error);
    }
  };

  const handleSetConfig = async (newConfig: SiteConfig) => {
    setConfig(newConfig);
    try {
      await saveSiteConfig(newConfig);
      console.log('Config saved to Firebase');
    } catch (error) {
      console.error('Failed to save config to Firebase:', error);
    }
  };

  const handleSetHero = async (newHero: HeroContent) => {
    setHero(newHero);
    try {
      await saveHeroContent(newHero);
      console.log('Hero content saved to Firebase');
    } catch (error) {
      console.error('Failed to save hero content to Firebase:', error);
    }
  };

  const handleSetPanchayatName = (newName: string) => {
    setPanchayatName(newName);
    localStorage.setItem(PANCHAYAT_NAME_KEY, newName);
  };

  // Fixed: Provided missing 'id' for the fallback sarpanch object to comply with Sarpanch interface
  const currentSarpanch = sarpanchs.find(s => s.isCurrent) || sarpanchs[0] || { 
    id: '0', 
    name: 'NOT SET', 
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400&h=500', 
    description: 'No current sarpanch assigned', 
    term: 'Pending', 
    achievements: ['Position Available'], 
    wardMembers: [],
    isCurrent: false
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar isAdmin={isAdmin} panchayatName={panchayatName} />
        {notification && <NotificationBanner message={notification} onClose={() => setNotification(null)} />}
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<HomePage posts={posts} currentSarpanch={currentSarpanch} stats={stats} hero={hero} dailyPosts={dailyPosts} onLikeDaily={handleLikeDaily} config={config} onAddDaily={handleAddDaily} />} />
            <Route path="/announcements" element={<AnnouncementsPage posts={posts} config={config} />} />
            <Route path="/ward-council" element={<WardCouncilPage wardMembers={wardMembers} setWardMembers={setWardMembers} config={config} triggerNotification={triggerNotification} isAdmin={isAdmin} />} />
            <Route path="/history" element={<HistoryPage sarpanchs={sarpanchs} config={config} />} />
            <Route path="/gallery" element={<GalleryPage items={gallery} config={config} onAddPhoto={handleAddGalleryPhoto} />} />
            <Route path="/village-moments" element={<VillageMomentsPage videos={videos} onAddVideo={handleAddVideo} onDeleteVideo={handleDeleteVideo} isAdmin={isAdmin} config={config} isFirebaseConfigured={isFirebaseConfigured} />} />
            <Route path="/community" element={<CommunityForum messages={forum} onSendMessage={handleSendMessage} onLike={handleLikeForum} config={config} approvedUsers={approvedUsers} onRequestAccess={handleRequestAccess} userRequests={userRequests} />} />
            <Route path="/login" element={<LoginPage onLogin={() => setIsAdmin(true)} />} />
            <Route 
              path="/admin" 
              element={
                isAdmin ? (
                  <AdminDashboard 
                    posts={posts} setPosts={handleSetPosts}
                    sarpanchs={sarpanchs} setSarpanchs={handleSetSarpanchs}
                    gallery={gallery} setGallery={setGallery}
                    stats={stats} setStats={handleSetStats}
                    panchayatName={panchayatName} setPanchayatName={handleSetPanchayatName}
                    forum={forum} setForum={setForum}
                    hero={hero} setHero={handleSetHero}
                    dailyPosts={dailyPosts} setDailyPosts={setDailyPosts}
                    config={config} setConfig={handleSetConfig}
                    userRequests={userRequests} setUserRequests={setUserRequests}
                    approvedUsers={approvedUsers} setApprovedUsers={setApprovedUsers}
                    triggerNotification={triggerNotification}
                  />
                ) : (
                  <LoginPage onLogin={() => setIsAdmin(true)} />
                )
              } 
            />
          </Routes>
        </main>
        <Footer panchayatName={panchayatName} isAdmin={isAdmin} onLogout={() => setIsAdmin(false)} footerText={config.footerText} />
      </div>
    </HashRouter>
  );
}
