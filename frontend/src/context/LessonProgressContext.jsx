import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './FlaskAuthContext';
import authService from '../services/authService';

// Create Lesson Progress Context
const LessonProgressContext = createContext({
  lessonProgress: {},
  updateLessonProgress: () => {},
  getLessonStats: () => ({}),
  getChildLessonProgress: () => ({}),
  resetProgress: () => {},
  getActiveChildProgress: () => ({}),
  updateActiveChildPoints: () => {},
  getActiveChildPoints: () => 0,
  activeChildPoints: 0
});

// Custom hook to use Lesson Progress Context
export const useLessonProgress = () => {
  const context = useContext(LessonProgressContext);
  if (!context) {
    throw new Error('useLessonProgress must be used within a LessonProgressProvider');
  }
  return context;
};

// Lesson Progress Provider Component
export const LessonProgressProvider = ({ children }) => {
  const { currentUser, refreshUser } = useAuth();
  
  // Child-specific lesson progress storage
  const [childrenProgress, setChildrenProgress] = useState({
    // Default progress for when no active child is set
    default: {
      0: { completed: false, progress: 0, score: 0 },  // Questions
      6: { completed: false, progress: 0, score: 0 },  // Basics Usable
      1: { completed: true, progress: 100, score: 85 }, // Alphabet A-E
      2: { completed: false, progress: 60, score: 0 },  // Basic Greetings
      3: { completed: false, progress: 0, score: 0 },   // Numbers 1-10
      4: { completed: false, progress: 0, score: 0 },   // Family Members
      5: { completed: false, progress: 0, score: 0 }    // Colors and Shapes
    }
  });

  const [childPoints, setChildPoints] = useState({
    default: currentUser?.activeChild?.points || 0
  });

  // Get current active child ID or fallback to default
  const getActiveChildId = () => {
    return currentUser?.activeChild?.id || 'default';
  };

  // Get lesson progress for active child
  const lessonProgress = childrenProgress[getActiveChildId()] || childrenProgress.default;

  const calculateStatsForProgress = (progressMap = {}) => {
    const progressValues = Object.values(progressMap);
    const completed = progressValues.filter(p => p?.completed).length;
    const inProgress = progressValues.filter(p => p?.progress > 0 && !p?.completed).length;
    const notStarted = progressValues.filter(p => (p?.progress || 0) === 0).length;

    const scores = progressValues
      .filter(p => p?.completed && typeof p?.score === 'number' && p.score > 0)
      .map(p => p.score);

    const averageScore = scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;

    const perfectScores = scores.filter(score => score === 100).length;

    const stats = {
      lessonsCompleted: completed,
      completedLessons: completed,
      inProgressLessons: inProgress,
      notStartedLessons: notStarted,
      totalLessons: 7,
      totalMinutes: completed * 15,
      totalTime: completed * 15,
      averageScore,
      perfectScores,
      currentStreak: completed,
      lessonProgress: progressMap,
      categoryProgress: {
        questions: { completed: progressMap[0]?.completed ? 1 : 0, total: 1 },
        basics: { completed: progressMap[6]?.completed ? 1 : 0, total: 1 },
        alphabet: { completed: progressMap[1]?.completed ? 1 : 0, total: 1 },
        greetings: { completed: progressMap[2]?.completed ? 1 : 0, total: 1 },
        numbers: { completed: progressMap[3]?.completed ? 1 : 0, total: 1 },
        family: { completed: progressMap[4]?.completed ? 1 : 0, total: 1 },
        colors: { completed: progressMap[5]?.completed ? 1 : 0, total: 1 }
      }
    };

    return stats;
  };

  const buildSummaryPayload = (stats = null) => {
    if (!stats) return null;
    return {
      lessonsCompleted: stats.lessonsCompleted ?? stats.completedLessons,
      completedLessons: stats.completedLessons ?? stats.lessonsCompleted,
      inProgressLessons: stats.inProgressLessons,
      notStartedLessons: stats.notStartedLessons,
      totalLessons: stats.totalLessons,
      totalTime: stats.totalTime ?? stats.totalMinutes,
      totalMinutes: stats.totalMinutes ?? stats.totalTime,
      averageScore: stats.averageScore,
      perfectScores: stats.perfectScores,
      currentStreak: stats.currentStreak,
      categoryProgress: stats.categoryProgress
    };
  };

  const persistChildProgress = async (pointsValue, stats = null) => {
    const childId = currentUser?.activeChild?.id;
    if (!childId) return;

    const payload = {
      points: pointsValue
    };

    const summaryPayload = buildSummaryPayload(stats);
    if (summaryPayload) {
      payload.summary = summaryPayload;
    }

    try {
      await authService.updateChildProgress(childId, payload);
      if (typeof refreshUser === 'function') {
        await refreshUser();
      }
    } catch (error) {
      console.error('Failed to persist child progress', error);
    }
  };

  // Update lesson progress for active child
  const updateLessonProgress = (lessonId, progressData) => {
    const activeChildId = getActiveChildId();
    let updatedProgressForChild = {};

    setChildrenProgress(prev => {
      const previousProgress = prev[activeChildId] || prev.default || {};
      updatedProgressForChild = {
        ...previousProgress,
        [lessonId]: {
          ...previousProgress?.[lessonId],
          ...progressData
        }
      };

      return {
        ...prev,
        [activeChildId]: updatedProgressForChild
      };
    });

    return calculateStatsForProgress(updatedProgressForChild);
  };

  // Calculate lesson statistics
  const getLessonStats = () => {
    const stats = calculateStatsForProgress(lessonProgress);
    return {
      ...stats,
      completedCategories: stats.completedLessons > 0 ? Math.floor(stats.completedLessons / 2) : 0
    };
  };

  // Get lesson progress for specific child (for settings integration)
  const getChildLessonProgress = (childId = null) => {
    const targetChildId = childId || getActiveChildId();
    const childProgress = childrenProgress[targetChildId] || childrenProgress.default;
    return calculateStatsForProgress(childProgress);
  };

  // Get active child progress (convenience method)
  const getActiveChildProgress = () => {
    return getChildLessonProgress();
  };

  // Update active child points
  const updateActiveChildPoints = (newPoints, progressSummary = null) => {
    const activeChildId = getActiveChildId();
    const sanitisedPoints = Number.isFinite(newPoints) ? Number(newPoints) : parseFloat(newPoints);
    const nextPoints = Number.isFinite(sanitisedPoints) ? Math.max(0, sanitisedPoints) : 0;

    setChildPoints(prev => ({
      ...prev,
      [activeChildId]: nextPoints
    }));

    const stats = progressSummary || calculateStatsForProgress(childrenProgress[activeChildId] || childrenProgress.default || {});
    void persistChildProgress(nextPoints, stats);
  };

  // Get active child points
  const getActiveChildPoints = () => {
    const activeChildId = getActiveChildId();
    if (childPoints?.[activeChildId] != null) {
      return childPoints[activeChildId];
    }
    return currentUser?.activeChild?.points || childPoints?.default || 0;
  };

  const activeChildPoints = getActiveChildPoints();

  // Reset progress for active child
  const resetProgress = () => {
    const activeChildId = getActiveChildId();
    setChildrenProgress(prev => ({
      ...prev,
      [activeChildId]: {
        0: { completed: false, progress: 0, score: 0 },
        6: { completed: false, progress: 0, score: 0 },
        1: { completed: true, progress: 100, score: 85 },
        2: { completed: false, progress: 60, score: 0 },
        3: { completed: false, progress: 0, score: 0 },
        4: { completed: false, progress: 0, score: 0 },
        5: { completed: false, progress: 0, score: 0 }
      }
    }));
  };

  // Initialize progress for new child when active child changes
  useEffect(() => {
    const activeChildId = getActiveChildId();
    if (activeChildId && !childrenProgress[activeChildId]) {
      setChildrenProgress(prev => ({
        ...prev,
        [activeChildId]: {
          0: { completed: false, progress: 0, score: 0 },
          6: { completed: false, progress: 0, score: 0 },
          1: { completed: false, progress: 0, score: 0 },
          2: { completed: false, progress: 0, score: 0 },
          3: { completed: false, progress: 0, score: 0 },
          4: { completed: false, progress: 0, score: 0 },
          5: { completed: false, progress: 0, score: 0 }
        }
      }));
    }
  }, [currentUser?.activeChild?.id, childrenProgress]);

  useEffect(() => {
    const activeChildId = getActiveChildId();
    const incomingPoints = currentUser?.activeChild?.points;
    setChildPoints(prev => {
      const sanitizedPoints = Number.isFinite(incomingPoints) ? incomingPoints : prev?.[activeChildId] ?? prev?.default ?? 0;
      if (prev?.[activeChildId] === sanitizedPoints) {
        return prev;
      }
      return {
        ...prev,
        [activeChildId]: sanitizedPoints
      };
    });
  }, [currentUser?.activeChild?.id, currentUser?.activeChild?.points]);

  const value = {
    lessonProgress,
    updateLessonProgress,
    getLessonStats,
    getChildLessonProgress,
    getActiveChildProgress,
    updateActiveChildPoints,
    getActiveChildPoints,
    activeChildPoints,
    resetProgress
  };

  return (
    <LessonProgressContext.Provider value={value}>
      {children}
    </LessonProgressContext.Provider>
  );
};

export default LessonProgressContext;