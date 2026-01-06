import React from 'react';
import { cn } from '@/lib/utils';

interface BargadTreeProps {
  progress: number; // 0 to 100
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const BargadTree: React.FC<BargadTreeProps> = ({ progress, className, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-16 h-20',
    md: 'w-24 h-32',
    lg: 'w-40 h-52',
  };

  // Calculate which stage the tree is at
  const stage = progress < 20 ? 'seed' : progress < 40 ? 'sprout' : progress < 60 ? 'sapling' : progress < 80 ? 'young' : 'bargad';

  return (
    <div className={cn("relative", sizeClasses[size], className)}>
      {/* Ground */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-2 bg-earth/30 rounded-full" />
      
      {/* Tree based on stage */}
      <svg
        viewBox="0 0 100 130"
        className="w-full h-full"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}
      >
        {/* Trunk */}
        <rect
          x="45"
          y={stage === 'seed' ? 115 : stage === 'sprout' ? 100 : stage === 'sapling' ? 80 : stage === 'young' ? 60 : 40}
          width="10"
          height={stage === 'seed' ? 5 : stage === 'sprout' ? 20 : stage === 'sapling' ? 40 : stage === 'young' ? 60 : 80}
          rx="2"
          className="fill-earth transition-all duration-700"
        />
        
        {stage !== 'seed' && (
          <>
            {/* Main foliage */}
            <ellipse
              cx="50"
              cy={stage === 'sprout' ? 90 : stage === 'sapling' ? 65 : stage === 'young' ? 45 : 30}
              rx={stage === 'sprout' ? 12 : stage === 'sapling' ? 25 : stage === 'young' ? 35 : 45}
              ry={stage === 'sprout' ? 8 : stage === 'sapling' ? 18 : stage === 'young' ? 28 : 35}
              className="fill-bargad-leaf transition-all duration-700"
            />
            
            {(stage === 'sapling' || stage === 'young' || stage === 'bargad') && (
              <ellipse
                cx="50"
                cy={stage === 'sapling' ? 70 : stage === 'young' ? 50 : 35}
                rx={stage === 'sapling' ? 20 : stage === 'young' ? 30 : 40}
                ry={stage === 'sapling' ? 14 : stage === 'young' ? 22 : 28}
                className="fill-bargad-deep transition-all duration-700"
              />
            )}
            
            {(stage === 'young' || stage === 'bargad') && (
              <>
                {/* Left branch */}
                <ellipse
                  cx={stage === 'young' ? 25 : 20}
                  cy={stage === 'young' ? 55 : 40}
                  rx={stage === 'young' ? 15 : 20}
                  ry={stage === 'young' ? 12 : 18}
                  className="fill-bargad-leaf transition-all duration-700"
                />
                {/* Right branch */}
                <ellipse
                  cx={stage === 'young' ? 75 : 80}
                  cy={stage === 'young' ? 55 : 40}
                  rx={stage === 'young' ? 15 : 20}
                  ry={stage === 'young' ? 12 : 18}
                  className="fill-bargad-leaf transition-all duration-700"
                />
              </>
            )}
            
            {stage === 'bargad' && (
              <>
                {/* Aerial roots */}
                <line x1="30" y1="55" x2="25" y2="120" stroke="hsl(var(--earth))" strokeWidth="2" />
                <line x1="70" y1="55" x2="75" y2="120" stroke="hsl(var(--earth))" strokeWidth="2" />
                
                {/* Extra foliage layers */}
                <ellipse cx="35" cy="25" rx="18" ry="14" className="fill-bargad-light" />
                <ellipse cx="65" cy="25" rx="18" ry="14" className="fill-bargad-light" />
              </>
            )}
          </>
        )}
        
        {stage === 'seed' && (
          <ellipse cx="50" cy="110" rx="6" ry="4" className="fill-saffron" />
        )}
      </svg>
      
      {/* Glow effect for full bargad */}
      {stage === 'bargad' && (
        <div className="absolute inset-0 bg-bargad-leaf/10 rounded-full blur-xl animate-pulse" />
      )}
    </div>
  );
};

export default BargadTree;
