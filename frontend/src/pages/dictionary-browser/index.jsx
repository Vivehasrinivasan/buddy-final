import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import AuthGateModal from '../../components/ui/AuthGateModal';
import AlphabetFilter from './components/AlphabetFilter';
import SearchBar from './components/SearchBar';
import FilterControls from './components/FilterControls';
import WordGrid from './components/WordGrid';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/FlaskAuthContext';
import { mapUserFromAuth } from '../../utils/userProfile';

import bathroomImage from '../../../assests/B/bathroom.jpg';
import bathroomGif from '../../../assests/B/Bathroom.gif';
import bookImage from '../../../assests/B/book.jpg';
import bookGif from '../../../assests/B/Book.gif';
import congratulationsImage from '../../../assests/C/Congratulation.jpg';
import congratulationsGif from '../../../assests/C/Congratulations.gif';
import driveImage from '../../../assests/D/Drive.jpg';
import driveGif from '../../../assests/D/Drive.gif';
import eraserImage from '../../../assests/E/Eraser.jpg';
import eraserGif from '../../../assests/E/Eraser.gif';
import houseImage from '../../../assests/H/House.jpg';
import houseGif from '../../../assests/H/House.gif';
import pencilImage from '../../../assests/P/Pencil.jpg';
import pencilGif from '../../../assests/P/Pencil.gif';
import phoneImage from '../../../assests/P/Phone.jpg';
import phoneGif from '../../../assests/P/Phone.gif';

const DictionaryBrowser = () => {
  const navigate = useNavigate();
  
  const { currentUser, logout } = useAuth();

  const user = useMemo(() => mapUserFromAuth(currentUser), [currentUser]);
  const [parentOverride, setParentOverride] = useState(false);

  useEffect(() => {
    setParentOverride(false);
  }, [currentUser?.id]);

  const resolvedUser = useMemo(() => {
    if (!user) return null;
    return {
      ...user,
      isParent: user?.isParent || parentOverride
    };
  }, [user, parentOverride]);

  // UI State
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTargetPath, setAuthTargetPath] = useState('');
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    status: ''
  });
  
  // Data State
  const [words, setWords] = useState([]);
  const [filteredWords, setFilteredWords] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const dictionaryWords = [
    {
      id: 'bathroom',
      word: 'Bathroom',
      category: 'Places',
      difficulty: 'Easy',
      description: 'Make a wiping motion with your T-hand to show the restroom sign. This is a crucial sign for everyday conversations.',
      imageUrl: bathroomImage,
      gifUrl: bathroomGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'book',
      word: 'Book',
      category: 'School',
      difficulty: 'Easy',
      description: 'Open both hands like a book to show reading time. A great sign for classroom routines and study sessions.',
      imageUrl: bookImage,
      gifUrl: bookGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: true
    },
    {
      id: 'congratulations',
      word: 'Congratulations',
      category: 'Celebrations',
      difficulty: 'Medium',
      description: 'Rotate your dominant hand to applaud someone’s success. Perfect for acknowledging goals and milestones.',
      imageUrl: congratulationsImage,
      gifUrl: congratulationsGif,
      hasGif: true,
      isBookmarked: true,
      isLearned: false
    },
    {
      id: 'drive',
      word: 'Drive',
      category: 'Transportation',
      difficulty: 'Medium',
      description: 'Pretend to hold a steering wheel to show movement. Use this sign when talking about trips or going somewhere.',
      imageUrl: driveImage,
      gifUrl: driveGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'eraser',
      word: 'Eraser',
      category: 'School',
      difficulty: 'Easy',
      description: 'Swipe lightly across your palm to mimic cleaning a chalkboard. Great for classroom clean-up discussions.',
      imageUrl: eraserImage,
      gifUrl: eraserGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'house',
      word: 'House',
      category: 'Places',
      difficulty: 'Easy',
      description: 'Outline a roof shape with both hands to indicate home. Useful when describing where people live.',
      imageUrl: houseImage,
      gifUrl: houseGif,
      hasGif: true,
      isBookmarked: true,
      isLearned: false
    },
    {
      id: 'pencil',
      word: 'Pencil',
      category: 'School',
      difficulty: 'Easy',
      description: 'Pretend to write across your palm to signal pencil. A core sign for homework, notes, and drawing time.',
      imageUrl: pencilImage,
      gifUrl: pencilGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: false
    },
    {
      id: 'phone',
      word: 'Phone',
      category: 'Technology',
      difficulty: 'Easy',
      description: 'Hold a Y-hand to your cheek like a receiver to show phone. Perfect for talking about calls or checking in.',
      imageUrl: phoneImage,
      gifUrl: phoneGif,
      hasGif: true,
      isBookmarked: false,
      isLearned: true
    }
  ];

  // Initialize data
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 400));
  setWords(dictionaryWords);
  setFilteredWords(dictionaryWords);
      setLoading(false);
    };

    loadInitialData();
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = [...words];

    // Apply letter filter
    if (selectedLetter) {
      filtered = filtered?.filter(word => 
        word?.word?.toUpperCase()?.startsWith(selectedLetter)
      );
    }

    // Apply search query
    if (searchQuery?.trim()) {
      const query = searchQuery?.toLowerCase();
      filtered = filtered?.filter(word =>
        word?.word?.toLowerCase()?.includes(query) ||
        word?.category?.toLowerCase()?.includes(query) ||
        word?.description?.toLowerCase()?.includes(query)
      );
    }

    // Apply category filter
    if (filters?.category) {
      filtered = filtered?.filter(word => 
        word?.category?.toLowerCase() === filters?.category?.toLowerCase()
      );
    }

    // Apply difficulty filter
    if (filters?.difficulty) {
      filtered = filtered?.filter(word => word?.difficulty === filters?.difficulty);
    }

    // Apply status filter
    if (filters?.status) {
      switch (filters?.status) {
        case 'learned':
          filtered = filtered?.filter(word => word?.isLearned);
          break;
        case 'bookmarked':
          filtered = filtered?.filter(word => word?.isBookmarked);
          break;
        case 'recent':
          // Mock recent filter - in real app would check recent activity
          filtered = filtered?.slice(0, 4);
          break;
      }
    }

    setFilteredWords(filtered);

    // Update suggestions for search
    if (searchQuery?.trim()) {
      const searchSuggestions = words?.filter(word => 
          word?.word?.toLowerCase()?.includes(searchQuery?.toLowerCase()) &&
          word?.word?.toLowerCase() !== searchQuery?.toLowerCase()
        )?.slice(0, 5)?.map(word => ({
          id: word?.id,
          word: word?.word,
          category: word?.category
        }));
      setSuggestions(searchSuggestions);
    } else {
      setSuggestions([]);
    }
  }, [words, selectedLetter, searchQuery, filters]);

  const handleSignOut = async () => {
    try {
      await logout?.();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      navigate('/sign-in-sign-up');
    }
  };

  // Event Handlers
  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleAuthRequired = (targetPath) => {
    setAuthTargetPath(targetPath);
    setAuthModalOpen(true);
  };

  const handleAuthenticate = (targetPath) => {
    setParentOverride(true);
    setAuthModalOpen(false);
    setAuthTargetPath('');

    if (targetPath) {
      navigate(targetPath);
    }
  };

  const handleLetterSelect = (letter) => {
    setSelectedLetter(letter === selectedLetter ? '' : letter);
    setSearchQuery('');
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    setSelectedLetter('');
  };

  const handleSuggestionSelect = (suggestion) => {
    setSearchQuery(suggestion?.word);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      category: '',
      difficulty: '',
      status: ''
    });
    setSearchQuery('');
    setSelectedLetter('');
  };

  const handleBookmark = (wordId) => {
    setWords(prevWords =>
      prevWords?.map(word =>
        word?.id === wordId
          ? { ...word, isBookmarked: !word?.isBookmarked }
          : word
      )
    );
  };

  const handleLoadMore = useCallback(async () => {
    // Simulate loading more data
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In a real app, this would fetch more data from API
    const nextPage = currentPage + 1;
    if (nextPage > 3) {
      setHasMore(false);
      return;
    }
    
    setCurrentPage(nextPage);
    // Mock: no additional words to add in this demo
  }, [currentPage]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header 
        user={resolvedUser}
        onSignOut={handleSignOut}
      />
      {/* Sidebar */}
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggle={handleSidebarToggle}
        user={resolvedUser}
        onAuthRequired={handleAuthRequired}
      />
      {/* Main Content */}
      <main className="pt-16 lg:ml-60">
        <div className="p-6 space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-heading font-bold text-foreground">
                Sign Language Dictionary
              </h1>
              <p className="font-body text-muted-foreground mt-1">
                Explore and learn sign language vocabulary with visual demonstrations
              </p>
            </div>
            
            {/* Category Filter - Top Right */}
            <div className="hidden md:block">
              <FilterControls
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={handleClearFilters}
              />
            </div>
          </div>

          {/* Search and Filters */}
          <div className="space-y-4">
            {/* Search Bar */}
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              suggestions={suggestions}
              onSuggestionSelect={handleSuggestionSelect}
            />

            {/* Alphabet Filter */}
            <AlphabetFilter
              selectedLetter={selectedLetter}
              onLetterSelect={handleLetterSelect}
            />
          </div>

          {/* Results Summary */}
          {(searchQuery || selectedLetter || Object.values(filters)?.some(f => f)) && (
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Icon name="Filter" size={16} className="text-muted-foreground" />
                  <span className="font-body text-sm text-muted-foreground">
                    Active filters:
                  </span>
                  {searchQuery && (
                    <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-caption">
                      Search: "{searchQuery}"
                    </span>
                  )}
                  {selectedLetter && (
                    <span className="bg-secondary/10 text-secondary px-2 py-1 rounded-full text-xs font-caption">
                      Letter: {selectedLetter}
                    </span>
                  )}
                  {filters?.category && (
                    <span className="bg-accent/10 text-accent-foreground px-2 py-1 rounded-full text-xs font-caption">
                      Category: {filters?.category}
                    </span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  iconName="X"
                  iconPosition="left"
                  iconSize={14}
                >
                  Clear All
                </Button>
              </div>
            </div>
          )}

          {/* Word Grid */}
          <WordGrid
            words={filteredWords}
            loading={loading}
            hasMore={hasMore}
            onLoadMore={handleLoadMore}
            onBookmark={handleBookmark}
          />
        </div>
      </main>
      {/* Modals */}
      <AuthGateModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticate={handleAuthenticate}
        targetPath={authTargetPath}
      />
    </div>
  );
};

export default DictionaryBrowser;