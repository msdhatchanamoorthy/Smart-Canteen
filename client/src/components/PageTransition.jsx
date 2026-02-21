import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const variants = {
    initial: { opacity: 0, y: 16, scale: 0.99 },
    animate: {
        opacity: 1, y: 0, scale: 1,
        transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] }
    },
    exit: {
        opacity: 0, y: -8, scale: 0.99,
        transition: { duration: 0.18, ease: [0.4, 0, 1, 1] }
    },
};

/**
 * PageTransition – wrap your <Routes> with this to get smooth
 * fade+slide transitions between pages.
 *
 * Usage in App.jsx:
 *   <PageTransition>
 *     <Routes>...</Routes>
 *   </PageTransition>
 */
const PageTransition = ({ children }) => {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={location.pathname}
                variants={variants}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{ width: '100%' }}
            >
                {children}
            </motion.div>
        </AnimatePresence>
    );
};

export default PageTransition;
