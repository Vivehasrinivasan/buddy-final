import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import WordCard from './WordCard';
import WordDetailModal from './WordDetailModal';

const WordGrid = ({ 
  words = [],
  loading = false,
  hasMore = true,
  onLoadMore = () => {},
  onWordClick = () => {},
  onBookmark = () => {},
  className = '' 
}) => {
  const [loadingMore, setLoadingMore] = useState(false);
  const [expandedWordId, setExpandedWordId] = useState(null);
  const [selectedWord, setSelectedWord] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const observerRef = useRef(null);
  const loadingRef = useRef(null);

  useEffect(() => {
    if (expandedWordId == null) return;
    const wordStillVisible = words?.some((word) => word?.id === expandedWordId);
    if (!wordStillVisible) {
      setExpandedWordId(null);
    }
  }, [words, expandedWordId]);

  useEffect(() => {
    if (!selectedWord) return;
    const stillPresent = words?.some((word) => word?.id === selectedWord?.id);
    if (!stillPresent) {
      setSelectedWord(null);
    }
  }, [words, selectedWord]);

  // Intersection Observer for infinite scroll
  const handleObserver = useCallback((entries) => {
    const [target] = entries;
    if (target?.isIntersecting && hasMore && !loading && !loadingMore) {
      setLoadingMore(true);
      onLoadMore()?.finally(() => {
        setLoadingMore(false);
      });
    }
  }, [hasMore, loading, loadingMore, onLoadMore]);

  useEffect(() => {
    const element = loadingRef?.current;
    const option = {
      root: null,
      rootMargin: '20px',
      threshold: 0
    };

    observerRef.current = new IntersectionObserver(handleObserver, option);
    if (element) observerRef?.current?.observe(element);

    return () => {
      if (observerRef?.current && element) {
        observerRef?.current?.unobserve(element);
      }
    };
  }, [handleObserver]);

  // Skeleton loading component
  const SkeletonCard = () => (
    <div className="bg-card border border-border rounded-lg overflow-hidden animate-pulse">
      <div className="aspect-video bg-muted"></div>
      <div className="p-4 space-y-3">
        <div className="h-4 bg-muted rounded w-3/4"></div>
        <div className="h-3 bg-muted rounded w-1/2"></div>
        <div className="h-8 bg-muted rounded w-full"></div>
      </div>
    </div>
  );

  const handleToggleWord = (word) => {
    if (!word) return;

    if (viewMode === 'grid') {
      // In grid mode, always show the modal with the selected word
      setSelectedWord(selectedWord?.id === word?.id ? null : word);
      setExpandedWordId(word?.id ?? null);
      onWordClick?.(word);
      return;
    }

    setExpandedWordId((prev) => {
      const next = prev === word?.id ? null : word?.id;
      if (next === word?.id) {
        onWordClick?.(word);
      }
      return next;
    });
  };

  const handleBookmarkClick = (event, wordId) => {
    event?.stopPropagation();
    onBookmark?.(wordId);
  };

  const handleViewModeChange = (mode) => {
    if (mode === viewMode) return;
    setViewMode(mode);
    setExpandedWordId(null);
    setSelectedWord(null);
  };

  const handleCloseModal = () => {
    setSelectedWord(null);
    setExpandedWordId(null);
  };

  if (loading && words?.length === 0) {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${className}`}>
        {[...Array(12)]?.map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (!loading && words?.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center py-16 ${className}`}>
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Icon name="Search" size={24} className="text-muted-foreground" />
        </div>
        <h3 className="font-heading font-semibold text-lg text-card-foreground mb-2">
          No words found
        </h3>
        <p className="font-body text-sm text-muted-foreground text-center max-w-md">
          Try adjusting your search terms or filters to find the sign language words you're looking for.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          iconName="RotateCcw"
          iconPosition="left"
          onClick={() => window.location?.reload()}
        >
          Reset Search
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Icon name="Grid3x3" size={16} className="text-muted-foreground" />
          <span className="font-body text-sm text-muted-foreground">
            {words?.length} word{words?.length !== 1 ? 's' : ''} found
          </span>
        </div>
        
        {/* View Options */}
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            aria-pressed={viewMode === 'grid'}
            onClick={() => handleViewModeChange('grid')}
            className={`w-8 h-8 transition-colors ${
              viewMode === 'grid'
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'text-muted-foreground hover:text-card-foreground'
            }`}
          >
            <Icon name="Grid3x3" size={16} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-pressed={viewMode === 'list'}
            onClick={() => handleViewModeChange('list')}
            className={`w-8 h-8 transition-colors ${
              viewMode === 'list'
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'text-muted-foreground hover:text-card-foreground'
            }`}
          >
            <Icon name="List" size={16} />
          </Button>
        </div>
      </div>
      {/* Word Grid/List */}
      {viewMode === 'grid' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {words?.map((word) => (
              <WordCard
                key={word?.id}
                word={word}
                onCardClick={() => handleToggleWord(word)}
                onBookmark={onBookmark}
              />
            ))}
          </div>
          <WordDetailModal
            word={selectedWord}
            isOpen={Boolean(selectedWord)}
            onClose={handleCloseModal}
            onBookmark={onBookmark}
            onMarkAsLearned={() => {}}
          />
        </>
      ) : (
        <div className="space-y-4">
          {words?.map((word) => {
            const isExpanded = expandedWordId === word?.id;

            return (
              <div
                key={word?.id}
                className={`bg-card border border-border rounded-lg overflow-hidden transition-shadow ${
                  isExpanded ? 'shadow-medium ring-1 ring-primary/20' : 'hover:shadow-sm'
                }`}
              >
                <div className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleWord(word)}
                      className="flex-1 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-heading font-semibold text-card-foreground">
                            {word?.word}
                          </span>
                          {word?.difficulty && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-caption ${
                                word?.difficulty === 'Easy'
                                  ? 'bg-success/10 text-success'
                                  : word?.difficulty === 'Medium'
                                  ? 'bg-warning/10 text-warning'
                                  : 'bg-destructive/10 text-destructive'
                              }`}
                            >
                              {word?.difficulty}
                            </span>
                          )}
                        </div>
                        <Icon
                          name={isExpanded ? 'ChevronUp' : 'ChevronDown'}
                          size={16}
                          className="text-muted-foreground flex-shrink-0"
                        />
                      </div>
                      {word?.category && (
                        <p className="text-xs font-caption text-muted-foreground mt-1">
                          Category: {word?.category}
                        </p>
                      )}
                      {word?.isLearned && (
                        <div className="flex items-center gap-1 mt-2 text-success text-xs font-caption">
                          <Icon name="CheckCircle" size={12} />
                          <span>Marked as learned</span>
                        </div>
                      )}
                    </button>

                    <div className="flex flex-col items-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-8 w-8 ${word?.isBookmarked ? 'text-primary' : 'text-muted-foreground hover:text-card-foreground'}`}
                        onClick={(event) => handleBookmarkClick(event, word?.id)}
                      >
                        <Icon
                          name={word?.isBookmarked ? 'Bookmark' : 'BookmarkPlus'}
                          size={16}
                          className={word?.isBookmarked ? 'fill-current' : ''}
                        />
                      </Button>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-5 space-y-4 border-t border-border bg-muted/10">
                    <p className="text-sm font-body text-card-foreground leading-relaxed">
                      {word?.description || 'No description available for this word yet.'}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <span className="text-xs font-caption uppercase tracking-wide text-muted-foreground">
                          Reference Image
                        </span>
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-card flex items-center justify-center">
                          <Image
                            src={word?.imageUrl || '/assets/images/no_image.png'}
                            alt={`Image reference for ${word?.word}`}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <span className="text-xs font-caption uppercase tracking-wide text-muted-foreground">
                          Animated Demonstration
                        </span>
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-card flex items-center justify-center">
                          {word?.gifUrl ? (
                            <Image
                              src={word?.gifUrl}
                              alt={`Animated sign for ${word?.word}`}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <div className="text-sm text-muted-foreground font-body">
                              No GIF available for this word.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* Loading More Indicator */}
      {(loadingMore || (hasMore && !loading)) && (
        <div 
          ref={loadingRef}
          className="flex items-center justify-center py-8 mt-6"
        >
          {loadingMore ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="font-body text-sm text-muted-foreground">
                Loading more words...
              </span>
            </div>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setLoadingMore(true);
                onLoadMore()?.finally(() => setLoadingMore(false));
              }}
              iconName="ChevronDown"
              iconPosition="right"
            >
              Load More Words
            </Button>
          )}
        </div>
      )}
      {/* End of Results */}
      {!hasMore && words?.length > 0 && (
        <div className="flex items-center justify-center py-8 mt-6 border-t border-border">
          <div className="flex items-center space-x-2">
            <Icon name="CheckCircle" size={16} className="text-success" />
            <span className="font-body text-sm text-muted-foreground">
              You've seen all available words
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default WordGrid;