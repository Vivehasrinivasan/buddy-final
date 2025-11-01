import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import AuthGateModal from '../../components/ui/AuthGateModal';
import LessonTimeline from './components/LessonTimeline';
import LessonContent from './components/LessonContent';
import LessonFilters from './components/LessonFilters';
import LessonStats from './components/LessonStats';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

import whatReference from '../../../assests/W/what1.gif';
import whatAction from '../../../assests/W/What.gif';
import whenReference from '../../../assests/W/when-zac.gif';
import whenAction from '../../../assests/W/When.gif';
import whereReference from '../../../assests/W/where1.gif';
import whereAction from '../../../assests/W/Where.gif';
import whichReference from '../../../assests/W/Which.gif';
import whichAction from '../../../assests/W/Which.gif';
import whoReference from '../../../assests/W/who1.gif';
import whoAction from '../../../assests/W/Who.gif';
import whyReference from '../../../assests/W/why1.gif';
import whyAction from '../../../assests/W/Why.gif';

import sorryReference from '../../../assests/S/sorry2.gif';
import sorryAction from '../../../assests/S/Sorry.gif';
import goodMorningReference from '../../../assests/G/good-morning-the-office.gif';
import goodMorningAction from '../../../assests/G/Good morning.gif';
import howAreYouReference from '../../../assests/H/how-are-you.gif';
import howAreYouAction from '../../../assests/H/How are you.gif';
import myNameReference from '../../../assests/H/My name.gif';
import myNameAction from '../../../assests/H/my name 1.gif';
import thankYouReference from '../../../assests/T/thank u.gif';
import thankYouAction from '../../../assests/T/Thank you.gif';
import takeCareReference from '../../../assests/T/Take care.gif';
import takeCareAction from '../../../assests/T/take care1.gif';
import pleaseReference from '../../../assests/P/please1.gif';
import pleaseAction from '../../../assests/P/Please.gif';
import niceToMeetReference from '../../../assests/N/nice to meet u1.gif';
import niceToMeetAction from '../../../assests/N/Nice to meet you.gif';
import { useLessonProgress } from '../../context/LessonProgressContext';
import { useAuth } from '../../context/FlaskAuthContext';
import { mapUserFromAuth, resolveUserPoints } from '../../utils/userProfile';

const POINTS_PER_CORRECT = 10;

const InteractiveLessons = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const {
    lessonProgress,
    updateLessonProgress,
    getLessonStats,
    getActiveChildProgress,
    updateActiveChildPoints,
    activeChildPoints,
    getActiveChildPoints
  } = useLessonProgress();

  const activeChildPointsFromContext = typeof activeChildPoints === 'number'
    ? activeChildPoints
    : getActiveChildPoints?.() ?? 0;

  const [user, setUser] = useState(() => mapUserFromAuth(currentUser, activeChildPointsFromContext));

  useEffect(() => {
    if (!currentUser) {
      setUser(null);
      return;
    }

    setUser(prev => mapUserFromAuth(currentUser, resolveUserPoints(prev, activeChildPointsFromContext)));
  }, [currentUser, activeChildPointsFromContext]);

  const totalPoints = Number.isFinite(activeChildPointsFromContext)
    ? activeChildPointsFromContext
    : resolveUserPoints(user, 0);

  const userPoints = totalPoints;
  
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingRoute, setPendingRoute] = useState('');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [filters, setFilters] = useState({
    difficulty: [],
    category: [],
    duration: [],
    status: []
  });

  // Mock lessons data
  const lessons = [
    {
      id: 0,
      title: 'Questions ? ',
      description: 'Build confidence using the five W questions with clear reference and animated guidance.',
      difficulty: 'intermediate',
      category: 'questions',
      duration: 14,
      pointsRequired: 0,
      pointsReward: 100,
      completed: false,
      progress: 0,
      previewImage: whatAction,
      content: [
        {
          title: 'Asking "What?"',
          description: 'Learn the open palm motion that represents asking “What?” in ASL conversations.',
          referenceMedia: whatReference,
          actionMedia: whatAction,
          referenceCaption: 'Keep both hands relaxed with palms up near your waist to invite clarification.',
          actionCaption: 'Gently wiggle your fingers while keeping palms up to signal the open-ended nature of the question.',
          longDescription: 'Use “What?” whenever you need more information. Maintain a curious facial expression by tilting your head slightly and raising your eyebrows to keep the question friendly.'
        },
        {
          title: 'Asking "When?"',
          description: 'Practice circling the index finger to form the question “When?”.',
          referenceMedia: whenReference,
          actionMedia: whenAction,
          referenceCaption: 'Position your non-dominant hand as an open circle to represent a clock face.',
          actionCaption: 'Circle your dominant index finger around the stationary finger, ending in a gentle tap to signal time.',
          longDescription: 'This sign helps schedule events or clarify timing. Combine it with date or time indicators to paint a fuller picture.'
        },
        {
          title: 'Asking "Where?"',
          description: 'Point with a relaxed motion to represent “Where?”.',
          referenceMedia: whereReference,
          actionMedia: whereAction,
          referenceCaption: 'Hold up your dominant hand with palm outward and index finger extended.',
          actionCaption: 'Wiggle the finger side to side while adding a searching facial expression.',
          longDescription: 'Pair “Where?” with location signs or directional pointing. Keep the motion gentle so it reads as inquisitive rather than demanding.'
        },
        {
          title: 'Asking "Who?"',
          description: 'Create a small hook motion to ask “Who?”.',
          referenceMedia: whoReference,
          actionMedia: whoAction,
          referenceCaption: 'Set your dominant hand in front of your chin with the index finger extended.',
          actionCaption: 'Curl the finger twice while slightly raising your eyebrows for clarity.',
          longDescription: '“Who?” is ideal for introducing people or confirming identities. Maintain eye contact to show you are engaged in the conversation.'
        },
        {
          title: 'Asking "Why?"',
          description: 'Express curiosity by pulling your hand away in a “Y” shape to mean “Why?”.',
          referenceMedia: whyReference,
          actionMedia: whyAction,
          referenceCaption: 'Touch your fingertips to your forehead with a calm, neutral posture.',
          actionCaption: 'Move your hand outward while forming the Y-handshape with thumb and pinky extended.',
          longDescription: 'Use “Why?” to explore reasons and motivations. A thoughtful facial expression underscores your interest in understanding more deeply.'
        }
      ],
      practice: [
        {
          id: 'what-question',
          question: 'Which question word does this sign represent?',
          image: whatAction,
          options: ['What?', 'Where?', 'Who?', 'Why?'],
          correctAnswer: 'What?'
        },
        {
          id: 'when-question',
          question: 'Looking at this animation, which question word is being signed?',
          image: whenAction,
          options: ['Who?', 'When?', 'Which?', 'Where?'],
          correctAnswer: 'When?'
        },
        {
          id: 'where-question',
          question: 'The movement in this GIF matches which question?',
          image: whereAction,
          options: ['Where?', 'Why?', 'When?', 'What?'],
          correctAnswer: 'Where?'
        },
        {
          id: 'who-question',
          question: 'Identify the question word shown in this sign.',
          image: whoAction,
          options: ['Who?', 'Which?', 'What?', 'Why?'],
          correctAnswer: 'Who?'
        },
        {
          id: 'why-question',
          question: 'This animation ends with a Y-handshape. Which question word is it?',
          image: whyAction,
          options: ['Why?', 'Where?', 'Who?', 'When?'],
          correctAnswer: 'Why?'
        }
      ]
    },
    {
      id: 6,
      title: 'Basics Usable',
      description: 'Practice everyday courtesy phrases with clear reference and animated demonstrations.',
      difficulty: 'beginner',
      category: 'basics',
      duration: 16,
      pointsRequired: 0,
      pointsReward: 100,
      completed: false,
      progress: 0,
      previewImage: goodMorningAction,
      content: [
        {
          title: 'Saying "Sorry"',
          description: 'Learn the heartfelt apology motion for “Sorry”.',
          referenceMedia: sorryReference,
          actionMedia: sorryAction,
          referenceCaption: 'Move a relaxed fist in gentle circles over your chest.',
          actionCaption: 'Keep the motion smooth and your expression sincere.'
        },
        {
          title: 'Saying "Good Morning"',
          description: 'Open your day with a cheerful “Good Morning”.',
          referenceMedia: goodMorningReference,
          actionMedia: goodMorningAction,
          referenceCaption: 'Raise your forearm like the sun rising above the horizon.',
          actionCaption: 'Add a warm smile to brighten the greeting.'
        },
        {
          title: 'Asking "How are you?"',
          description: 'Invite conversation with the classic question.',
          referenceMedia: howAreYouReference,
          actionMedia: howAreYouAction,
          referenceCaption: 'Rotate both hands together with palms facing up.',
          actionCaption: 'Point toward the person to complete the question.'
        },
        {
          title: 'Introducing "My Name"',
          description: 'Share your name confidently.',
          referenceMedia: myNameReference,
          actionMedia: myNameAction,
          referenceCaption: 'Tap the tips of your index and middle finger twice.',
          actionCaption: 'Spell out your name afterward if needed.'
        },
        {
          title: 'Offering "Thank You"',
          description: 'Show gratitude with a graceful motion.',
          referenceMedia: thankYouReference,
          actionMedia: thankYouAction,
          referenceCaption: 'Place your dominant hand near your chin.',
          actionCaption: 'Move your hand forward in a gentle arc.'
        },
        {
          title: 'Wishing "Take Care"',
          description: 'Send well wishes when parting ways.',
          referenceMedia: takeCareReference,
          actionMedia: takeCareAction,
          referenceCaption: 'Cross both hands in front of you.',
          actionCaption: 'Give a small double tap to emphasize the care.'
        },
        {
          title: 'Saying "Please"',
          description: 'Add politeness to every request.',
          referenceMedia: pleaseReference,
          actionMedia: pleaseAction,
          referenceCaption: 'Place your flat hand over your chest.',
          actionCaption: 'Move it in a circular motion to show sincerity.'
        },
        {
          title: 'Greeting "Nice to Meet You"',
          description: 'Create a friendly first impression.',
          referenceMedia: niceToMeetReference,
          actionMedia: niceToMeetAction,
          referenceCaption: 'Bring both index fingers together.',
          actionCaption: 'Follow with a forward motion to show connection.'
        }
      ],
      practice: [
        {
          id: 'sorry-basic',
          question: 'Which phrase is this sign expressing?',
          image: sorryAction,
          options: ['Sorry', 'Please', 'Thank you', 'Good morning'],
          correctAnswer: 'Sorry'
        },
        {
          id: 'goodmorning-basic',
          question: 'Identify the greeting shown in this animation.',
          image: goodMorningAction,
          options: ['Good night', 'Good morning', 'Take care', 'Nice to meet you'],
          correctAnswer: 'Good morning'
        },
        {
          id: 'howareyou-basic',
          question: 'This sign is used to ask which phrase?',
          image: howAreYouAction,
          options: ['How are you?', 'What is your name?', 'Please', 'Thank you'],
          correctAnswer: 'How are you?'
        },
        {
          id: 'myname-basic',
          question: 'Which introduction phrase does this animation show?',
          image: myNameAction,
          options: ['My name', 'Nice to meet you', 'Please', 'Sorry'],
          correctAnswer: 'My name'
        },
        {
          id: 'thankyou-basic',
          question: 'Which courteous response matches this motion?',
          image: thankYouAction,
          options: ['Please', 'Thank you', 'Sorry', 'Take care'],
          correctAnswer: 'Thank you'
        },
        {
          id: 'takecare-basic',
          question: 'Select the phrase represented in this GIF.',
          image: takeCareAction,
          options: ['Take care', 'Nice to meet you', 'Good morning', 'My name'],
          correctAnswer: 'Take care'
        },
        {
          id: 'please-basic',
          question: 'What polite word does this animation show?',
          image: pleaseAction,
          options: ['Please', 'Sorry', 'How are you?', 'Thank you'],
          correctAnswer: 'Please'
        },
        {
          id: 'nicetomeetyou-basic',
          question: 'This gesture is saying…',
          image: niceToMeetAction,
          options: ['Nice to meet you', 'Please', 'Good morning', 'Take care'],
          correctAnswer: 'Nice to meet you'
        }
      ]
    },
    {
      id: 1,
      title: "Sign Language Alphabet - A to E",
      description: "Learn the first five letters of the ASL alphabet with interactive practice",
      difficulty: "beginner",
      category: "alphabet",
      duration: 8,
      pointsRequired: 0,
      pointsReward: 50,
      completed: true,
      progress: 100,
      previewImage: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop",
      content: [
        {
          title: "Letter A",
          description: "Learn how to sign the letter A",
          type: "gif",
          media: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop",
          caption: "Make a fist with your thumb on the side",
          audio: "/audio/letter-a.mp3"
        },
        {
          title: "Letter B", 
          description: "Learn how to sign the letter B",
          type: "gif",
          media: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop",
          caption: "Hold up four fingers with thumb tucked in",
          audio: "/audio/letter-b.mp3"
        }
      ],
      practice: [
        {
          id: 1,
          question: "Which hand position represents the letter \'A\'?",
          image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=200&h=200&fit=crop",
          options: ["Closed fist with thumb on side", "Open palm", "Pointing finger", "Peace sign"],
          correctAnswer: "Closed fist with thumb on side"
        },
        {
          id: 2,
          question: "How many fingers are extended for the letter \'B\'?",
          options: ["Two", "Three", "Four", "Five"],
          correctAnswer: "Four"
        }
      ]
    },
    {
      id: 2,
      title: "Basic Greetings",
      description: "Master essential greeting signs like hello, goodbye, and nice to meet you",
      difficulty: "beginner",
      category: "greetings",
      duration: 12,
      pointsRequired: 50,
      pointsReward: 75,
      completed: false,
      progress: 60,
      previewImage: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400&h=300&fit=crop",
      content: [
        {
          title: "Hello Sign",
          description: "Learn the universal greeting in sign language",
          type: "gif",
          media: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400&h=300&fit=crop",
          caption: "Wave your hand in a friendly motion",
          audio: "/audio/hello.mp3"
        }
      ],
      practice: [
        {
          id: 1,
          question: "What motion is used for \'Hello\' in sign language?",
          options: ["Waving motion", "Pointing", "Clapping", "Thumbs up"],
          correctAnswer: "Waving motion"
        }
      ]
    },
    {
      id: 3,
      title: "Numbers 1-10",
      description: "Count from one to ten using proper ASL number formation",
      difficulty: "beginner",
      category: "numbers",
      duration: 15,
      pointsRequired: 125,
      pointsReward: 100,
      completed: false,
      progress: 0,
      previewImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=300&fit=crop",
      content: [
        {
          title: "Number One",
          description: "Learn to sign the number 1",
          type: "image",
          media: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=300&fit=crop",
          caption: "Point your index finger upward"
        }
      ],
      practice: [
        {
          id: 1,
          question: "How do you sign the number '1'?",
          options: ["Index finger up", "Thumb up", "Closed fist", "Open palm"],
          correctAnswer: "Index finger up"
        }
      ]
    },
    {
      id: 4,
      title: "Family Members",
      description: "Learn signs for mom, dad, sister, brother, and other family terms",
      difficulty: "intermediate",
      category: "family",
      duration: 20,
      pointsRequired: 225,
      pointsReward: 125,
      completed: false,
      progress: 0,
      previewImage: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&h=300&fit=crop",
      content: [
        {
          title: "Mother Sign",
          description: "Learn how to sign \'mother\' or \'mom'",
          type: "gif",
          media: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&h=300&fit=crop",
          caption: "Touch your thumb to your chin"
        }
      ],
      practice: [
        {
          id: 1,
          question: "Where do you touch when signing 'mother'?",
          options: ["Forehead", "Chin", "Chest", "Nose"],
          correctAnswer: "Chin"
        }
      ]
    },
    {
      id: 5,
      title: "Colors and Shapes",
      description: "Express colors like red, blue, green and basic shapes in sign language",
      difficulty: "intermediate",
      category: "colors",
      duration: 18,
      pointsRequired: 350,
      pointsReward: 150,
      completed: false,
      progress: 0,
      previewImage: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400&h=300&fit=crop",
      content: [
        {
          title: "Red Color Sign",
          description: "Learn to sign the color red",
          type: "gif",
          media: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400&h=300&fit=crop",
          caption: "Touch your lips with your index finger and pull down"
        }
      ],
      practice: [
        {
          id: 1,
          question: "How do you sign the color 'red'?",
          options: ["Touch lips and pull down", "Point to something red", "Make a circle", "Wave hands"],
          correctAnswer: "Touch lips and pull down"
        }
      ]
    }
  ];

  const lessonsWithPoints = lessons.map((lesson) => {
    const totalQuestions = lesson?.practice?.length || 0;
    const computedReward = totalQuestions * POINTS_PER_CORRECT;

    return {
      ...lesson,
      pointsReward: computedReward,
      totalQuestions,
      pointsPerQuestion: POINTS_PER_CORRECT,
      totalPointsAvailable: computedReward
    };
  });

  const stats = getActiveChildProgress();

  const handleSignOut = async () => {
    try {
      await logout?.();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      navigate('/sign-in-sign-up');
    }
  };

  const handleAuthRequired = (targetPath) => {
    setPendingRoute(targetPath);
    setShowAuthModal(true);
  };

  const handleAuthenticate = (targetPath) => {
    setUser(prev => (prev ? { ...prev, isParent: true } : prev));
    navigate(targetPath);
  };

  const handleLessonSelect = (lesson) => {
    const status = getLessonStatus(lesson);
    if (status === 'unlocked' || status === 'current' || status === 'completed') {
      setSelectedLesson(lesson);
    }
  };

  const handleLessonComplete = (lessonId, result = {}) => {
    const {
      scorePercentage = 0,
      correctAnswers = 0,
      totalQuestions = 0,
      pointsEarned: rawPointsEarned,
      totalPoints: rawTotalPoints
    } = result || {};

    const computedPointsEarned = typeof rawPointsEarned === 'number'
      ? rawPointsEarned
      : correctAnswers * POINTS_PER_CORRECT;

    const computedTotalPoints = typeof rawTotalPoints === 'number'
      ? rawTotalPoints
      : totalQuestions * POINTS_PER_CORRECT;

    // Update lesson progress via context for active child
    const progressSummary = updateLessonProgress(lessonId, {
      completed: true,
      progress: 100,
      score: scorePercentage,
      correctAnswers,
      totalQuestions,
      pointsEarned: computedPointsEarned,
      totalPointsAvailable: computedTotalPoints
    });

  const currentPoints = totalPoints;
    const nextPoints = Math.max(0, currentPoints + computedPointsEarned);

    if (currentUser?.activeChild?.id) {
      updateActiveChildPoints(nextPoints, progressSummary);
    }

    // Update local user state as well for immediate UI feedback
    setUser(prev => {
      if (prev) {
        const updatedActiveChild = prev?.activeChild
          ? { ...prev.activeChild, points: nextPoints }
          : prev?.activeChild;

        return {
          ...prev,
          points: nextPoints,
          activeChild: updatedActiveChild
        };
      }

      return mapUserFromAuth(currentUser, nextPoints) ?? prev;
    });

    setSelectedLesson(null);
    console.log(
      `Lesson ${lessonId} completed: ${scorePercentage}% score, ${computedPointsEarned} points earned for child: ${currentUser?.activeChild?.name || 'default'}`
    );
  };

  const getLessonStatus = (lesson) => {
    const progress = lessonProgress[lesson?.id];
    if (progress?.completed) return 'completed';
    if (progress?.progress > 0) return 'current';
  if (lesson?.pointsRequired <= userPoints) return 'unlocked';
    return 'locked';
  };

  const getLessonProgress = (lesson) => {
    return lessonProgress[lesson?.id] || { completed: false, progress: 0, score: 0 };
  };

  const filteredLessons = lessonsWithPoints?.filter(lesson => {
    if (filters?.difficulty?.length > 0 && !filters?.difficulty?.includes(lesson?.difficulty)) {
      return false;
    }
    if (filters?.category?.length > 0 && !filters?.category?.includes(lesson?.category)) {
      return false;
    }
    if (filters?.duration?.length > 0) {
      const maxDuration = Math.max(...filters?.duration?.map(d => parseInt(d)));
      if (lesson?.duration > maxDuration) {
        return false;
      }
    }
    if (filters?.status?.length > 0) {
      const status = getLessonStatus(lesson);
      const statusMap = {
        'completed': 'completed',
        'current': 'in-progress',
        'unlocked': 'not-started',
        'locked': 'not-started'
      };
      if (!filters?.status?.includes(statusMap?.[status])) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} onSignOut={handleSignOut} />
      <div className="flex">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          user={user}
          onAuthRequired={handleAuthRequired}
        />
        
        <main className="flex-1 pt-16 lg:ml-60">
          <div className="p-6 max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
              <div className="mb-4 lg:mb-0">
                <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
                  Interactive Lessons
                </h1>
                <p className="text-lg font-body text-muted-foreground">
                  Learn sign language through structured, engaging lessons
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <Button
                  variant={showStats ? 'default' : 'outline'}
                  size="sm"
                  iconName="BarChart3"
                  iconPosition="left"
                  onClick={() => setShowStats(!showStats)}
                >
                  Stats
                </Button>
                <Button
                  variant={showFilters ? 'default' : 'outline'}
                  size="sm"
                  iconName="Filter"
                  iconPosition="left"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  Filters
                </Button>
              </div>
            </div>

            {/* Content Layout */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
              {/* Sidebar Panels */}
              <div className="xl:col-span-1 space-y-6">
                {/* Filters Panel */}
                {showFilters && (
                  <LessonFilters
                    filters={filters}
                    onFilterChange={setFilters}
                    onClearFilters={() => setFilters({ difficulty: [], category: [], duration: [], status: [] })}
                  />
                )}
                
                {/* Stats Panel */}
                {showStats && (
                  <LessonStats stats={stats} />
                )}
                
                {/* Points Progress */}
                <div className="bg-card border border-border rounded-lg p-4 shadow-md">
                  <div className="flex items-center space-x-3 mb-3">
                    <Icon name="Star" size={20} className="text-accent" />
                    <div>
                      <h3 className="font-body font-medium text-card-foreground">
                        Your Points
                      </h3>
                      <p className="text-2xl font-heading font-bold text-primary">
                        {totalPoints}
                      </p>
                      <p className="text-xs font-caption text-muted-foreground">
                        Total points earned across lessons
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-caption text-muted-foreground">
                      <span>Progress to next reward</span>
                      <span>{totalPoints}/500</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-accent to-primary transition-all duration-500"
                        style={{ width: `${(totalPoints / 500) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="xl:col-span-3">
                {selectedLesson ? (
                  <LessonContent
                    lesson={selectedLesson}
                    onComplete={handleLessonComplete}
                    onClose={() => setSelectedLesson(null)}
                    userProgress={{}}
                  />
                ) : (
                  <div className="space-y-6">
                    {/* Results Summary */}
                    <div className="bg-card border border-border rounded-lg p-6 shadow-md">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-heading font-semibold text-card-foreground">
                          Lesson Results
                        </h2>
                        <span className="text-sm font-caption text-muted-foreground">
                          {filteredLessons?.length} of {lessonsWithPoints?.length} lessons
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-heading font-bold text-success">
                            {stats.completedLessons}
                          </p>
                          <p className="text-xs font-caption text-muted-foreground">Completed</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-heading font-bold text-primary">
                            {stats.inProgressLessons}
                          </p>
                          <p className="text-xs font-caption text-muted-foreground">In Progress</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-heading font-bold text-accent">
                            {stats.notStartedLessons}
                          </p>
                          <p className="text-xs font-caption text-muted-foreground">Not Started</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-heading font-bold text-warning">
                            {stats.averageScore}%
                          </p>
                          <p className="text-xs font-caption text-muted-foreground">Avg Score</p>
                        </div>
                      </div>
                    </div>

                    {/* Lesson Timeline */}
                    <LessonTimeline
                      lessons={filteredLessons.map(lesson => ({
                        ...lesson,
                        ...getLessonProgress(lesson)
                      }))}
                      currentLessonId={filteredLessons?.find(l => getLessonProgress(l)?.progress > 0 && !getLessonProgress(l)?.completed)?.id}
                      onLessonSelect={handleLessonSelect}
                      userPoints={userPoints}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
      {/* Auth Gate Modal */}
      <AuthGateModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthenticate={handleAuthenticate}
        targetPath={pendingRoute}
      />
    </div>
  );
};

export default InteractiveLessons;