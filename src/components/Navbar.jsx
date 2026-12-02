import React from 'react';
import { useTheme } from '../context/ThemeContext';

export function Navbar({
  currentView,
  onNavigate,
  portalTag = 'KILELESHWA • NAIROBI',
  roleBadge = null,
  navItems = [],
}) {
  const { theme, toggleTheme } = useTheme();