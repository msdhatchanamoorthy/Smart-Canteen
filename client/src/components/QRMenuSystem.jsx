import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, Download, Share2, X, ExternalLink } from 'lucide-react';

// ─── QR Menu Scan System ──────────────────────────────────────────────────────
// Generates a QR code linking to this canteen's /menu page.
// Uses the free qrserver.com API — no npm package needed on the frontend.

const QRMenuSystem = () => {
    const [open, setOpen] = useState(false);
    const [menuUrl, setMenuUrl] = useState('');
    const [qrUrl, setQrUrl] = useState('');
    const [tableId, setTableId] = useState('entrance');

    useEffect(() => {
        // Build the menu URL: current origin + /menu + optional table param
        const base = `${window.location.origin}/menu`;
        const url = tableId ? `${base}?table=${tableId}` : base;
        setMenuUrl(url);
        setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}&color=6366f1&bgcolor=ffffff&qzone=2&format=png`);
    }, [tableId]);

    const handleDownload = () => {
        const a = document.createElement('a');
        a.href = qrUrl;
        a.download = `canteen-menu-qr-${tableId}.png`;
        a.target = '_blank';
        a.click();
    };

    const handleShare = async () => {
        if (navigator.share) {
            await navigator.share({ title: 'Smart Canteen Menu', url: menuUrl });
        } else {
            await navigator.clipboard.writeText(menuUrl);
            alert('Menu link copied to clipboard!');
        }
    };

    const locations = [
        { id: 'entrance', label: '🚪 Entrance' },
        { id: 'table-1', label: '🪑 Table 1' },
        { id: 'table-2', label: '🪑 Table 2' },
        { id: 'table-3', label: '🪑 Table 3' },
        { id: 'outdoor', label: '☀️ Outdoor' },
    ];

    return (
        <>
            {/* Trigger button */}
            <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 shadow-sm transition"
            >
                <QrCode className="h-4 w-4 text-indigo-600" />
                QR Menu
            </motion.button>

            {/* Modal */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.92, y: 20 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 flex justify-between items-center">
                                <div>
                                    <h2 className="text-white font-bold text-lg">📸 QR Menu Scanner</h2>
                                    <p className="text-indigo-200 text-xs mt-0.5">Print & place at canteen</p>
                                </div>
                                <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                {/* Location selector */}
                                <div>
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Location</p>
                                    <div className="flex flex-wrap gap-2">
                                        {locations.map(loc => (
                                            <button
                                                key={loc.id}
                                                onClick={() => setTableId(loc.id)}
                                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${tableId === loc.id
                                                        ? 'bg-indigo-600 text-white'
                                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {loc.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* QR Code */}
                                <div className="flex justify-center">
                                    <div className="bg-white border-2 border-gray-100 rounded-2xl p-4 shadow-inner">
                                        <motion.img
                                            key={qrUrl}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            src={qrUrl}
                                            alt="Menu QR Code"
                                            className="w-48 h-48"
                                        />
                                    </div>
                                </div>

                                {/* URL preview */}
                                <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 flex items-center gap-2">
                                    <ExternalLink className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                    <p className="text-xs text-gray-600 truncate font-mono">{menuUrl}</p>
                                </div>

                                {/* Actions */}
                                <div className="grid grid-cols-2 gap-3">
                                    <motion.button
                                        whileTap={{ scale: 0.96 }}
                                        onClick={handleDownload}
                                        className="flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                                    >
                                        <Download className="h-4 w-4" /> Download
                                    </motion.button>
                                    <motion.button
                                        whileTap={{ scale: 0.96 }}
                                        onClick={handleShare}
                                        className="flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
                                    >
                                        <Share2 className="h-4 w-4" /> Share Link
                                    </motion.button>
                                </div>

                                <p className="text-xs text-gray-400 text-center">
                                    Scan this QR with any phone camera to open the menu
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default QRMenuSystem;
