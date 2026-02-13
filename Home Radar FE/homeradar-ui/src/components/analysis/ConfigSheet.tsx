"use client";

import { useState, useRef } from "react";

interface ConfigSheetProps {
    children: React.ReactNode;
    className?: string;
}

/**
 * ConfigSheet Component
 * 
 * Mobile-only bottom sheet for search configuration (presets, amenities, etc).
 * Allows users to collapse the sheet to maximize map view or expand for full config access.
 * Uses swipe gestures for intuitive interaction.
 */
export function ConfigSheet({ children, className = "" }: ConfigSheetProps) {
    const [isExpanded, setIsExpanded] = useState(false); // Start collapsed to show map + presets together
    const [dragOffset, setDragOffset] = useState(0);
    const touchStartY = useRef(0);
    const isDragging = useRef(false);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartY.current = e.touches[0].clientY;
        isDragging.current = true;
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!isDragging.current) return;

        const deltaY = e.touches[0].clientY - touchStartY.current;

        // Allow dragging up when collapsed, down when expanded
        if ((!isExpanded && deltaY < 0) || (isExpanded && deltaY > 0)) {
            setDragOffset(Math.abs(deltaY) < 200 ? deltaY : (deltaY > 0 ? 200 : -200));
        }
    };

    const handleTouchEnd = () => {
        if (!isDragging.current) return;

        const threshold = 50;

        // Dragged up more than threshold and sheet is collapsed -> expand
        if (dragOffset < -threshold && !isExpanded) {
            setIsExpanded(true);
        }
        // Dragged down more than threshold and sheet is expanded -> collapse
        else if (dragOffset > threshold && isExpanded) {
            setIsExpanded(false);
        }

        // Reset drag state
        setDragOffset(0);
        isDragging.current = false;
    };

    return (
        <div
            className={`fixed bottom-0 left-0 right-0 bg-[#111a22] border-t border-[#233648] shadow-[0_-4px_20px_rgba(0,0,0,0.5)] z-40 flex flex-col ${className} ${isDragging.current ? '' : 'transition-all duration-300 ease-in-out'}`}
            style={{
                height: isExpanded ? '85vh' : 'min(280px, 40vh)',
                maxHeight: '85vh',
                transform: dragOffset !== 0 ? `translateY(${dragOffset}px)` : undefined
            }}
        >
            {/* Drag Handle / Toggle */}
            <button
                className="w-full flex items-center justify-center py-3 cursor-pointer hover:bg-[#1c2936] transition-colors border-b border-[#233648]/50 flex-shrink-0 min-h-[44px]"
                onClick={() => setIsExpanded(!isExpanded)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                aria-label={isExpanded ? "Collapse configuration" : "Expand configuration"}
                style={{ touchAction: 'none' }}
            >
                <div className="w-12 h-1.5 bg-[#233648] rounded-full" />
            </button>

            {/* Content Container */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {children}

                {/* Expand Gradient Overlay (only when collapsed) */}
                {!isExpanded && (
                    <div
                        className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#111a22] to-transparent pointer-events-none z-10"
                        aria-hidden="true"
                    />
                )}
            </div>
        </div>
    );
}
