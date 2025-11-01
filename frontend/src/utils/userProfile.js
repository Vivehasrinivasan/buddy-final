export const deriveDisplayName = (authUser, fallback = 'User') => {
  if (!authUser) return fallback;

  if (authUser?.activeChild?.name) {
    return authUser.activeChild.name;
  }

  if (authUser?.name) {
    return authUser.name;
  }

  const combined = [authUser?.firstName, authUser?.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  if (combined) {
    return combined;
  }

  if (authUser?.email) {
    return authUser.email;
  }

  return fallback;
};

export const resolveUserPoints = (user, fallback = 0) => {
  if (!user) {
    return fallback ?? 0;
  }

  if (typeof user?.activeChild?.points === 'number') {
    return user.activeChild.points;
  }

  if (typeof user?.points === 'number') {
    return user.points;
  }

  return fallback ?? 0;
};

export const mapUserFromAuth = (authUser, fallbackPoints = 0) => {
  if (!authUser) return null;

  const displayName = deriveDisplayName(authUser);
  const activeChild = authUser?.activeChild ?? null;
  const resolvedPoints =
    typeof activeChild?.points === 'number'
      ? activeChild.points
      : typeof authUser?.points === 'number'
        ? authUser.points
        : fallbackPoints ?? 0;

  return {
    ...authUser,
    activeChild,
    name: displayName,
    displayName,
    points: resolvedPoints,
    isParent: authUser?.isParent ?? true
  };
};
