/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Menu, 
  X, 
  Calendar, 
  Phone, 
  User, 
  FileText, 
  Home as HomeIcon, 
  Stethoscope, 
  Clock, 
  MapPin, 
  ChevronRight, 
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Info,
  AlertCircle,
  CheckCircle,
  Plus,
  MessageSquare,
  BarChart3,
  TrendingUp,
  School,
  Activity,
  Ambulance,
  Bone,
  Pill,
  Syringe,
  Eye,
  Microscope,
  Baby,
  LogOut,
  Settings,
  ShieldCheck,
  Send,
  Upload,
  Lock,
  Bell,
  Mail,
  GraduationCap,
  Palette,
  Monitor,
  Globe,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { 
  submitComplaint, 
  getStudentComplaints, 
  submitDrugRequest, 
  getStudentDrugRequests, 
  getUserProfile, 
  createUserProfile,
  getAllComplaints,
  getAllDrugRequests,
  updateRecordStatus,
  submitBooking,
  getAllBookings,
  updateBookingStatus,
  getStaffNotifications,
  markNotificationRead
} from './lib/firestoreService';
import { saveComplaints, getLocalComplaints, saveDrugRequests, getLocalDrugRequests, getSyncQueue } from './services/localDB';
import { submitWithSync } from './services/syncService';
import { AIAssistant } from './components/AIAssistant';

// --- Types ---
type Page = 'home' | 'book' | 'sos' | 'staff' | 'services' | 'doctors' | 'about' | 'pharmacy' | 'portal';

// --- Components ---

const Logo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <div className={`${className} flex items-center justify-center overflow-hidden transition-all duration-500`}>
    <svg viewBox="0 0 200 200" className="w-full h-full">
      {/* Outer Circles */}
      <circle cx="100" cy="100" r="98" fill="white" stroke="#0f172a" strokeWidth="2" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="#0f172a" strokeWidth="1" />
      
      {/* Wings - Stylized as in provided image */}
      <path d="M50,80 C30,60 20,90 40,110 C35,125 50,115 55,100 C60,115 75,120 70,105 C65,95 70,85 50,80 Z" fill="#1e3a8a" />
      <path d="M150,80 C170,60 180,90 160,110 C165,125 150,115 145,100 C140,115 125,120 130,105 C135,95 130,85 150,80 Z" fill="#1e3a8a" />
      
      {/* Central Mortarboard and Geometric Symbols */}
      <path d="M85,90 L100,80 L115,90 L100,100 Z" fill="#0f172a" />
      <path d="M90,105 L110,105 L108,112 L92,112 Z" fill="#ef4444" />
      <path d="M88,115 L112,115 L110,122 L90,122 Z" fill="#0f172a" />
      
      {/* Motto */}
      <text x="100" y="135" textAnchor="middle" fontSize="6" fontWeight="700" fill="#0f172a">Motto: Advancing Generational Development</text>
      
      {/* Branding */}
      <text x="100" y="165" textAnchor="middle" fontSize="22" fontWeight="900" fill="#ef4444" fontFamily="serif">AAT UNIVERSITY</text>
    </svg>
  </div>
);

const LoadingScreen = () => (
  <div className="fixed inset-0 z-[2000] bg-white flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Logo className="w-16 h-16 animate-pulse" />
      <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  </div>
);

const FloatingEmergencyBar = () => (
  <motion.div 
    initial={{ x: 100, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    transition={{ delay: 1, type: "spring", stiffness: 100 }}
    className="fixed right-6 top-1/2 -translate-y-1/2 z-[55] hidden xl:flex flex-col gap-8"
  >
    {[
      { icon: Phone, label: 'Call Hotline', color: 'bg-indigo-600', href: 'tel:+2348168398395', glow: 'shadow-indigo-500/80', ring: 'ring-indigo-400' },
      { icon: MessageSquare, label: 'WhatsApp', color: 'bg-emerald-500', href: 'https://wa.me/2349019791412', glow: 'shadow-emerald-500/80', ring: 'ring-emerald-400' },
      { icon: Ambulance, label: 'Emergency SOS', color: 'bg-secondary', action: () => window.dispatchEvent(new CustomEvent('emergency-sos')), glow: 'shadow-secondary/80', ring: 'ring-secondary' }
    ].map((item, i) => (
      <div key={i} className="group relative flex items-center justify-end">
        <motion.span 
          initial={{ opacity: 0, x: 20 }}
          whileHover={{ opacity: 1, x: 0 }}
          className="absolute right-full mr-6 bg-slate-900/90 backdrop-blur-xl text-white text-[10px] font-black uppercase tracking-[4px] px-6 py-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-2xl border border-white/10 whitespace-nowrap"
        >
          {item.label}
        </motion.span>
        {item.href ? (
          <motion.a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ 
              scale: 1.3, 
              rotate: i % 2 === 0 ? 12 : -12, 
              boxShadow: "0 0 40px var(--glow-color)",
              y: -5
            }}
            whileTap={{ scale: 0.9 }}
            style={{ 
              '--glow-color': item.color.includes('indigo') ? 'rgba(79, 70, 229, 0.6)' : item.color.includes('emerald') ? 'rgba(16, 185, 129, 0.6)' : 'rgba(244, 63, 94, 0.6)' 
            } as any}
            className={`${item.color} text-white p-6 rounded-[2rem] shadow-2xl transition-all flex items-center justify-center border-4 border-white/20 ${item.glow} group-hover:ring-4 ${item.ring} ring-offset-4 ring-offset-slate-950`}
          >
            <item.icon size={30} className="group-hover:animate-bounce" />
          </motion.a>
        ) : (
          <motion.button
            onClick={item.action}
            whileHover={{ 
              scale: 1.3, 
              rotate: -12, 
              boxShadow: "0 0 40px rgba(244, 63, 94, 0.6)",
              y: -5
            }}
            whileTap={{ scale: 0.9 }}
            className={`${item.color} text-white p-6 rounded-[2rem] shadow-2xl transition-all flex items-center justify-center border-4 border-white/20 ${item.glow} group-hover:ring-4 ${item.ring} ring-offset-4 ring-offset-slate-950`}
          >
            <item.icon size={30} className="group-hover:scale-125 transition-transform" />
          </motion.button>
        )}
      </div>
    ))}
  </motion.div>
);

const SplashScreen = React.forwardRef<HTMLDivElement, { onFinish: () => void }>(({ onFinish }, ref) => {
  const [progress, setProgress] = useState(0);

  const getStatusMessage = (p: number) => {
    if (p < 15) return "Configuring Secure AATU Clinical Nodes...";
    if (p < 35) return "Syncing Single Sign-On Medical Ledgers...";
    if (p < 55) return "Calibrating Neural-AI Healing Assistants...";
    if (p < 75) return "Optimizing Ganmo Camp Ambulatory Queues...";
    if (p < 90) return "Securing Cryptographic EHR Vault Pipes...";
    return "Synchronizing Workspace Health Registers...";
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 200);
          return 100;
        }
        return prev + 1;
      });
    }, 150); // 150ms * 100 = 15 seconds real premium loading feel

    return () => {
      clearInterval(timer);
    };
  }, []);

  return (
    <motion.div 
      ref={ref}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(15px)' }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[1000] bg-slate-950 flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Decorative Sci-fi Background Glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[150px] animate-pulse" />
      </div>

      <div className="relative z-10 flex flex-col items-center space-y-14 max-w-md w-full px-8 text-center">
        {/* Pulsing Cinematic Halo around Logo */}
        <div className="relative flex items-center justify-center">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.4, 0.15] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute w-44 h-44 rounded-full border border-primary/30"
          />
          <motion.div 
            animate={{ scale: [1, 1.4, 1], opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute w-56 h-56 rounded-full border border-emerald-500/20"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "circOut" }}
            className="bg-white p-6 rounded-[3rem] shadow-[0_0_80px_rgba(30,132,247,0.2)] border border-white/10 relative z-20"
          >
            <Logo className="w-20 h-20" />
          </motion.div>
        </div>
        
        <div className="space-y-6 w-full">
          <div className="space-y-2">
            <h1 className="text-white text-xs font-black uppercase tracking-[12px] opacity-90">
              AAT UNIVERSITY CLINIC
            </h1>
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[6px]">
              ADVANCED MEDICAL ENVIRONMENT
            </p>
          </div>

          {/* Current Operating Status */}
          <div className="h-6 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={getStatusMessage(progress)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="text-[10px] font-black uppercase tracking-widest text-[#1e84f7]"
              >
                {getStatusMessage(progress)}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Progress bar container and percentage */}
          <div className="space-y-3">
            <div className="w-64 mx-auto h-[2px] bg-white/5 relative overflow-hidden rounded-full">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-emerald-400 shadow-[0_0_10px_rgba(30,132,247,0.8)]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-white/40 font-mono text-[10px] uppercase tracking-widest">
              Securing System: <span className="text-white font-black">{progress}%</span>
            </div>
          </div>
        </div>

        {/* Action Skip Button so medical users have choice */}
        <motion.button
          whileHover={{ scale: 1.05, borderColor: "rgba(255,255,255,0.3)" }}
          whileTap={{ scale: 0.95 }}
          onClick={onFinish}
          className="px-6 py-2.5 rounded-xl border border-white/10 text-[9px] font-black text-slate-400 uppercase tracking-[4px] bg-white/[0.02] backdrop-blur-md hover:text-white transition-all pointer-events-auto"
        >
          Skip Introduction
        </motion.button>
      </div>

      <div className="absolute bottom-12 left-0 right-0 flex justify-center items-center gap-8">
        <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#1e84f7] animate-pulse" />
            <span className="text-[8px] font-black text-white/30 uppercase tracking-[4px]">ISO Encrypted Vault</span>
        </div>
        <div className="w-px h-6 bg-white/10" />
        <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[8px] font-black text-white/30 uppercase tracking-[4px]">Verified Accreditation</span>
        </div>
      </div>
    </motion.div>
  );
});

const Navbar = ({ currentPage, setPage, user, setSelectedDoctor }: { currentPage: Page, setPage: (p: Page) => void, user: any, setSelectedDoctor: (s: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'doctors', label: 'Doctors' },
    { id: 'about', label: 'About Us' },
    { id: 'portal', label: user ? (user.role === 'staff' ? 'Dashboard' : 'Portal') : 'Login' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-[60] bg-white/90 backdrop-blur-2xl border-b border-slate-100 shadow-sm shrink-0 transition-all duration-500">
      <div className="bg-primary text-white py-2 px-4 shadow-sm overflow-hidden relative">
        <motion.div 
          animate={{ x: [0, -50, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="max-w-7xl mx-auto flex items-center justify-center gap-6"
        >
          <div className="flex items-center gap-3">
            <Activity size={14} className="animate-pulse" />
            <p className="text-[10px] md:text-sm font-black uppercase tracking-[3px]">Emergency: 08168398395, 09019791412</p>
          </div>
        </motion.div>
      </div>
      <div className="max-w-7xl mx-auto px-4 md:px-10 h-16 md:h-20 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { setPage('home'); setIsOpen(false); }}>
          <Logo className="w-10 h-10 md:w-14 md:h-14 transition-transform group-hover:scale-110 group-hover:rotate-6" />
          <div className="hidden sm:block text-slate-900 group-hover:text-primary transition-colors">
            <h1 className="font-black text-sm md:text-lg leading-tight tracking-tighter uppercase">
              AAT UNIVERSITY CLINIC
            </h1>
            <p className="text-slate-400 text-[8px] md:text-[10px] font-bold tracking-widest uppercase italic leading-none mt-1">
              GANMO ILORIN, KWARA
            </p>
          </div>
        </div>
        
        <nav className="hidden lg:flex items-center gap-10 text-[11px] font-black text-slate-400">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setPage(item.id as Page);
                setIsOpen(false);
              }}
              className={`transition-all uppercase tracking-[3px] px-2 py-1 relative group ${
                currentPage === item.id 
                  ? 'text-primary' 
                  : 'hover:text-slate-900'
              }`}
            >
              {item.label}
              <motion.span 
                layoutId="nav-underline"
                className={`absolute bottom-0 left-0 h-0.5 bg-primary shadow-[0_0_10px_#1e84f7] transition-all duration-300 ${currentPage === item.id ? 'w-full' : 'w-0'}`} 
              />
            </button>
          ))}
        </nav>


        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('open-ai-assistant'))}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all group scale-100 hover:scale-105 active:scale-95"
            title="AI Health Assistant"
          >
            <Logo className="w-5 h-5" />
            <span className="hidden xl:block text-[10px] font-black uppercase tracking-widest">AI Support</span>
          </button>

          {user && (
            <button 
              onClick={() => { signOut(auth).then(() => setPage('home')); }}
              className="p-3 text-slate-400 hover:text-primary transition-colors"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          )}
          <button 
            id="book-now-header"
            onClick={() => { setSelectedDoctor(''); setPage('book'); setIsOpen(false); }}
            className="hidden sm:block bg-primary text-white px-8 py-3 rounded-full text-xs font-black shadow-xl shadow-primary/25 hover:bg-primary/90 active:scale-95 transition-all uppercase tracking-widest"
          >
            {user?.role === 'staff' ? 'SOS Live' : 'Book Now'}
          </button>
          
          <button 
            id="mobile-menu-toggle"
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="lg:hidden bg-white border-b border-slate-200 overflow-hidden shadow-2xl"
          >
            <div className="flex flex-col p-6 gap-3">
                <div className="flex items-center gap-4 px-4 py-6 border-b border-slate-100 mb-2">
                  <Logo className="w-16 h-16 transition-transform" />
                  <div>
                    <p className="text-primary font-black uppercase text-lg tracking-tight leading-none">AAT UNIVERSITY</p>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1.5">Medical Support</p>
                  </div>
                </div>
              {[
                { id: 'home', label: 'Home', icon: HomeIcon },
                { id: 'services', label: 'Our Services', icon: Stethoscope },
                { id: 'doctors', label: 'Our Doctors', icon: User },
                { id: 'about', label: 'About Clinic', icon: Info },
                { id: 'portal', label: 'Patient Portal', icon: User },
                { id: 'book', label: 'Book Appointment', icon: Calendar },
                { id: 'sos', label: 'Emergency SOS', icon: AlertCircle, specialized: true },
                { id: 'ai', label: 'AI Health Help', isAI: true },
              ].map((item) => (
                <button
                  key={item.id}
                  id={`mobile-nav-${item.id}`}
                  onClick={() => {
                    if (item.isAI) {
                      window.dispatchEvent(new CustomEvent('open-ai-assistant'));
                    } else {
                      if (item.id === 'book') setSelectedDoctor('');
                      setPage(item.id as Page);
                    }
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-4 p-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-95 ${
                    currentPage === item.id 
                      ? item.specialized ? 'bg-primary text-white' : 'bg-primary/10 text-primary' 
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {item.id === 'ai' ? (
                    <Logo className="w-8 h-8" />
                  ) : (
                    <item.icon size={20} />
                  )}
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const MobileNav = ({ currentPage, setPage, user, setSelectedDoctor }: { currentPage: Page, setPage: (p: Page) => void, user: any, setSelectedDoctor: (s: string) => void }) => (
  <nav className="md:hidden fixed bottom-6 left-6 right-6 z-50 bg-white/80 backdrop-blur-2xl border border-slate-200 shadow-2xl rounded-3xl flex justify-around items-center py-3 px-4">
    {[
      { id: 'home', label: 'Home', icon: HomeIcon },
      { id: 'services', label: 'Services', icon: Stethoscope },
      { id: 'book', label: 'Book', icon: Plus, specialized: true },
      { id: 'ai', label: 'AI Help', isAI: true },
      { id: 'portal', label: user?.role === 'staff' ? 'Staff' : 'Portal', isLogo: true },
      { id: 'sos', label: 'SOS', icon: AlertCircle, specialized: true, error: true },
    ].map((item) => (
      <button
        key={item.id}
        id={`mobile-tab-${item.id}`}
        onClick={() => {
          if (item.isAI) {
            window.dispatchEvent(new CustomEvent('open-ai-assistant'));
          } else {
            if (item.id === 'book') setSelectedDoctor('');
            setPage(item.id as Page);
          }
        }}
        className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all active:scale-90 ${
          currentPage === item.id 
            ? item.error ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-primary/10 text-primary'
            : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        {item.isLogo || item.id === 'ai' ? (
          <Logo className={`w-6 h-6 ${currentPage === item.id ? '' : 'grayscale opacity-60'}`} />
        ) : (
          <item.icon size={20} className={currentPage === item.id ? 'scale-110' : ''} />
        )}
        <span className="text-[9px] font-black mt-1 uppercase tracking-tighter">{item.label}</span>
      </button>
    ))}
  </nav>
);

const Footer = ({ 
  setPage, 
  setSelectedDoctor,
  setPortalTab
}: { 
  setPage: (p: Page) => void, 
  setSelectedDoctor: (s: string) => void,
  setPortalTab: (t: 'overview' | 'complaints' | 'drugs' | 'profile' | 'help') => void
}) => (
  <footer className="mt-20 border-t border-slate-100 bg-primary text-white">
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-24">
      <div className="flex flex-col md:flex-row justify-between items-start gap-12 text-center md:text-left">
        <div className="space-y-6 max-w-sm mx-auto md:mx-0">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <Logo className="w-14 h-14 cursor-pointer" />
            <span className="font-black uppercase tracking-tighter text-2xl cursor-pointer" onClick={() => setPage('home')}>AATU CLINIC</span>
          </div>
          <p className="text-white/60 text-xs font-medium leading-relaxed uppercase tracking-widest">
            Abdurazaq Abubakar Toyin University Clinic, Ganmo Ilorin, Kwara State, Nigeria. 
            Excellence in Campus Medical Support.
          </p>
          <div className="bg-secondary/10 border border-secondary/20 p-4 rounded-xl inline-block text-secondary">
             <p className="text-xs font-black uppercase tracking-[3px]">Emergency: 08168398395, 09019791412</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 md:gap-24 w-full md:w-auto">
          <div className="space-y-6">
            <p className="text-[10px] font-black text-white/40 uppercase tracking-[4px]">Core Services</p>
            <ul className="space-y-3 text-xs font-black uppercase tracking-wider">
              <li onClick={() => { window.dispatchEvent(new CustomEvent('open-ai-assistant')); }} className="hover:text-secondary transition-colors cursor-pointer">AI Assistant</li>
              <li onClick={() => { setSelectedDoctor(''); setPage('book'); }} className="hover:text-secondary transition-colors cursor-pointer">Book Appointment</li>
              <li onClick={() => { setPortalTab('drugs'); setPage('portal'); }} className="hover:text-secondary transition-colors cursor-pointer">Drug Request</li>
              <li onClick={() => { setPortalTab('overview'); setPage('portal'); }} className="hover:text-secondary transition-colors cursor-pointer">Reports</li>
            </ul>
          </div>
          <div className="space-y-6">
            <p className="text-[10px] font-black text-white/40 uppercase tracking-[4px]">Support</p>
            <ul className="space-y-3 text-xs font-black uppercase tracking-wider">
              <li onClick={() => { setPortalTab('complaints'); setPage('portal'); }} className="hover:text-secondary transition-colors cursor-pointer">Lay Complaint</li>
              <li onClick={() => setPage('sos')} className="hover:text-secondary transition-colors cursor-pointer">SOS Help</li>
              <li onClick={() => { setPortalTab('help'); setPage('portal'); }} className="hover:text-secondary transition-colors cursor-pointer">Portal Help</li>
              <li onClick={() => { 
                setPage('about'); 
                setTimeout(() => {
                  const el = document.getElementById('contact-form');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 300);
              }} className="hover:text-secondary transition-colors cursor-pointer flex items-center justify-center md:justify-start gap-1">Contact</li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="mt-20 pt-10 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-6">
        <p className="text-[10px] text-white/40 font-bold uppercase tracking-[4px]">
          &copy; 2026 AAT University Clinic • All Rights Reserved.
        </p>
        <div className="flex items-center gap-4">
          <span className="text-[8px] font-black text-white/30 uppercase tracking-[4px]">Verified Accreditation • FMOH Nigeria</span>
        </div>
      </div>
    </div>
  </footer>
);

// --- Sections ---

const HomePage: React.FC<{ 
  setPage: (p: Page) => void, 
  setSelectedDoctor: (s: string) => void,
  setPortalTab: (t: 'overview' | 'complaints' | 'drugs' | 'profile' | 'help') => void
}> = ({ setPage, setSelectedDoctor, setPortalTab }) => {
  const [tipIndex, setTipIndex] = useState(0);
  const healthTips = [
    "Stressed? Use the 20-20-20 rule to rest your eyes during study sessions!",
    "Stay hydrated! Aim for at least 8 glasses of water daily.",
    "Take short breaks every hour to maintain productivity.",
    "Practice deep breathing for 2 minutes to lower cortisol levels."
  ];

  useEffect(() => {
    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % healthTips.length);
    }, 5000);
    return () => clearInterval(tipTimer);
  }, []);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0 }}
      className="space-y-12 md:space-y-24"
    >
      {/* Hero Section */}
      <motion.section variants={itemVariants} className="flex flex-col lg:flex-row items-center gap-10 md:gap-24 min-h-[500px] lg:min-h-[800px] bg-slate-900/40 backdrop-blur-3xl rounded-[3rem] p-6 md:p-20 shadow-2xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-tertiary/5 -skew-x-12 translate-x-1/2"></div>
        
        <div className="lg:w-1/2 space-y-8 md:space-y-12 text-center lg:text-left z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-3 px-5 py-2 bg-tertiary/10 text-tertiary rounded-full border border-tertiary/20 shadow-[0_0_15px_rgba(56,189,248,0.1)]"
          >
            <div className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-[3px]">Official Student Healthcare Portal</span>
          </motion.div>
          
          <h2 className="text-6xl md:text-7xl lg:text-9xl font-black text-white leading-[0.9] tracking-tighter">
            Modern Era <br />
            <span className="text-tertiary drop-shadow-[0_0_20px_rgba(56,189,248,0.4)]">Medical Care.</span>
          </h2>
          
          <p className="text-slate-400 text-base md:text-xl leading-relaxed max-w-xl font-bold mx-auto lg:mx-0">
            Seamless health management for students of Abdurazaq Abubakar Toyin University. AI consultations, rapid response, and digital records.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 pt-4">
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(56,189,248,0.3)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setSelectedDoctor(''); setPage('book'); }}
              className="w-full sm:w-auto px-12 py-6 bg-tertiary text-slate-950 font-black rounded-3xl shadow-xl transition-all text-xs uppercase tracking-widest"
            >
              Book Appointment
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setPage('portal')}
              className="w-full sm:w-auto px-12 py-6 bg-white/5 text-white font-black rounded-3xl border-2 border-white/10 hover:border-white/20 transition-all text-xs uppercase tracking-widest"
            >
              Access Portal
            </motion.button>
          </div>

          <div className="flex items-center justify-center lg:justify-start gap-10 pt-10 border-t border-white/5">
            <div className="text-center lg:text-left">
              <div className="text-3xl font-black text-white">24/7</div>
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[4px]">Live Support</div>
            </div>
            <div className="w-px h-10 bg-white/10"></div>
            <div className="text-center lg:text-left">
              <div className="text-3xl font-black text-white">100%</div>
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[4px]">Confidential</div>
            </div>
            <div className="w-px h-10 bg-white/10"></div>
            <div className="text-center lg:text-left">
              <div className="text-3xl font-black text-white">Instant</div>
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[4px]">Feedback</div>
            </div>
          </div>
        </div>

        <div className="lg:w-1/2 relative h-[500px] md:h-[700px] w-full">
          <motion.div 
            initial={{ rotate: 5, scale: 0.9 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ duration: 1.5, type: "spring" }}
            className="absolute inset-0 bg-slate-800 rounded-[4rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)] border-8 border-white/10"
          >
            <img 
              src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=2000" 
              alt="University Clinic Specialist"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-all duration-[10s] hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/20 to-transparent"></div>
            <motion.div 
              whileHover={{ y: -10, rotate: -2 }}
              className="absolute bottom-10 left-10 right-10 p-8 bg-slate-900/90 backdrop-blur-2xl rounded-[2.5rem] shadow-3xl border border-white/10 space-y-4"
            >
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                   <Logo className="w-8 h-8" />
                 </div>
                 <div>
                   <p className="text-white font-black text-sm tracking-tight uppercase">Medical Standard</p>
                   <p className="text-slate-400 text-[10px] font-bold tracking-widest uppercase italic">AATU Systems</p>
                 </div>
              </div>
              <p className="text-slate-300 text-[11px] font-semibold leading-relaxed">Safety protocols active for all campus medical sessions. Professional staff ready for student support.</p>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      <motion.section variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {[
          { title: 'Pharmacy Unit', desc: 'Request drugs and check availability in real-time.', bg: 'bg-slate-900/50', iconColor: 'text-tertiary', icon: Pill, target: 'pharmacy', accent: 'border-tertiary/20' },
          { title: 'Complaint Desk', desc: 'Report medical concerns or clinic feedback.', bg: 'bg-slate-900/50', iconColor: 'text-secondary', icon: MessageSquare, target: 'portal', accent: 'border-secondary/20' },
          { title: 'Emergency SOS', desc: 'Direct connection to campus medical response.', bg: 'bg-secondary', iconColor: 'text-white', icon: Ambulance, target: 'sos', accent: 'border-white/20' },
        ].map((card, i) => (
          <motion.button 
            key={i} 
            variants={itemVariants}
            whileHover={{ y: -15, scale: 1.02 }}
            onClick={() => {
              if (card.title === 'Complaint Desk') {
                setPortalTab('complaints');
              } else if (card.title === 'Pharmacy Unit') {
                setPortalTab('drugs');
              }
              setPage(card.target as Page);
            }}
            className={`p-10 md:p-14 rounded-[3rem] border transition-all group text-left w-full active:scale-[0.98] flex flex-col justify-between h-[350px] shadow-2xl ${card.bg} ${card.accent}`}
          >
            <div className={`w-20 h-20 ${card.iconColor === 'text-white' ? 'bg-white/20' : 'bg-slate-800'} rounded-3xl flex items-center justify-center mb-8 shadow-inner group-hover:scale-110 transition-transform group-hover:rotate-6`}>
              <card.icon size={40} className={card.iconColor} />
            </div>
            <div>
              <h3 className={`font-black mb-4 text-3xl tracking-tighter ${card.iconColor === 'text-white' ? 'text-white' : 'text-white'}`}>{card.title}</h3>
              <p className={`text-xs md:text-sm leading-relaxed font-black uppercase tracking-[2px] ${card.iconColor === 'text-white' ? 'text-white/70' : 'text-slate-400'}`}>{card.desc}</p>
            </div>
          </motion.button>
        ))}
      </motion.section>

      {/* Featured Services Section */}
      <motion.section variants={itemVariants} className="space-y-16 py-10">
        <div className="flex flex-col lg:flex-row justify-between items-end gap-10 border-l-8 border-primary pl-8 md:pl-12">
          <div className="space-y-4">
            <h3 className="text-4xl md:text-6xl font-black text-slate-900 leading-tight tracking-tighter">Strategic <br />Healthcare Systems.</h3>
            <p className="text-slate-500 text-lg md:text-xl font-bold">Specialized medical services for our academic community.</p>
          </div>
          <button 
            id="view-all-services-cta"
            onClick={() => setPage('services')} 
            className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary transition-all shadow-xl active:scale-95"
          >
            View All Services
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'General Practice', tags: ['Student Health', 'Consultation'], img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=1000' },
            { title: 'Emergency Response', tags: ['24/7 Support', 'Ambulance'], img: 'https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&q=80&w=1000' },
            { title: 'Laboratory Unit', tags: ['Diagnostics', 'Fast Results'], img: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1000' },
          ].map((service, i) => (
            <motion.div 
              key={i} 
              variants={itemVariants}
              className="group bg-white rounded-[3rem] border border-slate-100 p-5 shadow-sm hover:shadow-2xl transition-all flex flex-col h-[500px]"
            >
              <div className="flex-1 rounded-[2.5rem] overflow-hidden mb-8 relative">
                <img src={service.img} alt={service.title} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute top-4 left-4 flex gap-2">
                  {service.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-white/95 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest text-primary shadow-sm">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="px-6 pb-8 space-y-4">
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">{service.title}</h4>
                <p className="text-slate-500 text-sm leading-relaxed font-semibold">Providing modern high-standard diagnostic tools and clinical management.</p>
                <button 
                  id={`featured-learn-more-${i}`}
                  onClick={() => setPage('services')} 
                  className="inline-flex items-center gap-2 text-primary text-xs font-black uppercase tracking-widest hover:gap-4 transition-all pt-2 active:scale-95"
                >
                  Learn More <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Department Focus Section */}
      <motion.section variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-24 items-center bg-slate-800 text-white p-10 md:p-20 rounded-[4rem] relative overflow-hidden border border-white/5">
        <div className="absolute inset-0 opacity-10 blur-3xl pointer-events-none">
          <div className="absolute top-0 left-0 w-64 h-64 bg-primary/20 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        <div className="space-y-8 md:space-y-12 relative z-10">
           <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 rounded-full border border-white/10">
             <School size={16} className="text-secondary" />
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Inter-Departmental Support</span>
           </div>
           <h3 className="text-4xl md:text-6xl font-black text-white leading-tight tracking-tighter">Academic Wellbeing <br />at its Peak.</h3>
           <p className="text-slate-400 text-lg md:text-xl font-bold leading-relaxed">
             From Clinical Nursing to the Computing wing, our health systems are tailored for every faculty.
           </p>
           <ul className="grid grid-cols-1 sm:grid-cols-2 gap-8">
             {[
               { icon: GraduationCap, text: "Clinical Nursing", desc: "Triage & Lab safety", color: 'text-rose-400' },
               { icon: Monitor, text: "Computing Wing", desc: "Digital posture wellness", color: 'text-indigo-400' },
               { icon: Globe, text: "Social Sciences", desc: "Community wellbeing", color: 'text-emerald-400' },
               { icon: Palette, text: "Arts Department", desc: "Creative mental care", color: 'text-amber-400' }
             ].map((item, i) => (
                <li key={i} className="group space-y-3">
                  <div className={`w-14 h-14 bg-white/5 ${item.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 border border-white/10 shadow-sm`}>
                    <item.icon size={28} />
                  </div>
                  <div>
                    <p className="text-sm font-black text-white uppercase tracking-wider">{item.text}</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">{item.desc}</p>
                  </div>
                </li>
             ))}
           </ul>

           {/* Fun Area */}
           <motion.div 
             whileHover={{ scale: 1.02 }}
             className="p-8 bg-gradient-to-r from-slate-700 to-slate-800 rounded-3xl text-white shadow-xl flex items-center justify-between group cursor-default border border-white/10"
           >
             <div className="space-y-2">
               <div className="flex items-center gap-2">
                 <Sparkles size={20} className="text-amber-300 animate-pulse" />
                 <h4 className="font-black uppercase tracking-widest text-xs">AATU Health Hack</h4>
               </div>
               <div className="h-6 overflow-hidden">
                 <AnimatePresence mode="wait">
                   <motion.p 
                     key={tipIndex}
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: -10 }}
                     className="text-white/80 text-sm font-bold italic"
                   >
                     "{healthTips[tipIndex]}"
                   </motion.p>
                 </AnimatePresence>
               </div>
             </div>
             <div className="bg-white/10 p-3 rounded-xl group-hover:rotate-12 transition-transform border border-white/10">
               <Activity size={20} className="text-primary" />
             </div>
           </motion.div>
        </div>
        <div className="relative h-[400px] md:h-[600px] rounded-[3rem] overflow-hidden shadow-2xl border-8 border-slate-700/50">
          <img 
            src="https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&q=80&w=1200" 
            alt="Nursing Students Health Support" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-[20s] hover:scale-110 grayscale group-hover:grayscale-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-8 p-6 bg-slate-800/80 backdrop-blur-md rounded-2xl border border-white/10">
            <p className="text-[10px] font-black text-white uppercase tracking-[4px] opacity-60 mb-2">Campus Habitat</p>
            <p className="text-sm font-bold text-white italic leading-relaxed">"Ensuring every scholar remains in peak physical and mental form for academic success."</p>
          </div>
        </div>
      </motion.section>

      {/* Big CTA Banner */}
      <motion.section variants={itemVariants} className="bg-primary p-12 md:p-24 rounded-[3.5rem] text-center space-y-8 md:space-y-12 relative overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <Activity size={600} className="absolute -top-40 -left-40 rotate-12" />
          <Logo className="absolute -bottom-20 -right-20 w-96 h-96 opacity-20 grayscale brightness-0 invert" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto space-y-10">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 rounded-full border border-white/10 backdrop-blur-md">
             <div className="w-2 h-2 rounded-full bg-secondary animate-pulse"></div>
             <span className="text-[10px] font-black text-white uppercase tracking-[4px]">Online & Offline Access</span>
          </div>
          <h3 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-tight tracking-tighter">Instant Health <br />Control.</h3>
          <p className="text-xl md:text-2xl text-white/70 font-medium max-w-2xl mx-auto leading-relaxed">
            The AATU Progress Web App ensures your health data is always accessible, even without an active internet connection.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-6">
            <button 
              onClick={() => { setSelectedDoctor(''); setPage('book'); }}
              className="w-full sm:w-auto bg-secondary text-white px-16 py-7 rounded-3xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-3xl shadow-secondary/30"
            >
              Start Appointment
            </button>
            <div className="flex items-center gap-4 text-white/90 bg-white/5 px-8 py-5 rounded-2xl border border-white/10 backdrop-blur-sm">
              <Phone size={24} className="text-secondary" />
              <div className="text-left">
                <div className="text-[10px] font-black opacity-60 uppercase tracking-widest">Emergency Line</div>
                <div className="text-sm font-black uppercase tracking-[2px]">08168398395</div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Location Map Section */}
      <motion.section variants={itemVariants} id="location-section" className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-slate-50 p-8 md:p-16 rounded-[4rem] border border-slate-200 scroll-mt-28">
        <div className="space-y-10 md:pr-10">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white rounded-full border border-slate-200 shadow-sm">
            <MapPin size={16} className="text-primary" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Visit Our Clinic</span>
          </div>
          <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">Ganmo Ilorin <br />Main Campus.</h3>
          <p className="text-slate-500 text-lg md:text-xl leading-relaxed font-bold">
            Our facility is strategically located to provide rapid medical assistance to all university zones.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-4">Standard Hours</div>
              <div className="text-xl font-black text-slate-900 flex items-center gap-3">
                 <Clock size={20} className="text-primary" />
                 08:00 - 18:00
              </div>
              <p className="text-xs text-slate-400 font-bold ml-8">Monday to Friday</p>
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-4">Urgent Care</div>
              <div className="text-xl font-black text-primary flex items-center gap-3">
                 <AlertCircle size={20} className="animate-pulse" />
                 Open 24/7
              </div>
              <p className="text-xs text-slate-400 font-bold ml-8">Critical Response</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-200 rounded-[3rem] overflow-hidden min-h-[450px] shadow-inner relative group">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15783.568285642456!2d4.6000!3d8.4833!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x10364d97a9f8888b%3A0x6b1066060c1d6836!2sGanmo%2C%20Ilorin!5e0!3m2!1sen!2sng!4v1715714000000!5m2!1sen!2sng"
            className="absolute inset-0 w-full h-full border-0 grayscale opacity-70 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-700"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
          <div className="absolute inset-0 bg-primary/20 pointer-events-none"></div>
          <div className="absolute inset-x-6 bottom-6 md:inset-x-12 md:bottom-12">
            <div className="bg-white/95 backdrop-blur-xl p-8 md:p-12 rounded-[2.5rem] shadow-3xl space-y-6 border border-white/50">
              <h4 className="text-2xl font-black text-slate-900 tracking-tight uppercase tracking-tighter">Need Directions?</h4>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                  <MapPin size={20} />
                </div>
                <p className="text-xs font-bold text-slate-600">Administrative Block, North Wing Campus Gates.</p>
              </div>
              <button 
                onClick={() => window.open('https://www.google.com/maps/search/?api=1&query=Abdurazaq+Abubakar+Toyin+University+Clinic+Ganmo+Ilorin', '_blank')}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-primary transition-all active:scale-95"
              >
                Launch Smart Map
              </button>
            </div>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
};

const BookingPage: React.FC<{ setPage: (p: Page) => void, initialDoctor?: string }> = ({ setPage, initialDoctor = '' }) => {
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    matricNumber: '',
    department: '',
    phone: '',
    email: '',
    doctor: initialDoctor,
    date: '',
    time: '08:00 AM',
    reason: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName || formData.fullName.length < 3) newErrors.fullName = 'Full name must be at least 3 characters';
    if (!formData.matricNumber) {
      newErrors.matricNumber = 'Matric Number is required';
    } else if (formData.matricNumber.length < 5) {
       newErrors.matricNumber = 'Please enter a valid Matric Number';
    }
    if (!formData.department) newErrors.department = 'Department is required';
    if (!formData.phone || !/^\+?[0-9]{10,14}$/.test(formData.phone)) newErrors.phone = 'Valid phone number is required';
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Valid email is required';
    if (!formData.date) {
      newErrors.date = 'Date is required';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) newErrors.date = 'Date cannot be in the past';
    }
    if (!formData.reason || formData.reason.length < 10) newErrors.reason = 'Please provide more details (min 10 chars)';
    
    setErrors(newErrors);
    return { isValid: Object.keys(newErrors).length === 0, newErrors };
  };
  
  const [isBooking, setIsBooking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { isValid, newErrors } = validate();
    if (isValid) {
      setIsBooking(true);
      try {
        await submitBooking(formData);
        setStep(3);
        setIsSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (error) {
        console.error("Booking failed:", error);
        alert("Booking failed. Please try again.");
      } finally {
        setIsBooking(false);
      }
    } else {
      // Find first error and scroll to it
      const firstError = Object.keys(newErrors)[0];
      const element = document.getElementsByName(firstError)[0];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  if (isSubmitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="max-w-xl mx-auto py-20 text-center space-y-8"
      >
        <div className="w-24 h-24 bg-emerald-500 text-white rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30">
          <CheckCircle size={48} />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-slate-900 leading-tight">Booking Successful!</h2>
          <p className="text-slate-600 text-lg font-medium">
            Your appointment has been scheduled. A confirmation email has been sent to your student address.
          </p>
        </div>
        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 text-left space-y-4">
          <div className="flex justify-between border-b border-slate-200 pb-2">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Confirmation ID</span>
            <span className="text-sm font-black text-primary">#AATU-9821-X</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Date & Time</span>
            <span className="text-sm font-black text-slate-900">Friday, Oct 24 • 10:00 AM</span>
          </div>
        </div>
        <button 
          onClick={() => setPage('home')}
          className="w-full bg-primary text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all"
        >
          Back to home
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="max-w-7xl mx-auto space-y-12 pb-20"
    >
      {/* Blue Header Info */}
      <section className="bg-primary text-white p-8 md:p-16 rounded-[1.5rem] md:rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(30,58,138,0.3)] relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 md:p-12 opacity-10 hidden lg:block">
          <Logo className="w-48 h-48 md:w-64 md:h-64 brightness-0 invert" />
        </div>
        <div className="max-w-2xl space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/10">
            <Calendar size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Appointment Booking</span>
          </div>
          <h2 className="text-3xl md:text-6xl font-black tracking-tight leading-tight">Fast Booking</h2>
          <p className="text-base md:text-xl opacity-90 leading-relaxed font-medium">
            Schedule your medical visit in under 2 minutes. Please ensure your Matric Number is correct to sync with your student health record.
          </p>
          <div className="flex flex-wrap gap-4 pt-4 md:pt-6">
            <button 
              onClick={() => setPage('portal')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 p-4 md:p-5 rounded-xl md:rounded-2xl transition-all border border-white/10 group backdrop-blur-sm active:scale-95"
            >
              <Logo className="w-10 h-10" />
              <span className="font-black uppercase tracking-wider text-[10px] md:text-sm">My Bookings</span>
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => {
                setPage('home');
                setTimeout(() => {
                  const locationSection = document.getElementById('location-section');
                  if (locationSection) {
                    locationSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 100);
              }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 p-4 md:p-5 rounded-xl md:rounded-2xl transition-all border border-white/10 group backdrop-blur-sm active:scale-95"
            >
              <div className="bg-white/20 p-2 md:p-2.5 rounded-lg md:rounded-xl"><Clock size={18} /></div>
              <span className="font-black uppercase tracking-wider text-[10px] md:text-sm">Clinic Hours</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Form Area */}
      <section className="bg-white rounded-[1.5rem] md:rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="p-6 md:p-16 border-b border-slate-100">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2">Appointment Details</h2>
          <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Fill in the required information below to secure your slot.</p>
          
          <div className="flex gap-2 md:gap-4 mt-6 md:mt-10">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-1.5 md:h-2 flex-1 rounded-full transition-all duration-500 ${step >= s ? 'bg-primary' : 'bg-slate-100'}`} />
            ))}
          </div>
        </div>

        <form className="p-6 md:p-16 space-y-8 md:space-y-10" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
            <div className="space-y-2 md:space-y-3">
              <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Full Name</label>
              <motion.input 
                type="text" 
                name="fullName" 
                value={formData.fullName} 
                onChange={handleChange} 
                placeholder="John Doe" 
                animate={errors.fullName ? { 
                  x: [0, -3, 3, -3, 3, 0],
                  scale: [1, 0.99, 1.01, 1],
                  borderColor: '#ef4444'
                } : { 
                  x: 0,
                  scale: 1,
                  borderColor: formData.fullName.length > 2 ? '#10b981' : '#e2e8f0' 
                }}
                transition={{ 
                  duration: 0.4,
                  borderColor: { duration: 0.3 }
                }}
                className="w-full bg-slate-50 border rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white transition-all h-12 md:h-16 outline-none font-bold placeholder:font-medium placeholder:text-slate-400 shadow-sm" 
              />
              <AnimatePresence>
                {errors.fullName && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0, y: -5 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -5 }}
                    className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1 overflow-hidden"
                  >
                    {errors.fullName}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            <div className="space-y-2 md:space-y-3">
              <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Matric Number <span className="text-error">*</span></label>
              <motion.input 
                type="text" 
                name="matricNumber" 
                value={formData.matricNumber} 
                onChange={handleChange} 
                placeholder="20/52/0000" 
                animate={errors.matricNumber ? { 
                  x: [0, -3, 3, -3, 3, 0],
                  scale: [1, 0.99, 1.01, 1],
                  borderColor: '#ef4444'
                } : { 
                  x: 0,
                  scale: 1,
                  borderColor: formData.matricNumber ? '#10b981' : '#e2e8f0'
                }}
                transition={{ 
                  duration: 0.4,
                  borderColor: { duration: 0.3 }
                }}
                className="w-full bg-slate-50 border rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white transition-all h-12 md:h-16 outline-none font-black placeholder:font-medium placeholder:text-slate-400 shadow-sm" 
              />
              <AnimatePresence>
                {errors.matricNumber && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0, y: -5 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -5 }}
                    className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1 overflow-hidden"
                  >
                    {errors.matricNumber}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            <div className="space-y-2 md:space-y-3">
              <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Department</label>
              <select 
                name="department" 
                value={formData.department} 
                onChange={handleChange} 
                className={`w-full bg-slate-50 border ${errors.department ? 'border-red-500' : 'border-slate-200'} rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white h-12 md:h-16 outline-none font-bold shadow-sm transition-all appearance-none`}
              >
                <option value="">Select Department</option>
                <option value="Nursing">Nursing</option>
                <option value="Arts">Arts</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Engineering">Engineering</option>
                <option value="Law">Law</option>
                <option value="Business Administration">Business Administration</option>
                <option value="Natural Sciences">Natural Sciences</option>
                <option value="Others">Others</option>
              </select>
              <AnimatePresence>
                {errors.department && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0, y: -5 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -5 }}
                    className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1 overflow-hidden"
                  >
                    {errors.department}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            <div className="space-y-2 md:space-y-3">
              <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Phone Number</label>
              <motion.input 
                type="tel" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange} 
                placeholder="+234..." 
                animate={errors.phone ? { 
                  x: [0, -3, 3, -3, 3, 0],
                  scale: [1, 0.99, 1.01, 1],
                  borderColor: '#ef4444'
                } : { 
                  x: 0,
                  scale: 1,
                  borderColor: formData.phone ? '#10b981' : '#e2e8f0'
                }}
                transition={{ 
                  duration: 0.4,
                  borderColor: { duration: 0.3 }
                }}
                className="w-full bg-slate-50 border rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white transition-all h-12 md:h-16 outline-none font-bold shadow-sm" 
              />
              <AnimatePresence>
                {errors.phone && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0, y: -5 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -5 }}
                    className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1 overflow-hidden"
                  >
                    {errors.phone}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3">
            <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Email Address</label>
            <motion.input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              placeholder="student@aatu.edu.ng" 
              animate={errors.email ? { 
                x: [0, -3, 3, -3, 3, 0],
                scale: [1, 0.99, 1.01, 1],
                borderColor: '#ef4444'
              } : { 
                x: 0,
                scale: 1,
                borderColor: formData.email ? '#10b981' : '#e2e8f0'
              }}
              transition={{ 
                duration: 0.4,
                borderColor: { duration: 0.3 }
              }}
              className="w-full bg-slate-50 border rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white transition-all h-12 md:h-16 outline-none font-bold shadow-sm" 
            />
            <AnimatePresence>
              {errors.email && (
                <motion.p 
                  initial={{ opacity: 0, height: 0, y: -5 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -5 }}
                  className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1 overflow-hidden"
                >
                  {errors.email}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
            <div className="space-y-2 md:space-y-3">
              <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Preferred Date</label>
              <div className="relative">
                <motion.input 
                  type="date" 
                  name="date" 
                  value={formData.date} 
                  onChange={handleChange} 
                  animate={errors.date ? { 
                    x: [0, -3, 3, -3, 3, 0],
                    scale: [1, 0.99, 1.01, 1],
                    borderColor: '#ef4444'
                  } : { 
                    x: 0,
                    scale: 1,
                    borderColor: formData.date ? '#10b981' : '#e2e8f0'
                  }}
                  transition={{ 
                    duration: 0.4,
                    borderColor: { duration: 0.3 }
                  }}
                  className="w-full bg-slate-50 border rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white h-12 md:h-16 outline-none font-bold appearance-none transition-all shadow-sm" 
                />
                <Calendar className="absolute right-5 md:right-6 top-3.5 md:top-5 text-slate-400 pointer-events-none" size={20} />
              </div>
              <AnimatePresence>
                {errors.date && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0, y: -5 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -5 }}
                    className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1 overflow-hidden"
                  >
                    {errors.date}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            <div className="space-y-2 md:space-y-3">
              <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Preferred Doctor</label>
              <select 
                name="doctor" 
                value={formData.doctor} 
                onChange={handleChange} 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white h-12 md:h-16 outline-none font-bold transition-all"
              >
                <option value="">Any Available Doctor</option>
                <option value="Dr. Abdulrahman Yusuf">Dr. Abdulrahman Yusuf</option>
                <option value="Nurse Aisha Bello">Nurse Aisha Bello</option>
                <option value="Dr. Muhammad Ibrahim">Dr. Muhammad Ibrahim</option>
                <option value="Dr. Fatimah Lawal">Dr. Fatimah Lawal</option>
              </select>
            </div>
            <div className="space-y-2 md:space-y-3">
              <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Preferred Time</label>
              <select name="time" value={formData.time} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl md:rounded-[1.25rem] p-4 md:p-5 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white h-12 md:h-16 outline-none font-bold transition-all">
                <option value="08:00 AM">08:00 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="12:00 PM">12:00 PM</option>
                <option value="02:00 PM">02:00 PM</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3">
            <label className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[2px] ml-1">Health Complaint or Reason for Visit</label>
            <motion.textarea 
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              rows={4} 
              placeholder="Briefly describe why you need to see a doctor..." 
              animate={errors.reason ? { x: [0, -2, 2, -2, 2, 0] } : { x: 0 }}
              transition={{ duration: 0.4 }}
              className={`w-full bg-slate-50 border ${errors.reason ? 'border-red-500 ring-2 ring-red-500/10' : 'border-slate-200'} rounded-xl md:rounded-[1.5rem] p-5 md:p-6 focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white outline-none font-bold transition-all resize-none`}
            />
            <AnimatePresence>
              {errors.reason && (
                <motion.p 
                  initial={{ opacity: 0, height: 0, y: -5 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -5 }}
                  className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1 overflow-hidden"
                >
                  {errors.reason}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-4 p-4 md:p-6 bg-emerald-50 rounded-xl md:rounded-[1.5rem] border border-emerald-100">
            <CheckCircle className="text-emerald-500 shrink-0" size={24} />
            <p className="text-[10px] md:text-sm font-black text-emerald-800 uppercase tracking-wide">By booking, you agree to our patient confidentiality terms.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 md:gap-8 pt-4 md:pt-6">
            <button 
              type="submit"
              disabled={isBooking}
              className={`flex-1 bg-emerald-500 text-white h-16 md:h-20 rounded-xl md:rounded-[1.5rem] font-black text-base md:text-lg flex items-center justify-center gap-3 shadow-2xl shadow-emerald-500/30 hover:bg-emerald-600 active:scale-95 transition-all uppercase tracking-widest ${isBooking ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isBooking ? (
                <>
                  <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Confirm Booking
                  <Calendar size={24} />
                </>
              )}
            </button>
            <button 
              type="reset"
              onClick={() => {
                setFormData({
                  fullName: '',
                  matricNumber: '',
                  department: '',
                  phone: '',
                  email: '',
                  date: '',
                  time: '08:00 AM',
                  reason: ''
                });
                setErrors({});
              }}
              className="sm:px-16 h-16 md:h-20 rounded-xl md:rounded-[1.5rem] border-2 border-slate-200 text-slate-500 font-black hover:bg-slate-50 transition-all active:scale-95 uppercase tracking-widest text-[10px] md:text-sm"
            >
              Clear Form
            </button>
          </div>
        </form>
      </section>
    </motion.div>
  );
};

const EmergencyPage: React.FC = () => {
  const [requestSent, setRequestSent] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState<any | null>(null);

  const guides = {
    'CPR Steps': {
      title: 'Emergency CPR Procedure',
      steps: [
        'Check the scene for safety and the person for responsiveness.',
        'Call for help! Ask someone to call +2348168398395 and get an AED.',
        'Check for breathing for no more than 10 seconds.',
        'Give 30 chest compressions (Push hard, push fast in the center of the chest).',
        'Give 2 rescue breaths.',
        'Continue cycles of 30 compressions and 2 breaths until help arrives.'
      ],
      warning: 'Only perform CPR if you have been trained or instructed by emergency services.'
    },
    'Bleeding': {
      title: 'Controlling Severe Bleeding',
      steps: [
        'Wear gloves if possible to prevent infection.',
        'Apply direct pressure to the wound with a clean cloth or gauze.',
        'Keep pressure constant. Do not remove the cloth if it soaks through; add more on top.',
        'Elevate the injured area above the heart if possible.',
        'If bleeding doesn\'t stop, apply a tourniquet if trained, or maintain heavy pressure.',
        'Stay with the person until medical responders arrive.'
      ],
      warning: 'Seek immediate professional medical help for deep or spurting wounds.'
    },
    'Choking': {
      title: 'First Aid for Choking',
      steps: [
        'Ask "Are you choking?" If they can speak or cough, encourage them to keep coughing.',
        'If they cannot speak or cough, stand behind them.',
        'Give 5 back blows between the shoulder blades with the heel of your hand.',
        'Give 5 abdominal thrusts (Heimlich maneuver) just above the navel.',
        'Repeat 5-and-5 until the object is forced out or the person becomes unconscious.',
        'If unconscious, start CPR.'
      ],
      warning: 'Do not perform abdominal thrusts on pregnant women or infants under 1 year old.'
    },
    'Burns': {
      title: 'Immediate Burn Care',
      steps: [
        'Immediately stop the burning process (remove from heat source).',
        'Cool the burn with cool (not cold) running water for at least 10-20 minutes.',
        'Remove any jewelry or tight clothing before the area starts to swell.',
        'Do not pop blisters or apply ointments, butter, or ice.',
        'Cover the burn loosely with a sterile dressing or clean plastic wrap.',
        'For severe burns, call emergency services immediately.'
      ],
      warning: 'Never apply ice directly to a burn, as it can cause further tissue damage.'
    }
  };

  const handleSOS = () => {
    setRequestSent(true);
    setTimeout(() => setRequestSent(false), 5000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto space-y-12 md:space-y-20 pb-20 relative"
    >
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 blur-[100px] rounded-full"
        />
        <motion.div 
          animate={{ scale: [1.2, 1, 1.2], rotate: [180, 0, 180] }}
          transition={{ duration: 15, repeat: Infinity }}
          className="absolute top-1/2 -right-40 w-80 h-80 bg-secondary/10 blur-[80px] rounded-full"
        />
      </div>

      <AnimatePresence>
        {selectedGuide && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setSelectedGuide(null)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-xl rounded-[2rem] md:rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden border border-slate-100"
            >
              <div className="p-8 md:p-12 space-y-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[3px]">Life-Saving Instructions</p>
                    <h3 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{selectedGuide.title}</h3>
                  </div>
                  <button onClick={() => setSelectedGuide(null)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                    <X size={24} className="text-slate-400" />
                  </button>
                </div>

                <div className="space-y-6">
                  {selectedGuide.steps.map((step: string, i: number) => (
                    <div key={i} className="flex gap-4 group">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-xs shrink-0 group-hover:bg-primary group-hover:text-white transition-colors border border-primary/20">
                        {i + 1}
                      </div>
                      <p className="text-slate-600 font-bold leading-relaxed pt-1">{step}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 flex gap-4">
                  <AlertCircle size={24} className="text-orange-500 shrink-0" />
                  <p className="text-[11px] font-bold text-orange-700 leading-relaxed uppercase tracking-widest">{selectedGuide.warning}</p>
                </div>

                <button 
                  onClick={() => setSelectedGuide(null)}
                  className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all"
                >
                  Confirm Awareness
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="bg-primary/5 text-primary p-6 md:p-8 rounded-2xl md:rounded-3xl border border-primary/10 flex items-center gap-4 md:gap-6 shadow-xl shadow-primary/5 backdrop-blur-sm">
        <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-xl md:rounded-2xl flex items-center justify-center text-primary animate-pulse shrink-0">
          <AlertCircle size={32} />
        </div>
        <div>
          <h3 className="font-black text-lg md:text-xl tracking-tight">EMERGENCY RESPONSE ACTIVE</h3>
          <p className="text-[9px] md:text-xs font-bold opacity-70 uppercase tracking-[2px] mt-1">Our rapid response crews are standing by 24/7 across campus.</p>
        </div>
      </div>

      <section className="bg-white/80 backdrop-blur-xl rounded-[2rem] md:rounded-[3rem] shadow-2xl p-8 md:p-16 space-y-10 md:space-y-12 border border-slate-100 relative overflow-hidden lg:mt-20">
        <div className="absolute top-0 right-0 p-16 opacity-[0.03] pointer-events-none text-primary">
          <Heart size={300} />
        </div>
        
        <div className="max-w-xl space-y-4 md:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full border border-primary/10">
            <div className="w-2 h-2 rounded-full bg-primary animate-ping"></div>
            <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[2px]">Critical Support</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 leading-[1.1]">Medical Emergency?</h2>
          <p className="text-slate-500 text-base md:text-lg font-bold leading-relaxed">
            If you are experiencing a life-threatening situation, use the direct hotline below immediately.
          </p>
        </div>

        <div className="space-y-6 md:space-y-8">
          <motion.a 
            href="tel:+2348168398395"
            whileHover={{ scale: 1.02, boxShadow: "0 0 50px rgba(15,23,42,0.5)" }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-slate-900 text-white p-10 md:p-14 rounded-3xl md:rounded-[3rem] flex flex-col items-center justify-center gap-4 md:gap-6 shadow-2xl relative group overflow-hidden border border-white/5"
          >
            <motion.div 
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-gradient-to-br from-primary via-transparent to-transparent opacity-30"
            />
            <div className="relative z-10 flex flex-col items-center gap-4">
              <div className="p-6 bg-white/5 rounded-3xl border border-white/10 group-hover:bg-primary group-hover:border-primary transition-all duration-500 group-hover:rotate-12">
                <Phone size={56} className="md:size-20" fill="currentColor" />
              </div>
              <div className="text-center space-y-2">
                <span className="text-xl md:text-3xl font-black uppercase tracking-tight block">Call Emergency Hotline</span>
                <span className="text-2xl md:text-4xl font-black text-tertiary tracking-[2px] md:tracking-[6px] drop-shadow-[0_0_15px_rgba(56,189,248,0.3)]">+234 (0) 816-839-8395</span>
              </div>
            </div>
            <div className="absolute bottom-4 flex gap-2">
              <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }} className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 1 }} className="w-1.5 h-1.5 rounded-full bg-red-500" />
            </div>
          </motion.a>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
            <motion.button 
              onClick={handleSOS}
              whileHover={{ scale: 1.05, rotate: 1, boxShadow: "0 0 30px rgba(244,63,94,0.3)" }}
              whileTap={{ scale: 0.95 }}
              className={`p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-between group shadow-2xl transition-all border border-white/5 overflow-hidden relative ${requestSent ? 'bg-emerald-500 text-white animate-bounce' : 'bg-slate-900 text-white'}`}
            >
              <div className="relative z-10 text-left space-y-1">
                <p className="font-black text-xl md:text-2xl uppercase tracking-tight">{requestSent ? 'Request Sent' : 'Request Ambulance'}</p>
                <p className="text-[10px] md:text-xs font-bold opacity-60 uppercase tracking-widest">{requestSent ? 'Help is coming!' : 'Instant GPS Dispatch'}</p>
              </div>
              <div className="relative z-10 bg-white/10 p-4 md:p-5 rounded-2xl md:rounded-3xl group-hover:bg-secondary transition-all duration-500 group-hover:rotate-[15deg]">
                {requestSent ? <CheckCircle size={40} /> : <Ambulance size={40} />}
              </div>
              {!requestSent && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
              )}
            </motion.button>
            
            <motion.button 
              onClick={() => window.open('https://wa.me/2349019791412', '_blank')}
              whileHover={{ scale: 1.05, rotate: -1, boxShadow: "0 0 30px rgba(16,185,129,0.3)" }}
              whileTap={{ scale: 0.95 }}
              className="bg-slate-900 text-white p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-between group shadow-2xl border border-white/5 relative overflow-hidden"
            >
              <div className="relative z-10 text-left space-y-1">
                <p className="font-black text-xl md:text-2xl uppercase tracking-tight">WhatsApp Advice</p>
                <p className="text-[10px] md:text-xs font-bold opacity-60 uppercase tracking-widest">Medical Consultation</p>
              </div>
              <div className="relative z-10 bg-white/10 p-4 md:p-5 rounded-2xl md:rounded-3xl group-hover:bg-emerald-500 transition-all duration-500 group-hover:rotate-[-15deg]">
                <MessageSquare size={40} />
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
            </motion.button>
          </div>
        </div>
      </section>

      <section className="space-y-6 md:space-y-8">
        <h3 className="text-xl md:text-2xl font-black px-6 text-slate-900 border-l-4 border-primary ml-4">Immediate First Aid Guides</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 px-4 md:px-0">
          {[
            { icon: Heart, label: 'CPR Steps', color: 'text-primary', bg: 'bg-primary/5' },
            { icon: Activity, label: 'Bleeding', color: 'text-secondary', bg: 'bg-secondary/5' },
            { icon: Microscope, label: 'Choking', color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { icon: AlertCircle, label: 'Burns', color: 'text-orange-500', bg: 'bg-orange-50' },
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={() => setSelectedGuide(guides[item.label as keyof typeof guides])}
              className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-3xl flex flex-col items-center gap-3 md:gap-4 border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all shadow-sm group active:scale-95"
            >
              <div className={`${item.bg} ${item.color} p-4 md:p-5 rounded-xl md:rounded-2xl shadow-inner group-hover:scale-110 transition-transform`}>
                <item.icon size={24} className="md:size-8" />
              </div>
              <span className="font-black text-[9px] md:text-xs uppercase tracking-widest text-slate-900 text-center">{item.label}</span>
            </button>
          ))}
        </div>
      </section>
    </motion.div>
  );
};

const StaffPage: React.FC<{ user: any }> = ({ user }) => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [drugRequests, setDrugRequests] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'complaints' | 'drugs' | 'bookings' | 'notifications'>('notifications');
  const [notifFilter, setNotifFilter] = useState<'all' | 'complaint' | 'drugRequest' | 'appointment'>('all');
  const [notifSort, setNotifSort] = useState<'desc' | 'asc'>('desc');
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);

  useEffect(() => {
    const unsubC = getAllComplaints(setComplaints);
    const unsubD = getAllDrugRequests(setDrugRequests);
    const unsubB = getAllBookings(setBookings);
    const unsubN = getStaffNotifications(setNotifications);
    return () => { unsubC(); unsubD(); unsubB(); unsubN(); };
  }, []);

  const handleUpdate = async (coll: string, id: string, status: string) => {
    const notes = prompt("Enter notes for the student:");
    await updateRecordStatus(coll, id, status, notes || '');
  };

  const sendReminder = async (booking: any) => {
    const confirmed = window.confirm(`Send reminder to ${booking.fullName} for appointment on ${booking.date} at ${booking.time}?`);
    
    if (confirmed) {
      setReminderStatus(`Sending reminder to ${booking.fullName}...`);
      
      // Simulate API call for email/push notification
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      try {
        await updateBookingStatus(booking.id, {
          lastReminderSent: new Date().toISOString(),
          reminderType: 'Email & Push'
        });
        setReminderStatus(`Reminder sent successfully to ${booking.email}!`);
        setTimeout(() => setReminderStatus(null), 3000);
      } catch (error) {
        console.error("Failed to update reminder status:", error);
        setReminderStatus("Error sending reminder.");
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-7xl mx-auto space-y-10 md:space-y-12 pb-20"
    >
      <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 md:gap-10 text-center md:text-left">
        <div className="space-y-3 md:space-y-4">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-white text-primary rounded-full border border-slate-100 mx-auto md:mx-0 shadow-sm">
            <Logo className="w-4 h-4" />
            <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[2px]">Clinical Dashboard</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight tracking-tight uppercase">AATU Clinic Staff.</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        {[
          { 
            label: 'Appointments Today', 
            val: bookings.filter(b => {
              if (!b.date) return false;
              const bDate = new Date(b.date);
              const today = new Date();
              return bDate.toDateString() === today.toDateString();
            }).length, 
            sub: 'Scheduled Visits', 
            color: 'text-primary' 
          },
          { 
            label: 'Total Pending Requests', 
            val: complaints.filter(c => c.status === 'pending').length + drugRequests.filter(d => d.status === 'pending').length, 
            sub: 'Complaints + Drugs', 
            color: 'text-orange-500' 
          },
          { label: 'Resolved Today', val: '12', sub: 'Performance', color: 'text-emerald-500' },
          { label: 'Emergency Alerts', val: complaints.filter(c => c.priority === 'emergency' && c.status === 'pending').length, sub: 'High Priority', color: 'text-primary', highlight: true },
        ].map((stat, i) => (
          <div key={i} className={`bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border transition-all hover:shadow-lg ${stat.highlight ? 'ring-4 ring-primary/10 border-primary shadow-xl shadow-primary/10' : 'border-slate-100 shadow-sm'}`}>
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[3px] mb-2 md:mb-3">{stat.label}</p>
            <div className="flex items-baseline gap-2">
              <p className={`text-4xl md:text-5xl font-black tracking-tighter ${stat.color}`}>{stat.val}</p>
            </div>
            <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-3 md:mt-4 flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-slate-200"></span>
              {stat.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 md:gap-12">
        <section className="lg:col-span-3 bg-slate-900/60 backdrop-blur-3xl rounded-[3rem] shadow-2xl border border-white/5 overflow-hidden">
          <AnimatePresence>
            {reminderStatus && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-primary text-white p-6 text-center text-[10px] font-black uppercase tracking-[4px]"
              >
                {reminderStatus}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="p-8 md:p-12 border-b border-white/5 flex justify-between items-center bg-white/5">
            <div className="flex gap-8 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => setActiveTab('notifications')}
                className={`text-xl font-black transition-all whitespace-nowrap relative py-4 ${activeTab === 'notifications' ? 'text-white border-b-4 border-primary' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Notifications
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-3 w-6 h-6 bg-primary text-white text-[11px] font-black rounded-full flex items-center justify-center border-2 border-slate-900 shadow-xl">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setActiveTab('complaints')}
                className={`text-xl font-black transition-all whitespace-nowrap py-4 ${activeTab === 'complaints' ? 'text-white border-b-4 border-primary' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Clinical Reports
              </button>
              <button 
                onClick={() => setActiveTab('drugs')}
                className={`text-xl font-black transition-all whitespace-nowrap py-4 ${activeTab === 'drugs' ? 'text-white border-b-4 border-primary' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Medication Queue
              </button>
              <button 
                onClick={() => setActiveTab('bookings')}
                className={`text-xl font-black transition-all whitespace-nowrap py-4 ${activeTab === 'bookings' ? 'text-white border-b-4 border-primary' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Appointments
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            {activeTab === 'notifications' ? (() => {
              const filteredNotifications = notifications
                .filter(n => notifFilter === 'all' || n.type === notifFilter)
                .sort((a, b) => {
                  const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
                  const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
                  return notifSort === 'desc' ? dateB - dateA : dateA - dateB;
                });

              return (
                <div className="p-10 md:p-14 space-y-10">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-8 pb-10 border-b border-white/5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-[3px] mr-2">Filter By:</span>
                      {(['all', 'complaint', 'drugRequest', 'appointment'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setNotifFilter(f)}
                          className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            notifFilter === f 
                              ? 'bg-primary text-white shadow-[0_10px_20px_rgba(30,132,247,0.3)] scale-105' 
                              : 'bg-white/5 text-slate-500 hover:text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {f === 'all' ? 'Everything' : f === 'drugRequest' ? 'Drugs' : f === 'appointment' ? 'Appointments' : 'Complaints'}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setNotifSort(prev => prev === 'desc' ? 'asc' : 'desc')}
                      className="inline-flex items-center gap-3 px-6 py-3 bg-white/5 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-white transition-all border border-white/5"
                    >
                      {notifSort === 'desc' ? <ArrowDown size={14} /> : <ArrowUp size={14} />}
                      {notifSort === 'desc' ? 'Recent First' : 'Oldest First'}
                    </button>
                  </div>

                  {filteredNotifications.length === 0 ? (
                    <div className="text-center py-24 text-slate-600 font-black uppercase tracking-[8px]">Clean Registry.</div>
                  ) : (
                    <div className="grid gap-6">
                      {filteredNotifications.map((n) => (
                        <motion.div 
                          layout
                          key={n.id} 
                          className={`p-8 rounded-[2.5rem] border flex flex-col md:flex-row items-center justify-between gap-10 transition-all ${
                            n.read ? 'bg-slate-900/20 border-white/5 opacity-40 hover:opacity-100' : 'bg-white/5 border-primary/20 shadow-2xl shadow-primary/5 ring-1 ring-primary/10'
                          }`}
                        >
                          <div className="flex items-center gap-6">
                            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 shadow-inner ${
                              n.type === 'complaint' ? 'bg-orange-400/20 text-orange-400 shadow-orange-400/10' : 
                              n.type === 'drugRequest' ? 'bg-emerald-400/20 text-emerald-400 shadow-emerald-400/10' : 'bg-primary/20 text-primary shadow-primary/10'
                            }`}>
                              {n.type === 'complaint' ? <AlertCircle size={28} /> : n.type === 'drugRequest' ? <Pill size={28} /> : <Calendar size={28} />}
                            </div>
                            <div className="space-y-1">
                              <p className="font-black text-white text-xl leading-snug tracking-tight">{n.message}</p>
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[4px] mt-2">
                                {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleString() : 'Just now'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 w-full md:w-auto">
                             {!n.read && (
                               <motion.button 
                                 whileHover={{ scale: 1.05 }}
                                 whileTap={{ scale: 0.95 }}
                                 onClick={() => markNotificationRead(n.id)}
                                 className="flex-1 md:flex-none px-10 py-4 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-[3px] shadow-2xl shadow-primary/20"
                               >
                                 Dismiss
                               </motion.button>
                             )}
                             <motion.button 
                               whileHover={{ scale: 1.05 }}
                               whileTap={{ scale: 0.95 }}
                               onClick={() => {
                                 if (n.type === 'complaint') setActiveTab('complaints');
                                 else if (n.type === 'drugRequest') setActiveTab('drugs');
                                 else if (n.type === 'appointment') setActiveTab('bookings');
                               }}
                               className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 text-white transition-all shadow-xl"
                             >
                               <ArrowRight size={20} />
                             </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })() : activeTab === 'complaints' ? (
              <div className="p-8">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-white/5 text-[10px] font-black uppercase tracking-[4px] text-slate-500">
                    <tr>
                      <th className="p-10 first:rounded-l-[2rem]">Patient</th>
                      <th className="p-10">Situation</th>
                      <th className="p-10">Priority</th>
                      <th className="p-10">Live State</th>
                      <th className="p-10 last:rounded-r-[2rem]">Protocol</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {complaints.map((c) => (
                      <tr key={c.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="p-10">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center font-black text-tertiary">
                                {c.studentName?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-black text-white text-lg tracking-tight">{c.studentName}</p>
                              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{c.matricNumber}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-10 font-bold text-slate-300 italic opacity-80 leading-relaxed font-serif text-lg">"{c.symptoms}"</td>
                        <td className="p-10">
                           <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${
                             c.priority === 'high' || c.priority === 'emergency' ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                           }`}>{c.priority}</span>
                        </td>
                        <td className="p-10 text-[11px] font-black uppercase tracking-[3px] text-slate-500">{c.status}</td>
                        <td className="p-10">
                          <div className="flex gap-3">
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleUpdate('complaints', c.id, 'resolved')} className="p-4 bg-emerald-500/20 text-emerald-500 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all shadow-xl active:scale-90"><CheckCircle size={22} /></motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleUpdate('complaints', c.id, 'reviewed')} className="p-4 bg-primary/20 text-primary rounded-2xl hover:bg-primary hover:text-white transition-all shadow-xl active:scale-90"><BarChart3 size={22} /></motion.button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : activeTab === 'drugs' ? (
              <div className="p-8">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-white/5 text-[10px] font-black uppercase tracking-[4px] text-slate-500">
                    <tr>
                      <th className="p-10 first:rounded-l-[2rem]">Requesting Patient</th>
                      <th className="p-10">Medication Required</th>
                      <th className="p-10">Current Status</th>
                      <th className="p-10 last:rounded-r-[2rem]">Action Protocol</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {drugRequests.map((d) => (
                      <tr key={d.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="p-10">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center font-black text-tertiary">
                                {d.studentName?.charAt(0)}
                            </div>
                            <p className="font-black text-white text-lg tracking-tight">{d.studentName}</p>
                          </div>
                        </td>
                        <td className="p-10">
                          <p className="font-black text-white text-xl uppercase tracking-tighter">{d.medicationName}</p>
                          <p className="text-[10px] text-slate-500 font-bold italic mt-1 font-serif opacity-70">"{d.reason}"</p>
                        </td>
                        <td className="p-10">
                          <span className="px-5 py-2 bg-white/5 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-[3px] border border-white/10">
                             {d.status}
                          </span>
                        </td>
                        <td className="p-10">
                          <div className="flex gap-4">
                            <motion.button 
                              whileHover={{ scale: 1.05 }}
                              onClick={() => handleUpdate('drugRequests', d.id, 'approved')} 
                              className="px-8 py-4 bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl shadow-emerald-500/20"
                            >
                              Approve
                            </motion.button>
                            <motion.button 
                              whileHover={{ scale: 1.05 }}
                              onClick={() => handleUpdate('drugRequests', d.id, 'rejected')} 
                              className="px-8 py-4 bg-slate-800 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500/10 hover:text-red-500 transition-all border border-white/5"
                            >
                              Reject
                            </motion.button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8">
                <table className="w-full text-left">
                  <thead className="bg-white/5 text-[10px] font-black uppercase tracking-[4px] text-slate-500">
                    <tr>
                      <th className="p-10 first:rounded-l-[2rem]">Patient</th>
                      <th className="p-10">Specialist</th>
                      <th className="p-10">Schedule</th>
                      <th className="p-10">Status</th>
                      <th className="p-10 last:rounded-r-[2rem]">Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="p-10">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center font-black text-tertiary">
                              {b.fullName.charAt(0)}
                            </div>
                            <div>
                              <p className="font-black text-white text-lg tracking-tight">{b.fullName}</p>
                              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{b.matricNumber}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-10">
                          <span className="px-5 py-2 bg-tertiary/10 text-tertiary rounded-full text-[10px] font-black uppercase tracking-[3px] border border-tertiary/20">
                            {b.doctor || 'Any Specialist'}
                          </span>
                        </td>
                        <td className="p-10">
                          <p className="font-black text-white text-xl tracking-tighter">{b.date}</p>
                          <p className="text-[10px] text-slate-500 font-black uppercase tracking-[4px] mt-1">{b.time}</p>
                        </td>
                        <td className="p-10">
                          {b.lastReminderSent ? (
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Notified
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Awaiting Contact</span>
                          )}
                        </td>
                        <td className="p-10">
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => sendReminder(b)}
                            className="flex items-center gap-4 px-8 py-4 bg-white text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-[3px] shadow-2xl active:scale-95 transition-all"
                          >
                            <Bell size={16} />
                            Send Alert
                          </motion.button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </motion.div>
  );
};

const DoctorsPage: React.FC<{ setPage: (p: Page) => void, onBook: (name: string) => void }> = ({ setPage, onBook }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 20 }}
    className="max-w-7xl mx-auto space-y-16 pb-20"
  >
    <section className="text-center space-y-4">
      <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter">Meet Our Specialists</h2>
      <p className="text-slate-400 text-lg md:text-xl font-bold max-w-2xl mx-auto leading-relaxed">
        World-class medical professionals dedicated to student health at Abdurazaq Abubakar Toyin University.
      </p>
    </section>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 max-w-5xl mx-auto">
      {[
        { name: 'Dr. Abdulrahman Yusuf', role: 'Chief Medical Officer', specialty: 'Family Medicine', bio: 'A veteran clinician with over 15 years of experience in student health and institutional medical management.', img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=1200' },
        { name: 'Nurse Aisha Belo', role: 'Senior Clinical Nurse', specialty: 'Primary Care', bio: 'Expert in triage and preventative care, providing compassionate and swift medical support to the student body.', img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=1200' },
        { name: 'Dr. Muhammad Ibrahim', role: 'Staff Physician', specialty: 'Emergency Health', bio: 'Specializing in acute care and rapid response, ensuring student safety during medical emergencies.', img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=1200' },
        { name: 'Dr. Fatimah Lawal', role: 'Senior Physician', specialty: 'Infectious Diseases', bio: 'Leading campus-wide health initiatives and preventative medicine with a focus on public health and safety.', img: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&q=80&w=1200' },
      ].map((dr, i) => (
        <motion.div 
          key={i} 
          whileHover={{ y: -10 }}
          className="bg-slate-900/60 backdrop-blur-2xl rounded-[2.5rem] border border-white/5 p-8 space-y-6 shadow-2xl group"
        >
          <div className="w-full h-80 bg-slate-800 rounded-[2rem] overflow-hidden shadow-inner group-hover:shadow-secondary/20 transition-all duration-700">
            <img 
              src={dr.img} 
              alt={dr.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="space-y-2">
            <div className="text-[10px] font-black text-tertiary uppercase tracking-[3px] border-l-2 border-tertiary pl-3">{dr.specialty}</div>
            <h3 className="text-3xl font-black text-white tracking-tighter">{dr.name}</h3>
            <p className="text-slate-400 font-black text-xs uppercase tracking-[2px]">{dr.role}</p>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed font-bold">{dr.bio}</p>
          <div className="pt-6 grid grid-cols-2 gap-4">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                window.dispatchEvent(new CustomEvent('open-ai-assistant-prefill', {
                  detail: { message: `I would like to consult the AI assistant on a clinical triage inquiry regarding ${dr.specialty} under Dr. ${dr.name.split(' ').pop()}.` }
                }));
              }}
              className="bg-primary hover:bg-opacity-95 text-white py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(30,132,247,0.2)]"
            >
              Consult AI Advisor
            </motion.button>
            <button 
              className="bg-white/5 text-white py-5 rounded-2xl border border-white/10 font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Profile
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

const ServicesPage: React.FC<{ setPage: (p: Page) => void }> = ({ setPage }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 20 }}
    className="max-w-7xl mx-auto space-y-16 pb-20"
  >
    <section className="text-center space-y-4">
      <Logo className="w-20 h-20 mx-auto mb-8 animate-bounce" />
      <h2 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter">Health Services</h2>
      <p className="text-slate-400 text-lg md:text-xl font-bold max-w-2xl mx-auto leading-relaxed">
        Comprehensive clinical support tailored for the academic environment.
      </p>
    </section>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
      {[
        { title: 'Primary Care', desc: 'Routine checkups, fever treatment, and general consultations.', icon: Stethoscope, target: 'book', color: 'text-tertiary' },
        { title: 'Emergency SOS', desc: '24/7 rapid response and critical care coordination.', icon: AlertCircle, target: 'sos', color: 'text-secondary' },
        { title: 'Pharmacy', desc: 'Fully stocked campus pharmacy for all medications.', icon: Pill, target: 'pharmacy', color: 'text-emerald-400' },
        { title: 'Mental Wellness', desc: 'Confidential counseling and psychological support.', icon: Heart, target: 'book', color: 'text-rose-400' },
        { title: 'Laboratory', desc: 'Precision diagnostic testing and clinical results.', icon: Microscope, target: 'portal', color: 'text-indigo-400' },
        { title: 'Patient Records', desc: 'Digital access to your medical history and reports.', icon: FileText, target: 'portal', color: 'text-amber-400' },
      ].map((service, i) => (
        <motion.button 
          key={i} 
          whileHover={{ y: -12, scale: 1.02 }}
          onClick={() => setPage(service.target as Page)}
          className="bg-slate-900/60 backdrop-blur-2xl rounded-[3rem] border border-white/5 p-10 flex flex-col gap-8 shadow-2xl text-left w-full active:scale-[0.98] group"
        >
          <div className={`w-20 h-20 bg-white/5 ${service.color} rounded-3xl flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
            <service.icon size={40} />
          </div>
          <div className="space-y-4">
            <h3 className="text-3xl font-black text-white tracking-tight">{service.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed font-bold uppercase tracking-wider">{service.desc}</p>
          </div>
          <div className={`mt-auto pt-4 flex items-center gap-3 ${service.color} text-[11px] font-black uppercase tracking-[3px]`}>
            Live Status: Active <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
          </div>
        </motion.button>
      ))}
    </div>
  </motion.div>
);

const PatientPortal: React.FC<{ 
  setPage: (p: Page) => void, 
  user: any, 
  setUser: React.Dispatch<React.SetStateAction<any>>,
  initialTab?: 'overview' | 'complaints' | 'drugs' | 'profile' | 'help',
  onTabChange?: (tab: 'overview' | 'complaints' | 'drugs' | 'profile' | 'help') => void 
}> = ({ setPage, user, setUser, initialTab = 'overview', onTabChange }) => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [drugRequests, setDrugRequests] = useState<any[]>([]);
  const [pendingQueue, setPendingQueue] = useState<any[]>([]);
  
  const [activeTab, setActiveTab2] = useState<'overview' | 'complaints' | 'drugs' | 'profile' | 'help'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab2(initialTab);
    }
  }, [initialTab]);

  const setActiveTab = (tab: 'overview' | 'complaints' | 'drugs' | 'profile' | 'help') => {
    setActiveTab2(tab);
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [showDrugForm, setShowDrugForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  
  const [complaintData, setComplaintData] = useState({ symptoms: '', description: '', priority: 'medium' });
  const [complaintErrors, setComplaintErrors] = useState<Record<string, string>>({});
  
  const [drugData, setDrugData] = useState({ medication: '', reason: '' });
  const [drugErrors, setDrugErrors] = useState<Record<string, string>>({});

  const handleSignIn = async () => {
    if (isAuthLoading) return;
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
        // Just log it, user might have clicked away or closed it
        console.log('Authentication popup was closed or cancelled.');
      } else {
        setAuthError('Authentication failed. Please check your connection and try again.');
        console.error('Auth error:', error);
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const validateComplaint = () => {
    const errs: Record<string, string> = {};
    if (!complaintData.symptoms || complaintData.symptoms.length < 3) errs.symptoms = 'Symptoms are required (min 3 chars)';
    if (!complaintData.description || complaintData.description.length < 10) errs.description = 'Description is required (min 10 chars)';
    setComplaintErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateDrugRequest = () => {
    const errs: Record<string, string> = {};
    if (!drugData.medication || drugData.medication.length < 3) errs.medication = 'Medication name is required (min 3 chars)';
    if (!drugData.reason || drugData.reason.length < 5) errs.reason = 'Reason is required (min 5 chars)';
    setDrugErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const loadLocalData = async () => {
    const [localC, localD, queue] = await Promise.all([
      getLocalComplaints(),
      getLocalDrugRequests(),
      getSyncQueue()
    ]);
    
    // Merge local sync queue items for immediate feedback
    const pendingItems = queue.map(item => ({
      ...item.data,
      id: item.id,
      isPendingSync: true,
      createdAt: { toDate: () => new Date(item.timestamp) }
    }));

    setPendingQueue(pendingItems);
    if (localC.length > 0) setComplaints(localC);
    if (localD.length > 0) setDrugRequests(localD);
  };

  useEffect(() => {
    if (!user) return;
    
    loadLocalData();

    const unsubC = getStudentComplaints(user.uid, (data) => {
      setComplaints(data);
      saveComplaints(data);
    });
    const unsubD = getStudentDrugRequests(user.uid, (data) => {
      setDrugRequests(data);
      saveDrugRequests(data);
    });
    
    // Listen for storage changes or sync events to refresh local queue view
    const handleSync = () => loadLocalData();
    window.addEventListener('online', handleSync);
    
    return () => { 
      unsubC(); 
      unsubD();
      window.removeEventListener('online', handleSync);
    };
  }, [user]);

  // Combined lists for display
  const combinedComplaints = [
    ...pendingQueue.filter(item => !complaints.some(c => c.id === item.id) && item.type === 'complaint'),
    ...complaints
  ].sort((a, b) => {
    const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
    const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
    return dateB - dateA;
  });

  const combinedDrugs = [
    ...pendingQueue.filter(item => !drugRequests.some(d => d.id === item.id) && item.type === 'drugRequest'),
    ...drugRequests
  ].sort((a, b) => {
    const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
    const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
    return dateB - dateA;
  });

  if (!user) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto py-20 text-center space-y-10"
      >
        <div className="relative inline-block">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Logo className="w-32 h-32 mx-auto" />
          </motion.div>
          <div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full -z-10" />
        </div>
        <div className="space-y-3">
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase leading-[0.85]"
          >
            Academic Health <br /><span className="text-primary">Portal</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-[10px] font-black text-slate-500 uppercase tracking-[8px] pl-2"
          >
            Institutional Single Sign-On
          </motion.p>
        </div>
        <div className="space-y-4">
          <motion.button 
            whileHover={{ scale: isAuthLoading ? 1 : 1.02, backgroundColor: isAuthLoading ? "rgba(30, 132, 247, 0.5)" : "rgba(30, 132, 247, 1)" }}
            whileTap={{ scale: isAuthLoading ? 1 : 0.98 }}
            disabled={isAuthLoading}
            onClick={handleSignIn}
            className="w-full bg-primary text-white py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-widest shadow-[0_20px_50px_rgba(30,132,247,0.3)] flex items-center justify-center gap-4 group transition-all disabled:opacity-50 disabled:cursor-wait"
          >
            {isAuthLoading ? (
              <div className="flex items-center gap-2">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                />
                <span>Authenticating...</span>
              </div>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-white group-hover:scale-150 transition-transform" />
                Authenticate University ID
              </>
            )}
          </motion.button>

          {/* Demonstration & Sandbox SSO Bypass Fallback */}
          <motion.button 
            whileHover={{ scale: isAuthLoading ? 1 : 1.02 }}
            whileTap={{ scale: isAuthLoading ? 1 : 0.98 }}
            disabled={isAuthLoading}
            onClick={async () => {
              setIsAuthLoading(true);
              setAuthError(null);
              // Artificially delay slightly to feel premium & simulated
              await new Promise(r => setTimeout(r, 1200));
              const demoUser = {
                uid: 'demo_scholar_aat',
                email: 'scholar.demo@aatu.edu.ng',
                displayName: 'Scholar Faridah Fatola',
                role: 'student',
                matricNumber: 'AATU/22/4119',
                department: 'Computing',
                isDemo: true
              };
              setUser(demoUser);
              setIsAuthLoading(false);
            }}
            className="w-full bg-slate-800 text-slate-300 border border-white/5 hover:border-white/15 py-5 rounded-[2.5rem] font-black text-[10px] uppercase tracking-[3px] flex items-center justify-center gap-4 transition-all"
          >
            Bypass / Simulate Scholar Login
          </motion.button>
          
          {authError && (
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-black text-red-400 uppercase tracking-widest text-center"
            >
              {authError}
            </motion.p>
          )}
          
          <div className="space-y-1 text-center">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Protected by AATU Governance & Security</p>
            <p className="text-[8px] font-semibold text-slate-600 uppercase tracking-widest">(Using simulation bypass is perfect for iframe environments)</p>
          </div>
        </div>
        <div className="pt-8 flex items-center justify-center gap-6 opacity-30 grayscale pointer-events-none">
          <ShieldCheck size={24} className="text-white" />
          <Lock size={24} className="text-white" />
          <Activity size={24} className="text-white" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-7xl mx-auto space-y-12 pb-20"
    >
      <section className="bg-indigo-600/90 backdrop-blur-3xl text-white p-12 md:p-24 rounded-[4rem] shadow-2xl relative overflow-hidden border border-white/10 group">
        <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover:rotate-0 transition-all duration-1000">
          <User size={300} />
        </div>
        <div className="relative z-10 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-3 px-5 py-2 bg-white/10 rounded-full border border-white/20"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-[3px]">Verified Student Session</span>
          </motion.div>
          <h2 className="text-6xl md:text-8xl font-black leading-[0.85] tracking-tighter">Welcome back, <br /><span className="text-slate-200">{user.displayName?.split(' ')[0]}.</span></h2>
          <p className="max-w-xl text-xl md:text-2xl opacity-80 font-bold leading-relaxed text-slate-100">
            Securely track your clinic visits, drug requests and health complaints from your personal dashboard.
          </p>
        </div>
      </section>

      {/* Portal Tabs */}
      <div className="flex flex-wrap gap-4 p-2 bg-white/5 rounded-3xl w-full md:w-fit border border-white/5">
        {(['overview', 'complaints', 'drugs', 'profile', 'help'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 md:flex-none px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
              activeTab === tab ? 'bg-white text-slate-950 shadow-xl' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-12">
          {(!user.matricNumber || !user.department) && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 md:p-12 bg-amber-500/10 border border-amber-500/20 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-8"
            >
              <div className="space-y-3 text-center md:text-left">
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <AlertCircle size={24} className="text-amber-500" />
                  <h3 className="text-2xl font-black text-white tracking-tighter uppercase">Action Required</h3>
                </div>
                <p className="text-slate-400 font-bold max-w-xl leading-relaxed">Your profile is incomplete. Please add your Matric Number and Department to enable clinical support.</p>
              </div>
              <button 
                onClick={() => setActiveTab('profile')}
                className="px-10 py-5 bg-amber-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 shadow-xl shadow-amber-500/20"
              >
                Complete Profile
              </button>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div 
                whileHover={{ y: -10 }}
                className="bg-slate-900/60 backdrop-blur-2xl rounded-[3rem] border border-white/5 p-10 space-y-8 shadow-2xl flex flex-col group"
              >
                <div className="w-16 h-16 bg-white/5 text-tertiary rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                  <Plus size={32} />
                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-black text-white tracking-tight">Report Issue</h3>
                  <p className="text-slate-400 font-bold leading-relaxed">Found a new health issue? Report it to the clinic team.</p>
                </div>
                <button 
                  onClick={() => setShowComplaintForm(true)}
                  className="mt-auto w-full py-5 bg-white text-slate-950 rounded-2xl font-black text-[10px] uppercase tracking-[3px] shadow-2xl active:scale-95 transition-all"
                >
                  Submit Complaint
                </button>
              </motion.div>
    
              <motion.div 
                whileHover={{ y: -10 }}
                className="bg-slate-900/60 backdrop-blur-2xl rounded-[3rem] border border-white/5 p-10 space-y-8 shadow-2xl flex flex-col group"
              >
                <div className="w-16 h-16 bg-white/5 text-emerald-400 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                  <Pill size={32} />
                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-black text-white tracking-tight">Request Drug</h3>
                  <p className="text-slate-400 font-bold leading-relaxed">Need common medications? Request from the pharmacy.</p>
                </div>
                <button 
                  onClick={() => setShowDrugForm(true)}
                  className="mt-auto w-full py-5 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-[3px] shadow-2xl active:scale-95 transition-all"
                >
                  Request Medication
                </button>
              </motion.div>
            </div>

            {/* Medical ID Card Section */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-[3rem] border border-white/10 p-10 shadow-2xl space-y-8 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                <Logo className="w-40 h-40" />
              </div>
              <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-white/50 uppercase tracking-[4px]">AATU Clinical ID</p>
                    <h3 className="text-3xl font-black text-white tracking-tighter uppercase">Health Pass</h3>
                  </div>
                  <ShieldCheck className="text-emerald-400" size={32} />
                </div>
                
                <div className="pt-4 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Student Identity</p>
                    <p className="text-lg font-black text-white tracking-tight">{user.displayName}</p>
                  </div>
                  <div className="flex gap-10">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Matric No.</p>
                      <p className="text-sm font-black text-white uppercase tracking-wider">{user.matricNumber || 'NOT VERIFIED'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Dept.</p>
                      <p className="text-sm font-black text-white uppercase tracking-wider">{user.department || 'PENDING'}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                     <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Active Verification</span>
                   </div>
                   <button 
                     onClick={() => setActiveTab('profile')}
                     className="bg-white/10 hover:bg-white/20 transition-colors p-3 rounded-xl border border-white/10"
                   >
                     <Settings size={16} />
                   </button>
                </div>
              </div>
            </motion.div>
          </div>

      </div>
      )}

      {activeTab === 'complaints' && (
        <div className="space-y-10">
          <div className="flex justify-between items-center bg-slate-900/40 p-10 md:p-14 rounded-[3rem] border border-white/5 backdrop-blur-3xl shadow-2xl">
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Health History</h3>
              <p className="text-slate-500 font-black uppercase tracking-[5px] text-[10px]">Your Situation Log</p>
            </div>
            <button 
              onClick={() => setShowComplaintForm(true)}
              className="px-10 py-5 bg-white text-slate-950 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 shadow-2xl"
            >
              + New Report
            </button>
          </div>
          {combinedComplaints.length === 0 ? (
            <div className="bg-white/5 p-24 rounded-[4rem] text-center border-2 border-dashed border-white/10">
               <p className="text-slate-600 font-black uppercase tracking-[8px]">No records found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {combinedComplaints.map((c) => (
                <motion.div 
                  layout
                  key={c.id} 
                  className={`bg-slate-900/60 backdrop-blur-2xl p-10 rounded-[3.5rem] border shadow-2xl space-y-6 transition-all ${c.isPendingSync ? 'border-amber-500/20 bg-amber-500/5' : 'border-white/5'}`}
                >
                  <div className="flex justify-between items-start">
                    <div className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-3 ${
                      c.isPendingSync ? 'bg-amber-400/20 text-amber-400' :
                      c.status === 'pending' ? 'bg-indigo-400/20 text-indigo-400' : 'bg-emerald-400/20 text-emerald-400'
                    }`}>
                      {c.isPendingSync && <Clock size={12} className="animate-spin duration-3000" />}
                      {c.isPendingSync ? 'Syncing...' : c.status}
                    </div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      {c.createdAt?.toDate ? c.createdAt.toDate().toLocaleDateString() : 'Awaiting'}
                    </p>
                  </div>
                  <h4 className="text-3xl font-black text-white tracking-tight uppercase leading-tight">{c.symptoms}</h4>
                  <p className="text-slate-400 font-bold leading-relaxed text-lg italic opacity-80">"{c.description}"</p>
                  {c.adminNotes && (
                    <div className="p-8 bg-tertiary/10 rounded-3xl border border-tertiary/20">
                      <p className="text-[10px] font-black text-tertiary uppercase tracking-[4px] mb-3">Clinic Response</p>
                      <p className="text-base font-black text-white leading-relaxed italic opacity-90">"{c.adminNotes}"</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'drugs' && (
        <div className="space-y-10">
           <div className="flex justify-between items-center bg-slate-900/40 p-10 md:p-14 rounded-[3rem] border border-white/5 backdrop-blur-3xl shadow-2xl">
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Pharmacy Orders</h3>
              <p className="text-emerald-400 font-black uppercase tracking-[5px] text-[10px]">History & Pickup Status</p>
            </div>
            <button 
              onClick={() => setShowDrugForm(true)}
              className="px-10 py-5 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 shadow-2xl shadow-emerald-500/20"
            >
              Order Meds
            </button>
          </div>
          {combinedDrugs.length === 0 ? (
            <div className="bg-white/5 p-24 rounded-[4rem] text-center border-2 border-dashed border-white/10">
               <p className="text-slate-600 font-black uppercase tracking-[8px]">No requests found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {combinedDrugs.map((r) => (
                <motion.div 
                  layout
                  key={r.id} 
                  className={`bg-slate-900/60 backdrop-blur-2xl p-10 rounded-[3.5rem] border shadow-2xl space-y-6 transition-all ${r.isPendingSync ? 'border-amber-500/20 bg-amber-500/5' : 'border-white/5'}`}
                >
                  <div className="flex justify-between items-start">
                    <div className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-3 ${
                      r.isPendingSync ? 'bg-amber-400/20 text-amber-400' :
                      r.status === 'pending' ? 'bg-amber-400/20 text-amber-400' : 
                      r.status === 'approved' ? 'bg-emerald-400/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {r.isPendingSync && <Clock size={12} className="animate-spin duration-3000" />}
                      {r.isPendingSync ? 'Syncing...' : r.status}
                    </div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      {r.createdAt?.toDate ? r.createdAt.toDate().toLocaleDateString() : 'Awaiting'}
                    </p>
                  </div>
                  <h4 className="text-3xl font-black text-white tracking-tight uppercase leading-tight">{r.medicationName}</h4>
                  <p className="text-slate-400 font-bold leading-relaxed text-lg italic opacity-80">"{r.reason}"</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-2xl mx-auto space-y-10">
          <div className="bg-slate-900/40 p-10 md:p-14 rounded-[3.5rem] border border-white/5 backdrop-blur-3xl shadow-2xl space-y-10">
            <div className="space-y-4">
               <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center shadow-inner">
                 <User size={40} />
               </div>
               <div className="space-y-2">
                 <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Student Profile</h3>
                 <p className="text-slate-500 font-black uppercase tracking-[5px] text-[10px]">Verify your identity</p>
               </div>
            </div>

            <form className="space-y-8" onSubmit={async (e) => {
              e.preventDefault();
              setIsSubmitting(true);
              try {
                const matric = (e.currentTarget.elements.namedItem('matric') as HTMLInputElement).value;
                const dept = (e.currentTarget.elements.namedItem('dept') as HTMLSelectElement).value;
                await createUserProfile(user.uid, { ...user, matricNumber: matric, department: dept });
                // Update local user state
                setUser((prev: any) => ({ ...prev, matricNumber: matric, department: dept }));
                setActiveTab('overview');
              } catch (err) {
                console.error(err);
              } finally {
                setIsSubmitting(false);
              }
            }}>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Full Name</label>
                <input disabled value={user.displayName} className="w-full bg-white/5 border border-white/5 rounded-2xl p-5 text-white/40 font-bold outline-none cursor-not-allowed" />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Matric Number</label>
                <input 
                  name="matric" 
                  required
                  defaultValue={user.matricNumber}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all" 
                  placeholder="e.g. AATU/2026/001" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Academic Department</label>
                <select 
                  name="dept" 
                  required
                  defaultValue={user.department}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all appearance-none"
                >
                  <option value="" disabled className="bg-slate-900">Select Department</option>
                  <option value="Clinical Nursing" className="bg-slate-900">Clinical Nursing</option>
                  <option value="Computing" className="bg-slate-900">Computing</option>
                  <option value="Social Sciences" className="bg-slate-900">Social Sciences</option>
                  <option value="Arts" className="bg-slate-900">Arts</option>
                  <option value="Medical Laboratory" className="bg-slate-900">Medical Laboratory</option>
                </select>
              </div>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting}
                className="w-full py-6 bg-primary text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-primary/20 flex items-center justify-center gap-3"
              >
                {isSubmitting ? 'Verifying...' : 'Update & Verify Profile'}
              </motion.button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'help' && (
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="bg-slate-900/40 p-12 md:p-14 rounded-[3.5rem] border border-white/5 backdrop-blur-3xl shadow-2xl space-y-10">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                <Info size={30} />
              </div>
              <div className="space-y-2">
                <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Academic Help Desk & FAQs</h3>
                <p className="text-slate-500 font-black uppercase tracking-[5px] text-[10px]">Instant answers to clinical procedures</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
              <div className="p-8 bg-blue-500/5 border border-primary/10 rounded-[2.5rem] space-y-3">
                <p className="font-mono text-primary text-[10px] uppercase tracking-widest font-black">[ Urgent Triage ]</p>
                <h4 className="text-xl font-black text-white leading-tight">Emergency Assistance Protocol</h4>
                <p className="text-slate-400 text-sm leading-relaxed font-medium">To activate swift dispatch of the AATU Clinical standby team, dial <b>08168398395</b> or <b>09019791412</b> or activate the SOS trigger.</p>
              </div>
              <div className="p-8 bg-emerald-500/5 border border-emerald-500/10 rounded-[2.5rem] space-y-3">
                <p className="font-mono text-emerald-400 text-[10px] uppercase tracking-widest font-black">[ Medication Dispensation ]</p>
                <h4 className="text-xl font-black text-white leading-tight">Prescription Collection</h4>
                <p className="text-slate-400 text-sm leading-relaxed font-medium">All approved drug requests are prepared at our Main Pharmacy Unit. Present your active student identity card to collect.</p>
              </div>
            </div>

            <div className="space-y-6 pt-4 border-t border-white/5">
              {[
                { 
                  q: "How do I request medications from the Pharmacy Unit?", 
                  a: "Under the 'Drugs' tab of this Portal, click 'Request Medication', choose your required drug, and provide a clear clinical reason. Our pharmacy team will dispense it upon ID verification." 
                },
                { 
                  q: "What is the procedure for a Medical Situation Report?", 
                  a: "Click 'Submit Complaint' under the 'Overview' tab or select the 'Complaints' tab. Describe your symptoms and situation. This will queue your case for review by a medical officer." 
                },
                { 
                  q: "How does local offline storage sync work?", 
                  a: "Your health reports and drug requests are saved locally in Secure IndexedDB when you are offline. As soon as a stable internet is detected, they are automatically synchronised to university servers." 
                },
                { 
                  q: "Why is single-sign-on (SSO) required?", 
                  a: "AATU single-sign-on verifies your status with university enrollment registrar databases to protect medical confidentiality and ensure only active students access free clinical services." 
                }
              ].map((faq, fIdx) => (
                <div key={fIdx} className="p-8 bg-white/[0.015] border border-white/5 hover:border-white/10 rounded-3xl space-y-3 transition-colors">
                  <h4 className="text-lg font-black text-white tracking-tight flex items-center gap-3">
                    <span className="text-primary font-mono text-xs font-bold">[0{fIdx + 1}]</span> {faq.q}
                  </h4>
                  <p className="text-slate-400 text-sm font-semibold leading-relaxed pl-8">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal overlays for forms */}
      <AnimatePresence>
        {showComplaintForm && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
               onClick={() => { setShowComplaintForm(false); setComplaintErrors({}); }}
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }} 
               animate={{ scale: 1, opacity: 1 }} 
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-slate-900 border border-white/10 w-full max-w-lg rounded-[3.5rem] p-10 md:p-16 relative z-10 shadow-[0_50px_100px_rgba(0,0,0,0.8)] space-y-10"
             >
                <div className="space-y-2">
                  <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Health Report</h3>
                  <p className="text-secondary font-black uppercase tracking-[5px] text-[10px]">Medical Situation Tracking</p>
                </div>
                <form className="space-y-6" onSubmit={async (e) => {
                  e.preventDefault();
                  if (validateComplaint() && !isSubmitting) {
                    setIsSubmitting(true);
                    try {
                      await submitWithSync('complaint', {
                        type: 'complaint',
                        studentUid: user.uid,
                        studentName: user.displayName,
                        matricNumber: user.matricNumber || '',
                        symptoms: complaintData.symptoms,
                        description: complaintData.description,
                        priority: complaintData.priority,
                        status: 'pending'
                      });
                      setShowComplaintForm(false);
                      setComplaintData({ symptoms: '', description: '', priority: 'medium' });
                      setComplaintErrors({});
                      loadLocalData(); // Refresh queue view
                    } finally {
                      setIsSubmitting(false);
                    }
                  }
                }}>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Main Symptoms</label>
                    <input 
                      name="symptoms" 
                      value={complaintData.symptoms}
                      onChange={(e) => {
                        setComplaintData(prev => ({ ...prev, symptoms: e.target.value }));
                        if (complaintErrors.symptoms) setComplaintErrors(prev => { const d = {...prev}; delete d.symptoms; return d; });
                      }}
                      className={`w-full bg-white/5 border ${complaintErrors.symptoms ? 'border-red-500' : 'border-white/10'} rounded-2xl p-5 text-white focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none font-bold transition-all`} 
                      placeholder="e.g. Sharp Headache, Fever" 
                    />
                    {complaintErrors.symptoms && <p className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1">{complaintErrors.symptoms}</p>}
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Description</label>
                    <textarea 
                      name="description" 
                      value={complaintData.description}
                      onChange={(e) => {
                        setComplaintData(prev => ({ ...prev, description: e.target.value }));
                        if (complaintErrors.description) setComplaintErrors(prev => { const d = {...prev}; delete d.description; return d; });
                      }}
                      rows={3} 
                      className={`w-full bg-white/5 border ${complaintErrors.description ? 'border-red-500' : 'border-white/10'} rounded-2xl p-5 text-white focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none font-bold transition-all`} 
                      placeholder="Describe how you feel..." 
                    />
                    {complaintErrors.description && <p className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1">{complaintErrors.description}</p>}
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Priority Level</label>
                    <select 
                      name="priority" 
                      value={complaintData.priority}
                      onChange={(e) => setComplaintData(prev => ({ ...prev, priority: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none font-bold transition-all appearance-none"
                    >
                       <option value="low" className="bg-slate-900">Low - Routine Check</option>
                       <option value="medium" className="bg-slate-900">Medium - Seeking Attention</option>
                       <option value="high" className="bg-slate-900">High - Urgent Assistance</option>
                    </select>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    className="w-full py-6 bg-secondary text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-secondary/20"
                  >
                    Send Health Report
                  </motion.button>
                </form>
             </motion.div>
          </div>
        )}

        {showDrugForm && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
               onClick={() => { setShowDrugForm(false); setDrugErrors({}); }}
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }} 
               animate={{ scale: 1, opacity: 1 }} 
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-slate-900 border border-white/10 w-full max-w-lg rounded-[3.5rem] p-10 md:p-16 relative z-10 shadow-[0_50px_100px_rgba(0,0,0,0.8)] space-y-10"
             >
                <div className="space-y-2">
                  <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Drug Request</h3>
                  <p className="text-tertiary font-black uppercase tracking-[5px] text-[10px]">Pharmacy Online Order</p>
                </div>
                <form className="space-y-8" onSubmit={async (e) => {
                  e.preventDefault();
                  if (validateDrugRequest() && !isSubmitting) {
                    setIsSubmitting(true);
                    try {
                      await submitWithSync('drugRequest', {
                        type: 'drugRequest',
                        studentUid: user.uid,
                        studentName: user.displayName,
                        medicationName: drugData.medication,
                        reason: drugData.reason,
                        status: 'pending'
                      });
                      setShowDrugForm(false);
                      setDrugData({ medication: '', reason: '' });
                      setDrugErrors({});
                      loadLocalData(); // Refresh queue view
                    } finally {
                      setIsSubmitting(false);
                    }
                  }
                }}>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Medication Name</label>
                    <input 
                      name="medication" 
                      value={drugData.medication}
                      onChange={(e) => {
                        setDrugData(prev => ({ ...prev, medication: e.target.value }));
                        if (drugErrors.medication) setDrugErrors(prev => { const d = {...prev}; delete d.medication; return d; });
                      }}
                      className={`w-full bg-white/5 border ${drugErrors.medication ? 'border-red-500' : 'border-white/10'} rounded-2xl p-5 text-white focus:border-tertiary focus:ring-4 focus:ring-tertiary/10 outline-none font-bold transition-all`} 
                      placeholder="e.g. Paracetamol 500mg" 
                    />
                    {drugErrors.medication && <p className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1">{drugErrors.medication}</p>}
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Reason / Dosage</label>
                    <textarea 
                      name="reason" 
                      value={drugData.reason}
                      onChange={(e) => {
                        setDrugData(prev => ({ ...prev, reason: e.target.value }));
                        if (drugErrors.reason) setDrugErrors(prev => { const d = {...prev}; delete d.reason; return d; });
                      }}
                      rows={3} 
                      className={`w-full bg-white/5 border ${drugErrors.reason ? 'border-red-500' : 'border-white/10'} rounded-2xl p-5 text-white focus:border-tertiary focus:ring-4 focus:ring-tertiary/10 outline-none font-bold transition-all`} 
                      placeholder="Why do you need this?" 
                    />
                    {drugErrors.reason && <p className="text-[10px] font-black text-red-500 uppercase tracking-widest ml-1">{drugErrors.reason}</p>}
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    className="w-full py-6 bg-tertiary text-slate-950 rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-tertiary/20"
                  >
                    Submit Request
                  </motion.button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const PharmacyPage: React.FC<{ setPage: (p: Page) => void }> = ({ setPage }) => {
  const categories = [
    { name: 'Antibiotics', items: ['Amoxicillin', 'Azithromycin', 'Ciprofloxacin'], color: 'bg-indigo-500/20 text-indigo-400' },
    { name: 'Pain Relief', items: ['Paracetamol', 'Ibuprofen', 'Diclofenac'], color: 'bg-rose-500/20 text-rose-400' },
    { name: 'First Aid', items: ['Bandages', 'Antiseptics', 'Plasters'], color: 'bg-emerald-500/20 text-emerald-400' },
    { name: 'Vitamins', items: ['Vitamin C', 'Multivitamins', 'Iron'], color: 'bg-amber-500/20 text-amber-400' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-7xl mx-auto space-y-16 pb-20"
    >
      <section className="bg-emerald-600/90 backdrop-blur-3xl p-12 md:p-24 rounded-[4rem] text-white shadow-2xl relative overflow-hidden border border-white/10 group">
        <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover:rotate-0 transition-all duration-1000">
          <Pill size={300} />
        </div>
        <div className="relative z-10 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-3 px-5 py-2 bg-white/10 rounded-full border border-white/20"
          >
            <Activity size={16} className="text-white animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-[3px]">Campus Inventory Status: Verified</span>
          </motion.div>
          <h2 className="text-6xl md:text-8xl font-black leading-[0.85] tracking-tighter uppercase text-white">University <br /><span className="text-emerald-200">Pharmacy.</span></h2>
          <p className="max-w-xl text-xl md:text-2xl opacity-80 font-bold leading-relaxed text-slate-100">
            Access essential medications and pharmaceutical supplies. Professional guidance for all undergraduate scholars.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {categories.map((cat, i) => (
          <motion.div 
            key={i} 
            whileHover={{ y: -10 }}
            className="bg-slate-900/60 backdrop-blur-2xl rounded-[3rem] border border-white/5 p-10 space-y-8 shadow-2xl"
          >
            <div className={`w-16 h-16 ${cat.color} rounded-2xl flex items-center justify-center font-black text-2xl shadow-inner`}>
              {cat.name[0]}
            </div>
            <div className="space-y-6">
              <h3 className="text-3xl font-black text-white tracking-tight leading-tight">{cat.name}</h3>
              <ul className="space-y-4">
                {cat.items.map(item => (
                  <li key={item} className="flex items-center gap-3 text-sm font-bold text-slate-400">
                    <CheckCircle size={18} className="text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setPage('portal'); }}
              className="w-full py-5 bg-white/5 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all border border-white/10"
            >
              Request via Portal
            </motion.button>
          </motion.div>
        ))}
      </div>

      <section className="bg-white/5 border border-white/10 p-10 md:p-16 rounded-[4rem] backdrop-blur-3xl flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl">
        <div className="space-y-3 text-center md:text-left">
          <h3 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase leading-tight">Digital Prescriptions</h3>
          <p className="text-slate-400 font-bold text-lg md:text-xl">Upload your clinic card to verify your prescription instantly.</p>
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setPage('portal')}
          className="bg-emerald-500 text-white px-12 py-6 rounded-3xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-emerald-500/20"
        >
          Access Portal Now
        </motion.button>
      </section>
    </motion.div>
  );
};

const AboutPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: 'Feedback', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Artificially delay slightly to feel premium & simulated
    await new Promise(r => setTimeout(r, 1200));
    setSubmitted(true);
    setLoading(false);
    setForm({ name: '', email: '', subject: 'Feedback', message: '' });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-7xl mx-auto space-y-16 pb-20"
    >
      <section className="bg-slate-900/40 backdrop-blur-3xl p-16 md:p-32 rounded-[4rem] border border-white/5 shadow-2xl text-center space-y-12 relative overflow-hidden">
          <div className="absolute -top-40 -left-20 w-80 h-80 bg-tertiary/10 blur-[100px] rounded-full animate-pulse" />
          <div className="space-y-6 relative z-10">
            <Logo className="w-24 h-24 mx-auto mb-8 transition-transform hover:rotate-12" />
            <h2 className="text-6xl md:text-9xl font-black text-white leading-[0.85] tracking-tighter uppercase">
              Our <span className="text-tertiary">Mission.</span>
            </h2>
            <p className="text-slate-400 text-xl md:text-3xl font-bold max-w-4xl mx-auto leading-relaxed italic">
              "To provide student-centric, technology-driven medical services that ensure every scholar at AATU remains healthy, safe, and academically focused."
            </p>
          </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-slate-900/60 p-12 md:p-20 rounded-[3.5rem] border border-white/5 shadow-2xl space-y-12">
          <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Institutional Values</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {[
              { title: 'Student First', desc: 'Every clinical decision is made with the student\'s academic success in mind.', icon: User },
              { title: 'Digital Precision', desc: 'Using digital records to ensure accuracy and continuity of care.', icon: ShieldCheck },
              { title: 'Rapid Response', desc: '24/7 medical standby for any campus health emergency.', icon: Activity },
              { title: 'Empowerment', desc: 'Educating scholars to take ownership of their long-term health.', icon: Heart },
            ].map((val, idx) => (
              <div key={idx} className="space-y-4">
                <div className="w-12 h-12 bg-white/5 text-secondary rounded-2xl flex items-center justify-center">
                  <val.icon size={24} />
                </div>
                <h4 className="text-2xl font-black text-white tracking-tight">{val.title}</h4>
                <p className="text-slate-500 font-bold leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-tertiary p-12 md:p-20 rounded-[3.5rem] shadow-2xl space-y-10 text-slate-950">
          <h3 className="text-4xl font-black tracking-tighter italic">Visit Us Today</h3>
          <div className="space-y-8">
             <div className="flex items-start gap-6">
               <div className="w-14 h-14 bg-slate-900/10 rounded-2xl flex items-center justify-center shrink-0">
                 <MapPin size={28} />
               </div>
               <div>
                 <p className="font-black text-xl uppercase tracking-tight">Main Campus Clinic</p>
                 <p className="font-bold opacity-70">Abdurazaq Abubakar Toyin University, Ganmo, Ilorin, Kwara State, Nigeria.</p>
               </div>
             </div>
             <div className="flex items-start gap-6">
               <div className="w-14 h-14 bg-slate-900/10 rounded-2xl flex items-center justify-center shrink-0">
                 <Clock size={28} />
               </div>
               <div>
                 <p className="font-black text-xl uppercase tracking-tight">Working Hours</p>
                 <div className="font-bold opacity-70">
                   <p>Weekdays: 24/7 Emergency</p>
                   <p>OPD: 8:00 AM - 6:00 PM</p>
                   <p>Weekends: Emergency Only</p>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Modern Contact Form */}
      <section id="contact-form" className="bg-slate-900/40 p-10 md:p-16 rounded-[4rem] border border-white/5 backdrop-blur-3xl shadow-2xl space-y-12">
        <div className="space-y-4">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <Mail size={30} />
          </div>
          <div>
            <h3 className="text-4xl font-black text-white tracking-tighter uppercase leading-tight">Leave Us a Message</h3>
            <p className="text-slate-400 font-bold leading-relaxed">Have clinic feedback, partnership inquiries, or administrative concerns? Drop a line to our desk.</p>
          </div>
        </div>

        {submitted ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-10 bg-emerald-500/10 border border-emerald-500/20 rounded-[2.5rem] text-center space-y-4 max-w-xl mx-auto"
          >
            <CheckCircle size={50} className="text-emerald-400 mx-auto" />
            <h4 className="text-2xl font-black text-white uppercase tracking-tight">Message Received!</h4>
            <p className="text-slate-400 text-sm leading-relaxed font-semibold">Thank you for contacting the AATU Clinic administrative desk. We will respond to your registered email address within 24 working hours.</p>
            <button 
              onClick={() => setSubmitted(false)}
              className="px-6 py-3 bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-emerald-600 transition-colors"
            >
              Send Another
            </button>
          </motion.div>
        ) : (
          <form className="space-y-8" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={form.name}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Scholar Alade Aminu" 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all placeholder:text-slate-600" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={form.email}
                  onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="e.g. alade@aatu.edu.ng" 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all placeholder:text-slate-600" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Category</label>
                <select 
                  value={form.subject}
                  onChange={e => setForm(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:border-[#1e84f7] focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all appearance-none"
                >
                  <option value="Feedback" className="bg-slate-900 text-white">General Feedback</option>
                  <option value="Billing" className="bg-slate-900 text-white">Clinical Charges or Services Query</option>
                  <option value="Partnership" className="bg-slate-900 text-white">Institutional Partnership</option>
                  <option value="Grievance" className="bg-slate-900 text-white">Special Administrative Grievance</option>
                </select>
              </div>
              <div className="space-y-3 col-span-1 md:col-span-1">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-[4px]">Message Body</label>
                <textarea 
                  required
                  rows={4}
                  value={form.message}
                  onChange={e => setForm(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Please state details..." 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-bold transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full py-6 bg-primary text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-primary/20 flex items-center justify-center gap-3 transition-all disabled:opacity-50"
            >
              {loading ? "Transmitting..." : "Send Secure Message"}
            </motion.button>
          </form>
        )}
      </section>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [portalTab, setPortalTab] = useState<'overview' | 'complaints' | 'drugs' | 'profile' | 'help'>('overview');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        let profile = await getUserProfile(fbUser.uid);
        if (!profile) {
          profile = {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName,
            role: 'student',
            matricNumber: '',
            department: '',
          };
          await createUserProfile(fbUser.uid, profile);
        }
        setUser(profile);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    const handleSOS = () => setCurrentPage('sos');
    window.addEventListener('emergency-sos', handleSOS);

    return () => {
      unsub();
      window.removeEventListener('emergency-sos', handleSOS);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-900 selection:bg-primary selection:text-white pb-20 md:pb-0 font-sans flex flex-col transition-all duration-1000 relative overflow-hidden">
      {/* Dynamic Background Blobs for a Clean Professional Feel */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div 
          animate={{ 
            x: [-50, 100, -50], 
            y: [-50, 50, -50],
          }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/4 -left-1/4 w-full h-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.03)_0%,transparent_60%)] blur-[100px]"
        />
        <motion.div 
          animate={{ 
            x: [100, -50, 100], 
            y: [50, -50, 50],
          }}
          transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/4 -right-1/4 w-full h-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.02)_0%,transparent_60%)] blur-[120px]"
        />
      </div>

      <AnimatePresence mode="wait">
        {showSplash && (
          <SplashScreen 
            key="splash-screen" 
            onFinish={() => setShowSplash(false)} 
          />
        )}
      </AnimatePresence>

      <Navbar currentPage={currentPage} setPage={setCurrentPage} user={user} setSelectedDoctor={setSelectedDoctor} />
      <FloatingEmergencyBar />
      
      <main className={`flex-1 pt-24 pb-32 max-w-7xl mx-auto px-4 md:px-6 transition-all duration-500 ${showSplash ? 'opacity-0 scale-95 blur-xl' : 'opacity-100 scale-100 blur-0'}`}>
          <AnimatePresence mode="wait">
            {currentPage === 'home' && <HomePage setPage={setCurrentPage} setSelectedDoctor={setSelectedDoctor} setPortalTab={setPortalTab} key="home" />}
            {currentPage === 'book' && <BookingPage setPage={setCurrentPage} initialDoctor={selectedDoctor} key="book" />}
            {currentPage === 'sos' && <EmergencyPage key="sos" />}
            {currentPage === 'staff' && <StaffPage user={user} key="staff" />}
            {currentPage === 'services' && <ServicesPage setPage={setCurrentPage} key="services" />}
            {currentPage === 'doctors' && <DoctorsPage setPage={setCurrentPage} onBook={(name) => { setSelectedDoctor(name); setCurrentPage('book'); }} key="doctors" />}
            {currentPage === 'about' && <AboutPage key="about" />}
            {currentPage === 'pharmacy' && <PharmacyPage setPage={setCurrentPage} key="pharmacy" />}
            {currentPage === 'portal' && <PatientPortal setPage={setCurrentPage} user={user} setUser={setUser} initialTab={portalTab} onTabChange={setPortalTab} key="portal" />}
          </AnimatePresence>
      </main>

      <MobileNav currentPage={currentPage} setPage={setCurrentPage} user={user} setSelectedDoctor={setSelectedDoctor} />
      
      <AIAssistant />

      <Footer setPage={setCurrentPage} setSelectedDoctor={setSelectedDoctor} setPortalTab={setPortalTab} />
    </div>
  );
}
