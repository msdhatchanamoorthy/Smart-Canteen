import { useCallback } from 'react';

/**
 * useRipple – returns a ripple event handler to attach to any button onClick.
 * Usage:
 *   const ripple = useRipple();
 *   <button onClick={ripple} .../>
 *
 *   Or combined with your own handler:
 *   <button onClick={(e) => { ripple(e); myHandler(); }} .../>
 */
export const useRipple = () => {
    return useCallback((e) => {
        const button = e.currentTarget;
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;
        const rect = button.getBoundingClientRect();

        circle.style.cssText = `
            position: absolute;
            width: ${diameter}px;
            height: ${diameter}px;
            left: ${e.clientX - rect.left - radius}px;
            top: ${e.clientY - rect.top - radius}px;
            border-radius: 50%;
            background: rgba(255,255,255,0.35);
            pointer-events: none;
            transform: scale(0);
            animation: ripple-expand 0.55s ease-out forwards;
        `;

        // Ensure button has position set
        if (getComputedStyle(button).position === 'static') {
            button.style.position = 'relative';
        }
        button.style.overflow = 'hidden';

        // Remove old ripples
        button.querySelectorAll('.ripple-span').forEach(r => r.remove());
        circle.classList.add('ripple-span');
        button.appendChild(circle);
        setTimeout(() => circle.remove(), 600);
    }, []);
};
