---
inclusion: always
---

# Gemini-Inspired Theme Guide

This document defines the design system and aesthetic principles for creating a Gemini-inspired UI/UX with glassmorphism, dynamic gradients, and minimalist layouts.

## Core Philosophy

- **Dark Mode First**: Deep charcoals with vibrant, shifting accents
- **Airy & Intelligent**: Clean, spacious layouts that feel responsive
- **Center-Weighted**: Focus on interaction points and content
- **Glassmorphic**: Transparent, blurred surfaces with subtle depth

## Color Palette: "The Celestial Spark"

### Primary Colors
```css
--bg-primary: #131314;        /* Deep matte black/grey */
--bg-surface: #1E1F20;        /* Card/surface color for depth */
--text-primary: #E3E3E3;      /* Off-white, reduces eye strain */
--text-secondary: #A0A0A0;    /* Muted text */
```

### Accent Gradient
```css
--accent-gradient: linear-gradient(70deg, #4285f4, #9b72cb, #d96570);
--accent-blue: #4285f4;
--accent-purple: #9b72cb;
--accent-pink: #d96570;
```

### Transparency & Borders
```css
--glass-bg: rgba(30, 31, 32, 0.7);
--border-subtle: rgba(255, 255, 255, 0.1);
--border-accent: rgba(66, 133, 244, 0.3);
```

## UI Components

### Glassmorphic Surfaces
```css
.glass-surface {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--border-subtle);
  border-radius: 24px; /* Highly rounded corners */
}
```

### Floating Input Rail
```css
.floating-input {
  background: var(--glass-bg);
  backdrop-filter: blur(15px);
  border: 1px solid var(--border-accent);
  border-radius: 32px; /* Pill-shaped */
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  /* Soft glow instead of harsh shadow */
}
```

### Sidebar Navigation
```css
.sidebar {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border-right: 1px solid var(--border-subtle);
  /* Transparent layering effect */
}
```

## Design Principles

### Corner Radius
- **Standard Elements**: 24px+ (highly rounded)
- **Buttons/Pills**: 32px+ (pill-shaped)
- **Cards**: 20-24px
- **Small Elements**: 16px minimum

### Borders & Strokes
- Use semi-transparent borders: `rgba(255, 255, 255, 0.1)`
- Gradient strokes for accent elements
- Avoid solid color borders

### Depth & Shadows
- **Primary Method**: Layered blur with `backdrop-filter`
- **Soft Glows**: `box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3)`
- **Avoid**: Traditional harsh drop shadows

### Typography
- **Font Family**: Google Sans, Inter, or Poppins (clean, geometric)
- **Primary Text**: #E3E3E3
- **Secondary Text**: #A0A0A0
- **Hierarchy**: Use size and opacity, not color changes

## Micro-Interactions & Motion

### Hover Effects
```css
.interactive-element:hover {
  transform: scale(1.02);
  box-shadow: 0 12px 40px rgba(66, 133, 244, 0.2);
  transition: all 0.2s ease-out;
}
```

### Loading States
```css
.thinking-shimmer {
  background: linear-gradient(
    90deg,
    transparent,
    rgba(66, 133, 244, 0.3),
    transparent
  );
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
```

### Text Reveal Animation
```css
.typewriter-reveal {
  animation: fadeInUp 0.6s ease-out forwards;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

## Implementation Guidelines

### Layout Structure
- Use center-weighted layouts
- Generous whitespace (24px+ margins)
- Floating elements over fixed positioning
- Responsive breakpoints with consistent spacing

### Component Hierarchy
1. **Background**: Deep matte (#131314)
2. **Surface Layer**: Cards and panels (#1E1F20 + glass effect)
3. **Interactive Layer**: Buttons, inputs (gradient accents)
4. **Content Layer**: Text and media

### Accessibility Considerations
- Maintain 4.5:1 contrast ratio minimum
- Ensure glassmorphic elements don't obscure important content
- Provide fallbacks for `backdrop-filter` support
- Test with reduced motion preferences

## CSS Custom Properties Setup

```css
:root {
  /* Colors */
  --bg-primary: #131314;
  --bg-surface: #1E1F20;
  --text-primary: #E3E3E3;
  --text-secondary: #A0A0A0;
  
  /* Gradients */
  --accent-gradient: linear-gradient(70deg, #4285f4, #9b72cb, #d96570);
  
  /* Glass Effects */
  --glass-bg: rgba(30, 31, 32, 0.7);
  --border-subtle: rgba(255, 255, 255, 0.1);
  --border-accent: rgba(66, 133, 244, 0.3);
  
  /* Spacing */
  --radius-sm: 16px;
  --radius-md: 24px;
  --radius-lg: 32px;
  --spacing-xs: 8px;
  --spacing-sm: 16px;
  --spacing-md: 24px;
  --spacing-lg: 32px;
  --spacing-xl: 48px;
}
```

## Browser Support Notes

- `backdrop-filter` requires fallbacks for older browsers
- Use `@supports` queries for progressive enhancement
- Test glassmorphic effects across different backgrounds
- Ensure gradient performance on mobile devices