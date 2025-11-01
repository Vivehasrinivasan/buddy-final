import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import PandaScene from '../../../components/3d/PandaScene';
import { useLessonProgress } from '../../../context/LessonProgressContext';
import { useAuth } from '../../../context/FlaskAuthContext';

const PandaCompanion = ({ 
  userPoints = 0, 
  unlockedActions = [], 
  onActionTrigger = () => {},
  className = '' 
}) => {
  const { currentUser } = useAuth();
  const { getActiveChildProgress, activeChildPoints: contextPoints } = useLessonProgress();
  const [currentAction, setCurrentAction] = useState('idle');
  const [showSparkles, setShowSparkles] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Get active child's actual points and progress
  const activeChildPoints = contextPoints ?? currentUser?.activeChild?.points ?? userPoints;
  const activeChildProgress = getActiveChildProgress();

  // Panda reacts to active child's achievements
  useEffect(() => {
    if (activeChildProgress.completedLessons > 0 && currentAction === 'idle') {
      setCurrentAction('celebrate');
      setTimeout(() => setCurrentAction('idle'), 3000);
    }
  }, [activeChildProgress.completedLessons, currentAction]);

  const pandaActions = [
    {
      id: 'hi',
      name: 'Wave Hi',
      icon: 'Hand',
      requiredPoints: 0,
      description: 'Panda waves hello to you!'
    },
    {
      id: 'dance',
      name: 'Dance',
      icon: 'Music',
      requiredPoints: 50,
      description: 'Watch panda bust some moves!'
    },
    {
      id: 'sit',
      name: 'Sit Pretty',
      icon: 'Circle',
      requiredPoints: 100,
      description: 'Panda sits like a good friend'
    },
    {
      id: 'sleep',
      name: 'Sleepy Time',
      icon: 'Moon',
      requiredPoints: 150,
      description: 'Panda takes a peaceful nap'
    },
    {
      id: 'eat',
      name: 'Snack Time',
      icon: 'Apple',
      requiredPoints: 200,
      description: 'Panda enjoys a tasty bamboo treat'
    }
  ];

  const handleActionClick = (action) => {
    if (isAnimating || activeChildPoints < action?.requiredPoints) return;
    
    setIsAnimating(true);
    setCurrentAction(action?.id);
    setShowSparkles(true);
    
    // Trigger callback with active child context
    onActionTrigger({
      ...action,
      childId: currentUser?.activeChild?.id,
      childName: currentUser?.activeChild?.name
    });
    
    setTimeout(() => {
      setShowSparkles(false);
    }, 1000);

    setTimeout(() => {
      setCurrentAction('idle');
      setIsAnimating(false);
    }, 3000);
  };

  const getActionStatus = (action) => {
    if (activeChildPoints >= action?.requiredPoints) return 'unlocked';
    return 'locked';
  };

  return (
    <div className={`relative ${className}`}>
      {/* Main Panda Display */}
      <div className="relative bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 mb-6 overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-4 w-8 h-8 bg-accent rounded-full animate-pulse" />
          <div className="absolute top-12 right-8 w-4 h-4 bg-primary rounded-full animate-bounce" />
          <div className="absolute bottom-8 left-12 w-6 h-6 bg-secondary rounded-full animate-pulse" />
        </div>

        {/* Sparkle Effects */}
        <AnimatePresence>
          {showSparkles && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(8)]?.map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0, rotate: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0], 
                    scale: [0, 1, 0],
                    rotate: [0, 180, 360],
                    x: [0, Math.random() * 100 - 50],
                    y: [0, Math.random() * 100 - 50]
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ 
                    duration: 2,
                    delay: i * 0.1,
                    ease: "easeOut"
                  }}
                  className="absolute"
                  style={{
                    left: `${20 + (i * 10)}%`,
                    top: `${30 + (i % 3) * 20}%`
                  }}
                >
                  <Icon name="Sparkles" size={16} className="text-accent" />
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Panda Character */}
        <div className="relative z-10">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] items-center">
            <div className="relative w-full h-[280px] md:h-[340px]">
              <PandaScene action={currentAction} />
              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 text-xs font-caption text-muted-foreground/90">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/30 px-3 py-1 backdrop-blur-sm">
                  <Icon name="Stars" size={14} className="text-primary" />
                  <span>Ultra-realistic panda</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/30 px-3 py-1 backdrop-blur-sm">
                  <Icon name="Activity" size={14} className="text-secondary" />
                  <span>Interactive motions</span>
                </span>
              </div>
            </div>

            <motion.div
              className="text-center lg:text-left"
              animate={{ scale: isAnimating ? [1, 1.05, 1] : 1 }}
              transition={{ duration: 0.35 }}
            >
              <h2 className="text-2xl font-heading font-bold text-foreground mb-2">
                {currentAction === 'idle' ? 'Your Panda Friend' : 
                 currentAction === 'hi' ? 'Hello There!' :
                 currentAction === 'dance' ? 'Dancing Time!' :
                 currentAction === 'sit' ? 'Sitting Pretty' :
                 currentAction === 'sleep' ? 'Sweet Dreams' :
                 currentAction === 'eat' ? 'Snack Time!' : 'Panda Buddy'}
              </h2>
              <p className="text-sm font-body text-muted-foreground mb-6">
                {currentAction === 'idle' ? 'Click an action below to interact!' :
                 pandaActions?.find(a => a?.id === currentAction)?.description || 'Having fun together!'}
              </p>

              <div className="inline-flex items-center space-x-2 bg-card rounded-full px-4 py-2 shadow-soft">
                <Icon name="Heart" size={16} className="text-error animate-pulse" />
                <span className="text-sm font-body text-foreground">
                  {isAnimating ? 'Playing' : 'Ready to play'}
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      {/* Action Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {pandaActions?.map((action) => {
          const status = getActionStatus(action);
          const isUnlocked = status === 'unlocked';
          
          return (
            <motion.div
              key={action?.id}
              whileHover={isUnlocked ? { scale: 1.02 } : {}}
              whileTap={isUnlocked ? { scale: 0.98 } : {}}
            >
              <Button
                variant={isUnlocked ? "default" : "outline"}
                size="sm"
                onClick={() => handleActionClick(action)}
                disabled={!isUnlocked || isAnimating}
                className={`
                  w-full h-auto p-3 flex flex-col items-center space-y-2
                  ${!isUnlocked ? 'opacity-50 cursor-not-allowed' : ''}
                  ${currentAction === action?.id ? 'ring-2 ring-primary' : ''}
                `}
              >
                <div className="relative">
                  <Icon 
                    name={action?.icon} 
                    size={20} 
                    className={isUnlocked ? 'text-current' : 'text-muted-foreground'}
                  />
                  {!isUnlocked && (
                    <div className="absolute -top-1 -right-1">
                      <Icon name="Lock" size={12} className="text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <div className="text-center">
                  <div className="text-xs font-body font-medium">
                    {action?.name}
                  </div>
                  {!isUnlocked && (
                    <div className="text-xs font-caption text-muted-foreground mt-1">
                      {action?.requiredPoints} pts
                    </div>
                  )}
                </div>
              </Button>
            </motion.div>
          );
        })}
      </div>
      {/* Next Unlock Preview */}
      {(() => {
        const nextLocked = pandaActions?.find(action => activeChildPoints < action?.requiredPoints);
        if (nextLocked) {
          return (
            <div className="mt-6 bg-accent/10 rounded-lg p-4 border border-accent/20">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <Icon name="Target" size={20} className="text-accent" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-body font-medium text-foreground">
                    Next Unlock: {nextLocked?.name}
                  </h4>
                  <p className="text-xs font-caption text-muted-foreground">
                    {nextLocked?.requiredPoints - activeChildPoints} more points needed
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-mono font-bold text-accent">
                    {nextLocked?.requiredPoints}
                  </div>
                  <div className="text-xs font-caption text-muted-foreground">
                    points
                  </div>
                </div>
              </div>
            </div>
          );
        }
        return null;
      })()}
    </div>
  );
};

export default PandaCompanion;