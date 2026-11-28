import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { useMusic } from '../context/MusicContext';
import { buildResearch, saveProfile, saveResearch, type LocalProfile, type LocalResearch } from '../lib/local';

export function ProfileGate() {
  const { profile, saveLocalProfile } = useMusic();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');

  if (profile) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !location.trim()) {
      setError('Please add your name and where you are from.');
      return;
    }
    const nextProfile: LocalProfile = { name: name.trim(), location: location.trim(), savedAt: new Date().toISOString() };
    const nextResearch: LocalResearch = buildResearch(nextProfile.location);
    saveProfile(nextProfile);
    saveResearch(nextResearch);
    saveLocalProfile(nextProfile, nextResearch);
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-[#07070b]/96 p-4">
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .35, ease: [0.16, 1, 0.3, 1] }}
        onSubmit={submit}
        className="w-full max-w-md rounded-2xl border border-white/12 bg-[#101016] p-7 shadow-2xl"
      >
        <img src="/logo.svg" alt="Adu" className="h-11 w-11" />
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">First, a quick setup</p>
        <h1 className="mt-2 font-display text-2xl font-black tracking-tight text-white">Let’s build this around you.</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/45">Your answers stay in this browser. Adu uses them to make local playlist and song combinations.</p>

        <label className="mt-6 block">
          <span className="text-xs font-bold text-white/60">What should we call you?</span>
          <input
            autoFocus
            value={name}
            onChange={(event) => { setName(event.target.value); setError(''); }}
            placeholder="Your name"
            className="mt-2 h-11 w-full rounded-xl border border-white/12 bg-black/30 px-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-white/30"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-xs font-bold text-white/60">Where are you from?</span>
          <input
            value={location}
            onChange={(event) => { setLocation(event.target.value); setError(''); }}
            placeholder="City, country, or anywhere really"
            className="mt-2 h-11 w-full rounded-xl border border-white/12 bg-black/30 px-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-white/30"
          />
        </label>

        {error && <p className="mt-3 text-xs text-[#ff8fa8]">{error}</p>}

        <button type="submit" className="mt-6 h-11 w-full rounded-xl bg-white text-xs font-black text-black transition hover:bg-white/90">
          Save and start listening
        </button>
        <p className="mt-3 text-center text-[10px] uppercase tracking-[0.14em] text-white/25">Saved in local storage on this device</p>
      </motion.form>
    </div>
  );
}
