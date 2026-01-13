// StrasEvent Theme - Couleurs et styles cohérents avec l'application web
export const colors = {
  // Couleurs principales
  primary: '#95C11F',        // Vert - actions principales, succès
  primaryDark: '#388E3C',    // Vert foncé - hover/pressed
  primaryLight: '#C8E6C9',   // Vert clair - backgrounds
  
  secondary: '#2196F3',      // Bleu - éléments interactifs
  secondaryDark: '#1976D2',  // Bleu foncé
  secondaryLight: '#BBDEFB', // Bleu clair
  
  danger: '#F44336',         // Rouge - suppression, erreurs
  dangerDark: '#D32F2F',
  dangerLight: '#FFEBEE',
  
  warning: '#FF9800',        // Orange - avertissements
  warningDark: '#F57C00',
  warningLight: '#FFF3E0',
  
  // Couleurs neutres
  background: '#F5F5F5',     // Fond de l'app
  surface: '#FFFFFF',        // Cartes, modales
  border: '#E0E0E0',         // Bordures
  
  // Textes
  textPrimary: '#212121',    // Texte principal
  textSecondary: '#757575',  // Texte secondaire
  textLight: '#FFFFFF',      // Texte sur fond foncé
  textMuted: '#9E9E9E',      // Texte désactivé
  
  // États
  success: '#4CAF50',
  error: '#F44336',
  info: '#2196F3',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
};

export const typography = {
  h1: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 20,
    fontWeight: 'bold' as const,
    color: colors.textPrimary,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  bodySmall: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: 11,
    color: colors.textMuted,
  },
};

// Styles communs pour les composants
export const commonStyles = {
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.md,
  },
  button: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonSecondary: {
    backgroundColor: colors.secondary,
  },
  buttonDanger: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    color: colors.textLight,
    fontWeight: '600' as const,
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    fontSize: 14,
    color: colors.textPrimary,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    ...shadows.md,
  },
};
