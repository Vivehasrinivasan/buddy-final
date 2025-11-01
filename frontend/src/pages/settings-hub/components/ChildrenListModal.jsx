import React, { useEffect, useMemo, useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import ChildControlModal from './ChildControlModal';

const gradeLabels = {
  preschool: 'Preschool',
  kindergarten: 'Kindergarten',
  'grade-1': 'Grade 1',
  'grade-2': 'Grade 2',
  'grade-3': 'Grade 3',
  'grade-4': 'Grade 4',
  'grade-5': 'Grade 5',
};

const formatGrade = (gradeLevel) => {
  if (!gradeLevel) return 'Not specified';
  return gradeLabels[gradeLevel] || gradeLevel;
};

const formatTimestamp = (value) => {
  if (!value) return 'Not available';
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    return value;
  }
};

const resolveAvatar = (child) => {
  if (!child) return '?';
  if (child.avatar) return child.avatar.slice(0, 2).toUpperCase();
  if (child.name) return child.name.charAt(0).toUpperCase();
  return '?';
};

const getProgressValue = (child, key) => {
  if (!child) return 0;
  if (child[key] != null) return child[key];
  if (child.progress && child.progress[key] != null) return child.progress[key];
  return 0;
};

const ChildrenListModal = ({
  isOpen,
  onClose = () => {},
  children = [],
  activeChildId,
  onSetActiveChild = async () => {},
  onDeleteChild = async () => {},
  onAddChild = () => {},
  onUpdateChildControls = () => {},
  isLoading = false,
  loadError = '',
}) => {
  const normalizeControls = (controls = {}) => {
    const {
      contentRestrictions,
      difficulty,
      ...rest
    } = controls || {};

    return rest;
  };

  const childList = useMemo(
    () => (Array.isArray(children) ? children : []),
    [children]
  );
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [showChildControls, setShowChildControls] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [actionState, setActionState] = useState({ type: null, childId: null });
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const selectedChild = useMemo(() => {
    const child = childList.find((item) => item.id === selectedChildId);
    if (!child) return null;
    return {
      ...child,
      controls: normalizeControls(child.controls)
    };
  }, [childList, selectedChildId]);

  const activeChild = useMemo(
  () => childList.find((child) => child.id === activeChildId) || null,
  [childList, activeChildId]
  );

  useEffect(() => {
    if (!isOpen) {
      setSelectedChildId(null);
      setShowDeleteConfirm(null);
      setShowChildControls(false);
      setFeedbackMessage('');
      setErrorMessage('');
      setActionState({ type: null, childId: null });
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedChildId) {
      const exists = childList.some((child) => child.id === selectedChildId);
      if (!exists) {
        setSelectedChildId(null);
        setShowChildControls(false);
      }
    }
  }, [childList, selectedChildId]);

  if (!isOpen) {
    return null;
  }

  const handleChildClick = (child) => {
    setSelectedChildId(child.id);
    setShowChildControls(true);
  };

  const handleSetActive = async (childId) => {
    setActionState({ type: 'activate', childId });
    setErrorMessage('');
    setFeedbackMessage('');

    try {
      await onSetActiveChild(childId);
      const childName = childList.find((child) => child.id === childId)?.name || 'Child';
      setFeedbackMessage(`${childName} is now the active child.`);
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to update active child.');
    } finally {
      setActionState({ type: null, childId: null });
    }
  };

  const handleDeleteChild = (childId) => {
    setShowDeleteConfirm(childId);
  };

  const confirmDeleteChild = async () => {
    if (!showDeleteConfirm) return;

    setActionState({ type: 'delete', childId: showDeleteConfirm });
    setErrorMessage('');
    setFeedbackMessage('');

  const childName = childList.find((child) => child.id === showDeleteConfirm)?.name || 'Child';

    try {
      await onDeleteChild(showDeleteConfirm);
      setFeedbackMessage(`${childName} has been removed.`);
      setShowDeleteConfirm(null);
      if (selectedChildId === showDeleteConfirm) {
        setSelectedChildId(null);
        setShowChildControls(false);
      }
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to remove child.');
    } finally {
      setActionState({ type: null, childId: null });
    }
  };

  const handleControlsUpdate = async (childId, updates) => {
    try {
      await onUpdateChildControls(childId, normalizeControls(updates));
      setFeedbackMessage('Control settings updated.');
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to update control settings.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-card rounded-lg border border-border shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Icon name="Users" size={24} className="text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-heading font-bold text-card-foreground">
                  Children List
                </h2>
                <p className="text-sm text-muted-foreground">
                  Manage all child profiles under your account
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={onAddChild}>
                <Icon name="UserPlus" size={16} className="mr-2" />
                Add Child
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <Icon name="X" size={20} />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {(feedbackMessage || errorMessage || loadError) && (
              <div className="space-y-3 mb-4">
                {feedbackMessage && (
                  <div className="rounded-lg border border-success/20 bg-success/5 px-4 py-3 text-sm text-success">
                    {feedbackMessage}
                  </div>
                )}
                {(errorMessage || loadError) && (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                    {errorMessage || loadError}
                  </div>
                )}
              </div>
            )}

            {isLoading ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Loading child profiles…
              </div>
            ) : childList.length === 0 ? (
              /* No Children State */
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon name="UserPlus" size={32} className="text-muted-foreground" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-card-foreground mb-2">
                  No Children Added
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your first child profile to get started with BuddySign
                </p>
                <Button onClick={onAddChild}>
                  <Icon name="Plus" size={16} className="mr-2" />
                  Add New Child
                </Button>
              </div>
            ) : (
              /* Children List */
              <div className="space-y-6">
                {/* Active Child Indicator */}
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <Icon name="Star" size={20} className="text-primary" />
                    <div>
                      <h3 className="text-sm font-body font-semibold text-card-foreground">
                        Currently Active Child
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {activeChild ? `${activeChild.name} - All app content is personalized for this child` : 'No active child selected'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Children Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {childList.map((child) => (
                    <div
                      key={child.id}
                      className={`
                        bg-card border rounded-lg p-6 transition-all duration-200 hover:shadow-md relative
                        ${child.id === activeChildId ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'border-border'}
                      `}
                    >
                      {/* Active Badge */}
                        {child.id === activeChildId && (
                        <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full font-semibold">
                          Active
                        </div>
                      )}

                      {/* Child Info */}
                      <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white text-lg font-bold">
                              {resolveAvatar(child)}
                            </div>
                            <div>
                              <h3 className="font-body font-semibold text-card-foreground">
                                {child.name}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {child.age ? `${child.age} years` : 'Age not set'} • {formatGrade(child.gradeLevel)}
                              </p>
                            </div>
                          </div>
                          
                          {/* Delete Button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteChild(child.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Icon name="Trash2" size={16} />
                          </Button>
                        </div>

                        {/* Details */}
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Favorite Color:</span>
                            <span className="text-card-foreground">{child.favoriteColor || 'Not set'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Joined:</span>
                            <span className="text-card-foreground">{formatTimestamp(child.createdAt)}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Lessons Done:</span>
                            <span className="text-card-foreground">{getProgressValue(child, 'lessonsCompleted')}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-2 pt-2 border-t border-border">
                          {child.id !== activeChildId && (
                            <Button
                              variant="outline"
                              size="sm"
                              fullWidth
                              onClick={() => handleSetActive(child.id)}
                              disabled={actionState.type === 'activate' && actionState.childId === child.id}
                            >
                              <Icon name="Star" size={14} className="mr-2" />
                              {actionState.type === 'activate' && actionState.childId === child.id ? 'Updating…' : 'Set as Active Child'}
                            </Button>
                          )}
                          
                          <Button
                            variant={child.id === activeChildId ? "default" : "outline"}
                            size="sm"
                            fullWidth
                            onClick={() => handleChildClick(child)}
                          >
                            <Icon name="Settings" size={14} className="mr-2" />
                            Manage Controls
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-60 p-4">
          <div className="bg-card rounded-lg border border-border shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
                  <Icon name="AlertTriangle" size={24} className="text-destructive" />
                </div>
                <div>
                  <h3 className="text-lg font-heading font-bold text-card-foreground">
                    Remove Child Profile
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    This action cannot be undone
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <p className="text-sm font-body text-card-foreground">
                  Are you sure you want to remove <strong>{childList.find(c => c.id === showDeleteConfirm)?.name}</strong>?
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 pl-4">
                  <li>• All learning progress will be permanently deleted</li>
                  <li>• Profile settings and preferences will be lost</li>
                  <li>• This child will no longer have access to the app</li>
                </ul>
              </div>

              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setShowDeleteConfirm(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  fullWidth
                  onClick={confirmDeleteChild}
                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                  disabled={actionState.type === 'delete'}
                >
                  <Icon name="Trash2" size={16} className="mr-2" />
                  {actionState.type === 'delete' ? 'Removing…' : 'Remove Child'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Child Controls Modal - Rendered separately to appear on top */}
      <ChildControlModal
        isOpen={showChildControls}
        onClose={() => {
          setShowChildControls(false);
          setSelectedChildId(null);
        }}
        child={selectedChild}
        onUpdate={handleControlsUpdate}
        isActive={selectedChild?.id === activeChildId}
      />
    </>
  );
};

export default ChildrenListModal;