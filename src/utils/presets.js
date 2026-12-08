export const FILTERS = [
  {
    id: 'cpm35',
    label: 'CPM35',
    description: 'Soft 90s 35mm film: luminous glow, cyan shadows, rose-peach highlights',
    cssFilter: 'url(#svg-filter-cpm35)',
    previewSrc: '/assets/filters/cpm35.png'
  },
  {
    id: 'vintage',
    label: 'Vintage',
    description: 'Warm faded retro: milky lifted blacks, golden amber tone, soft vignette',
    cssFilter: 'url(#svg-filter-vintage)',
    previewSrc: '/assets/filters/vintage.png'
  },
  {
    id: 'bw',
    label: 'B/W',
    description: 'Dramatic pure black & white: red-filter skin glow, deep noir contrast',
    cssFilter: 'url(#svg-filter-bw)',
    previewSrc: '/assets/filters/bw.png'
  },
  {
    id: 'mono',
    label: 'Mono',
    description: 'Moody selenium-silver monochrome with rich single-hue tonal depth',
    cssFilter: 'url(#svg-filter-mono)',
    previewSrc: '/assets/filters/mono.png'
  },
  {
    id: 'kodak',
    label: 'Kodak',
    description: 'Rich Kodak Gold 200 warmth + retro orange LED date stamp',
    cssFilter: 'url(#svg-filter-kodak)',
    previewSrc: '/assets/filters/kodak.png'
  }
];

export const LAYOUTS = [
  { id: 'polaroid', label: 'Single Polaroid', count: 1 },
  { id: 'strip', label: 'Photo Strip (4)', count: 4 }
];

export const TIMER_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 3, label: '3s' }
];

export const FRAME_BACKGROUNDS = [
  {
    id: 'classic-cream',
    label: 'Classic Cream',
    type: 'solid',
    color: '#FAF5EA',
    textColor: '#1E1B18',
    swatchStyle: { background: '#FAF5EA' }
  },
  {
    id: 'classic-white',
    label: 'Classic White',
    type: 'solid',
    color: '#FFFFFF',
    textColor: '#141414',
    swatchStyle: { background: '#FFFFFF' }
  },
  {
    id: 'bw-polka',
    label: 'B&W Polka Dots',
    type: 'texture',
    textureUrl: '/assets/textures/bw-polka-dots.png',
    color: '#FCFAF5',
    textColor: '#141414',
    captionPill: true,
    swatchStyle: {
      backgroundImage: 'url(/assets/textures/bw-polka-dots.png)',
      backgroundSize: '42px 42px'
    }
  },
  {
    id: 'pastel-stripes',
    label: 'Pastel Stripes',
    type: 'texture',
    textureUrl: '/assets/textures/pastel-stripes.png',
    color: '#FFF8E8',
    textColor: '#1E1B18',
    captionPill: true,
    swatchStyle: {
      backgroundImage: 'url(/assets/textures/pastel-stripes.png)',
      backgroundSize: '48px 48px'
    }
  },
  {
    id: 'mono-stripes',
    label: 'Mono Diagonal',
    type: 'texture',
    textureUrl: '/assets/textures/mono-diagonal-stripes.png',
    color: '#F9F7F2',
    textColor: '#111111',
    captionPill: true,
    swatchStyle: {
      backgroundImage: 'url(/assets/textures/mono-diagonal-stripes.png)',
      backgroundSize: '40px 40px'
    }
  },
  {
    id: 'blue-denim',
    label: 'Blue Denim',
    type: 'texture',
    textureUrl: '/assets/textures/blue-denim.png',
    color: '#345891',
    textColor: '#FFFDF7',
    captionPill: false,
    swatchStyle: {
      backgroundImage: 'url(/assets/textures/blue-denim.png)',
      backgroundSize: '64px 64px'
    }
  },
  {
    id: 'olive-canvas',
    label: 'Olive Canvas',
    type: 'texture',
    textureUrl: '/assets/textures/dark-olive-canvas.png',
    color: '#444D32',
    textColor: '#FAF5EA',
    captionPill: false,
    swatchStyle: {
      backgroundImage: 'url(/assets/textures/dark-olive-canvas.png)',
      backgroundSize: '64px 64px'
    }
  },
  {
    id: 'star-border',
    label: 'Star Border',
    type: 'texture',
    textureUrl: '/assets/textures/star-border.png',
    color: '#FFE8F0',
    textColor: '#6D101B',
    captionPill: true,
    swatchStyle: {
      backgroundImage: 'url(/assets/textures/star-border.png)',
      backgroundSize: '52px 52px'
    }
  }
];

export const STICKERS = [
  { id: 'star', label: 'Star', src: '/assets/stickers/star.png' },
  { id: 'retro-flower', label: 'Flower', src: '/assets/stickers/retro-flower.png' },
  { id: 'sparkle', label: 'Sparkles', src: '/assets/stickers/sparkle.png' },
  { id: 'heart', label: 'Heart', src: '/assets/stickers/heart.png' },
  { id: 'butterfly', label: 'Butterfly', src: '/assets/stickers/butterfly.png' },
  { id: 'cherry', label: 'Cherries', src: '/assets/stickers/cherry.png' }
];
