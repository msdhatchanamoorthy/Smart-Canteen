import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, ShoppingCart, AlertTriangle, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import axios from 'axios';

// ─── Simple NLP parser ───────────────────────────────────────────────────────
// Parses: "order 2 dosa and 1 coffee" → [{ name: 'dosa', qty: 2 }, { name: 'coffee', qty: 1 }]
const NUMBER_WORDS = {
    one: 1, two: 2, three: 3, four: 4, five: 5,
    six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

const parseVoiceOrder = (transcript) => {
    const text = transcript.toLowerCase().trim();
    const items = [];

    // Split by "and", comma, "also", "plus"
    const segments = text.split(/\band\b|\bplus\b|\balso\b|,/);

    segments.forEach(seg => {
        seg = seg.trim().replace(/^(order|add|get|give me|i want|i'd like)\s+/i, '');
        if (!seg) return;

        // Match: "<qty> <item>" or "<item>"
        let qty = 1;
        let name = seg;

        const numMatch = seg.match(/^(\d+)\s+(.+)$/);
        const wordMatch = seg.match(/^(one|two|three|four|five|six|seven|eight|nine|ten)\s+(.+)$/i);

        if (numMatch) {
            qty = parseInt(numMatch[1]);
            name = numMatch[2].trim();
        } else if (wordMatch) {
            qty = NUMBER_WORDS[wordMatch[1].toLowerCase()] || 1;
            name = wordMatch[2].trim();
        }

        if (name) items.push({ name, qty });
    });

    return items;
};

// Match parsed items against actual menu items (fuzzy)
const matchMenuItems = (parsed, menuItems) => {
    const matched = [];
    const unmatched = [];

    parsed.forEach(({ name, qty }) => {
        const lower = name.toLowerCase().replace(/s$/, ''); // naive singular
        const found = menuItems.find(m =>
            m.name.toLowerCase().includes(lower) ||
            lower.includes(m.name.toLowerCase().replace(/s$/, ''))
        );

        if (found) matched.push({ item: found, qty });
        else unmatched.push(name);
    });

    return { matched, unmatched };
};

// ─── VoiceOrder Component ─────────────────────────────────────────────────────
const VoiceOrder = ({ menuItems = [] }) => {
    const { addToCart } = useCart();
    const [open, setOpen] = useState(false);
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [status, setStatus] = useState('idle'); // idle | listening | processing | done | error
    const [results, setResults] = useState(null);   // { matched, unmatched }
    const [errorMsg, setErrorMsg] = useState('');
    const recognitionRef = useRef(null);

    const supported = typeof window !== 'undefined' &&
        ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

    const startListening = useCallback(() => {
        if (!supported) { setErrorMsg('Speech recognition is not supported in your browser.'); setStatus('error'); return; }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const rec = new SpeechRecognition();
        rec.lang = 'en-IN';
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        rec.onstart = () => { setStatus('listening'); setListening(true); setTranscript(''); setResults(null); };
        rec.onresult = (e) => {
            const t = Array.from(e.results).map(r => r[0].transcript).join('');
            setTranscript(t);
        };
        rec.onend = () => { setListening(false); };
        rec.onerror = (e) => {
            setListening(false);
            if (e.error === 'no-speech') { setStatus('idle'); setTranscript(''); }
            else { setErrorMsg(`Mic error: ${e.error}`); setStatus('error'); }
        };

        recognitionRef.current = rec;
        rec.start();
    }, [supported]);

    const stopListening = useCallback(() => {
        recognitionRef.current?.stop();
        setListening(false);
    }, []);

    // Process transcript when listening ends
    useEffect(() => {
        if (!listening && transcript && status === 'listening') {
            setStatus('processing');
            const parsed = parseVoiceOrder(transcript);
            const { matched, unmatched } = matchMenuItems(parsed, menuItems);
            setResults({ matched, unmatched });
            setStatus('done');
        }
    }, [listening, transcript]);

    const addAllToCart = () => {
        if (!results?.matched?.length) return;
        results.matched.forEach(({ item, qty }) => addToCart(item, qty));
        // Play confirm sound
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            [523, 659, 784].forEach((f, i) => {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.connect(g); g.connect(ctx.destination);
                o.frequency.value = f;
                g.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.1);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.15);
                o.start(ctx.currentTime + i * 0.1);
                o.stop(ctx.currentTime + i * 0.1 + 0.15);
            });
        } catch { }
        setOpen(false);
        setTranscript('');
        setResults(null);
        setStatus('idle');
    };

    const reset = () => { setTranscript(''); setResults(null); setStatus('idle'); setErrorMsg(''); };

    if (!supported) return null;

    return (
        <>
            {/* Trigger FAB */}
            <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => setOpen(true)}
                title="AI Voice Order"
                className="fixed bottom-24 right-5 z-40 w-14 h-14 bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-full shadow-xl flex items-center justify-center md:bottom-8"
            >
                <Mic className="h-6 w-6" />
            </motion.button>

            {/* Modal */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
                        onClick={() => setOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 50, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-5 flex justify-between items-center">
                                <div>
                                    <h2 className="text-white font-bold text-lg">🤖 AI Voice Order</h2>
                                    <p className="text-violet-200 text-xs mt-0.5">Say: "2 dosa and 1 coffee"</p>
                                </div>
                                <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white transition">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                {/* Mic Button */}
                                <div className="flex justify-center">
                                    <motion.button
                                        whileTap={{ scale: 0.92 }}
                                        onClick={listening ? stopListening : startListening}
                                        className={`relative w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-all ${listening
                                                ? 'bg-red-500 hover:bg-red-600'
                                                : 'bg-gradient-to-br from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700'
                                            }`}
                                    >
                                        {/* Pulse rings when listening */}
                                        {listening && (
                                            <>
                                                <motion.span
                                                    className="absolute inset-0 rounded-full bg-red-400 opacity-40"
                                                    animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                />
                                                <motion.span
                                                    className="absolute inset-0 rounded-full bg-red-400 opacity-20"
                                                    animate={{ scale: [1, 1.8, 1], opacity: [0.2, 0, 0.2] }}
                                                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                                                />
                                            </>
                                        )}
                                        {listening
                                            ? <MicOff className="h-9 w-9 text-white relative z-10" />
                                            : <Mic className="h-9 w-9 text-white relative z-10" />
                                        }
                                    </motion.button>
                                </div>

                                {/* Status label */}
                                <div className="text-center">
                                    {status === 'idle' && <p className="text-gray-500 text-sm">Tap the mic and speak your order</p>}
                                    {status === 'listening' && <p className="text-red-500 text-sm font-semibold animate-pulse">🔴 Listening...</p>}
                                    {status === 'processing' && <p className="text-indigo-500 text-sm font-semibold">Processing...</p>}
                                    {status === 'error' && <p className="text-red-600 text-sm flex items-center justify-center gap-1"><AlertTriangle className="h-4 w-4" />{errorMsg}</p>}
                                </div>

                                {/* Transcript bubble */}
                                <AnimatePresence>
                                    {transcript && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="bg-gray-50 rounded-2xl px-4 py-3 border border-gray-200"
                                        >
                                            <p className="text-xs text-gray-400 mb-1">You said:</p>
                                            <p className="text-sm text-gray-800 font-medium italic">"{transcript}"</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Results */}
                                <AnimatePresence>
                                    {results && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="space-y-3"
                                        >
                                            {results.matched.length > 0 && (
                                                <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
                                                    <p className="text-xs text-green-700 font-bold mb-2">✅ Found in menu:</p>
                                                    <div className="space-y-1.5">
                                                        {results.matched.map(({ item, qty }) => (
                                                            <div key={item._id} className="flex justify-between items-center text-sm">
                                                                <span className="text-gray-800 font-medium">{qty}× {item.name}</span>
                                                                <span className="text-green-700 font-semibold">₹{item.price * qty}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {results.unmatched.length > 0 && (
                                                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
                                                    <p className="text-xs text-amber-700 font-semibold mb-1">⚠️ Not found:</p>
                                                    <p className="text-sm text-amber-600">{results.unmatched.join(', ')}</p>
                                                </div>
                                            )}

                                            {results.matched.length === 0 && (
                                                <div className="bg-red-50 border border-red-200 rounded-2xl p-3 text-center">
                                                    <p className="text-sm text-red-600">Couldn't match anything. Try again.</p>
                                                </div>
                                            )}

                                            {/* Actions */}
                                            <div className="flex gap-3">
                                                <button onClick={reset} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">
                                                    Try Again
                                                </button>
                                                {results.matched.length > 0 && (
                                                    <motion.button
                                                        whileTap={{ scale: 0.96 }}
                                                        onClick={addAllToCart}
                                                        className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                                                    >
                                                        <ShoppingCart className="h-4 w-4" /> Add to Cart
                                                    </motion.button>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Example phrases */}
                                {status === 'idle' && (
                                    <div className="grid grid-cols-2 gap-2 pt-2">
                                        {[
                                            '2 dosa and 1 coffee',
                                            'one samosa',
                                            '3 idli and 2 chai',
                                            'burger and fries',
                                        ].map(ex => (
                                            <button
                                                key={ex}
                                                onClick={() => { setTranscript(ex); setStatus('done'); const p = parseVoiceOrder(ex); setResults(matchMenuItems(p, menuItems)); }}
                                                className="text-xs bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 text-gray-600 px-3 py-2 rounded-xl text-left transition"
                                            >
                                                "{ex}"
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default VoiceOrder;
