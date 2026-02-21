import { motion } from 'framer-motion';

// Base animated shimmer pulse
export const SkeletonBase = ({ className = '' }) => (
    <div className={`relative overflow-hidden bg-gray-200 rounded-lg ${className}`}>
        <motion.div
            className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
            animate={{ translateX: ['−100%', '200%'] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear', repeatDelay: 0.1 }}
        />
    </div>
);

// Menu item card skeleton
export const MenuCardSkeleton = () => (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
        <SkeletonBase className="w-full h-48 rounded-none" />
        <div className="p-5 space-y-3">
            <SkeletonBase className="h-5 w-3/4" />
            <SkeletonBase className="h-3 w-full" />
            <SkeletonBase className="h-3 w-2/3" />
            <div className="flex justify-between items-center pt-2">
                <SkeletonBase className="h-7 w-16" />
                <SkeletonBase className="h-9 w-24 rounded-xl" />
            </div>
        </div>
    </div>
);

// Stat card skeleton (admin dashboard)
export const StatCardSkeleton = () => (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
        <SkeletonBase className="w-12 h-12 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
            <SkeletonBase className="h-3 w-24" />
            <SkeletonBase className="h-7 w-32" />
            <SkeletonBase className="h-2.5 w-20" />
        </div>
    </div>
);

// Order list item skeleton
export const OrderItemSkeleton = () => (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
        <SkeletonBase className="w-12 h-12 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
            <SkeletonBase className="h-4 w-32" />
            <SkeletonBase className="h-3 w-48" />
        </div>
        <SkeletonBase className="h-7 w-20 rounded-full" />
    </div>
);

// Table row skeleton
export const TableRowSkeleton = ({ cols = 5 }) => (
    <tr>
        {[...Array(cols)].map((_, i) => (
            <td key={i} className="px-4 py-3">
                <SkeletonBase className="h-4 w-full" />
            </td>
        ))}
    </tr>
);

// Generic text line skeleton
export const TextSkeleton = ({ lines = 3, className = '' }) => (
    <div className={`space-y-2 ${className}`}>
        {[...Array(lines)].map((_, i) => (
            <SkeletonBase
                key={i}
                className={`h-3 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`}
            />
        ))}
    </div>
);
