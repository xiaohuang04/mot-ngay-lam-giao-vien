// js/icons.js - Bộ icon phẳng hiện đại (Flat Duotone SVG — không gradient, không bóng mờ)
window.GameIcons = (function () {
  function svgWrap(inner, size = 20, extraClass = '') {
    return `<svg class="ico3d ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  function icon(name, size = 20, extraClass = '') {
    switch (name) {
      case 'energy':
        return svgWrap(`
          <path d="M13.5 2.5L4.8 13.5H11.5L10.3 21.5L19.2 10.5H12.5L13.5 2.5Z" fill="#F2A92C" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'morale':
        return svgWrap(`
          <circle cx="12" cy="12" r="9.2" fill="#D4EFE4" stroke="#183E37" stroke-width="1.7"/>
          <circle cx="9" cy="10.2" r="1.25" fill="#183E37"/>
          <circle cx="15" cy="10.2" r="1.25" fill="#183E37"/>
          <path d="M8.5 14.5C9.5 16.5 14.5 16.5 15.5 14.5" stroke="#183E37" stroke-width="1.75" stroke-linecap="round"/>
        `, size, extraClass);

      case 'quality':
        return svgWrap(`
          <path d="M2.5 9.5L12 5L21.5 9.5L12 14L2.5 9.5Z" fill="#2D9A72" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M6.2 11.4V16.4C6.2 17.8 8.8 19.2 12 19.2C15.2 19.2 17.8 17.8 17.8 16.4V11.4" fill="#D4EFE4" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M20 10.5V16.8" stroke="#E09624" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="20" cy="17.6" r="1.4" fill="#E09624"/>
        `, size, extraClass);

      case 'reputation':
        return svgWrap(`
          <path d="M12 2.8L14.8 8.5L21.1 9.4L16.5 13.8L17.6 20.1L12 17.1L6.4 20.1L7.5 13.8L2.9 9.4L9.2 8.5L12 2.8Z" fill="#F2B83B" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'money':
        return svgWrap(`
          <rect x="2.5" y="5.5" width="19" height="13" rx="3" fill="#D4EFE4" stroke="#183E37" stroke-width="1.7"/>
          <circle cx="12" cy="12" r="3.2" fill="#2D9A72" stroke="#183E37" stroke-width="1.5"/>
          <circle cx="6.2" cy="12" r="1" fill="#183E37"/>
          <circle cx="17.8" cy="12" r="1" fill="#183E37"/>
        `, size, extraClass);

      case 'bag':
        return svgWrap(`
          <path d="M8.8 7.5V5.8C8.8 4.6 9.8 3.8 11 3.8H13C14.2 3.8 15.2 4.6 15.2 5.8V7.5" stroke="#183E37" stroke-width="1.75" stroke-linecap="round"/>
          <rect x="3.5" y="7.5" width="17" height="13" rx="3.2" fill="#FBDCD3" stroke="#183E37" stroke-width="1.7"/>
          <path d="M3.5 12.2H20.5" stroke="#183E37" stroke-width="1.6"/>
          <rect x="10.2" y="10.8" width="3.6" height="2.8" rx="1" fill="#D95B38" stroke="#183E37" stroke-width="1.4"/>
        `, size, extraClass);

      case 'soundOn':
        return svgWrap(`
          <path d="M3.8 9.6H7.6L12.8 5.2V18.8L7.6 14.4H3.8C3.2 14.4 2.8 14 2.8 13.4V10.6C2.8 10 3.2 9.6 3.8 9.6Z" fill="#D4EFE4" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M15.8 9C17.2 10.4 17.2 13.6 15.8 15" stroke="#2D9A72" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M18.6 6.6C21 9.1 21 14.9 18.6 17.4" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
        `, size, extraClass);

      case 'soundOff':
        return svgWrap(`
          <path d="M3.8 9.6H7.6L12.8 5.2V18.8L7.6 14.4H3.8C3.2 14.4 2.8 14 2.8 13.4V10.6C2.8 10 3.2 9.6 3.8 9.6Z" fill="#E5E9E7" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M16.2 9.2L21 14.8M21 9.2L16.2 14.8" stroke="#D95B38" stroke-width="1.9" stroke-linecap="round"/>
        `, size, extraClass);

      case 'settings':
        return svgWrap(`
          <circle cx="12" cy="12" r="7.5" fill="#E9F2EE" stroke="#183E37" stroke-width="1.75" stroke-dasharray="3.1 2.2"/>
          <circle cx="12" cy="12" r="3.2" fill="#2D9A72" stroke="#183E37" stroke-width="1.6"/>
        `, size, extraClass);

      case 'morning':
        return svgWrap(`
          <circle cx="12" cy="12" r="4.6" fill="#F2B83B" stroke="#183E37" stroke-width="1.65"/>
          <path d="M12 2.8V5M12 19V21.2M2.8 12H5M19 12H21.2M5.5 5.5L7.1 7.1M16.9 16.9L18.5 18.5M18.5 5.5L16.9 7.1M7.1 16.9L5.5 18.5" stroke="#E09624" stroke-width="1.8" stroke-linecap="round"/>
        `, size, extraClass);

      case 'noon':
        return svgWrap(`
          <circle cx="12" cy="12" r="6.2" fill="#F2B83B" stroke="#183E37" stroke-width="1.7"/>
          <circle cx="12" cy="12" r="2.6" fill="#FCECC8"/>
        `, size, extraClass);

      case 'afternoon':
        return svgWrap(`
          <circle cx="15.5" cy="8.5" r="4" fill="#F2A92C" stroke="#183E37" stroke-width="1.6"/>
          <path d="M6.2 18.5H17.2C19.1 18.5 20.6 17.1 20.6 15.3C20.6 13.7 19.3 12.3 17.7 12.2C17.1 10 15.1 8.5 12.8 8.5C10.1 8.5 7.9 10.5 7.7 13.1C5.8 13.3 4.4 14.8 4.4 16.6C4.4 17.7 5.2 18.5 6.2 18.5Z" fill="#FAF5EA" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'evening':
        return svgWrap(`
          <path d="M18.5 15.4C14.8 15.4 11.8 12.4 11.8 8.7C11.8 7 12.4 5.5 13.4 4.3C9.6 4.8 6.6 8 6.6 11.9C6.6 16.2 10 19.6 14.3 19.6C17.4 19.6 20 17.7 21.1 15C20.3 15.3 19.4 15.4 18.5 15.4Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.7" stroke-linejoin="round"/>
          <circle cx="18.2" cy="6.8" r="1.2" fill="#E09624"/>
        `, size, extraClass);

      case 'calendar':
        return svgWrap(`
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="#FAF5EA" stroke="#183E37" stroke-width="1.7"/>
          <path d="M3.5 9.5H20.5" stroke="#183E37" stroke-width="1.6"/>
          <path d="M4.3 5.8H19.7V9.5H4.3V5.8Z" fill="#FBDCD3"/>
          <path d="M8 3.2V6.4M16 3.2V6.4" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
          <rect x="7" y="12.5" width="3.4" height="3.4" rx="0.8" fill="#2D9A72"/>
          <rect x="12.5" y="12.5" width="4.8" height="3.4" rx="0.8" fill="#F2B83B"/>
        `, size, extraClass);

      case 'home':
        return svgWrap(`
          <path d="M4.8 11.2V19.8H19.2V11.2L12 5.4L4.8 11.2Z" fill="#FAF5EA" stroke="#183E37" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M2.8 11.5L12 4L21.2 11.5" stroke="#D95B38" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="9.6" y="13.5" width="4.8" height="6.3" rx="1.2" fill="#2D9A72" stroke="#183E37" stroke-width="1.5"/>
        `, size, extraClass);

      case 'chalkboard':
        return svgWrap(`
          <rect x="2.8" y="4.5" width="18.4" height="13.8" rx="2.6" fill="#21544B" stroke="#183E37" stroke-width="1.75"/>
          <path d="M6.5 9.5H14M6.5 13H11.5" stroke="#FAF5EA" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="16.5" cy="13" r="1.2" fill="#F2B83B"/>
          <path d="M7 20.2H17" stroke="#C79325" stroke-width="2" stroke-linecap="round"/>
        `, size, extraClass);

      case 'math':
        return svgWrap(`
          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4" fill="#21544B" stroke="#183E37" stroke-width="1.7"/>
          <path d="M16.2 7.5H8.2L12.6 12L8.2 16.5H16.2" stroke="#FFE380" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'paper':
        return svgWrap(`
          <rect x="5" y="3.2" width="14" height="17.6" rx="2.5" fill="#FAF5EA" stroke="#183E37" stroke-width="1.7"/>
          <path d="M8.5 8H15.5M8.5 11.5H15.5M8.5 15H12.5" stroke="#183E37" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="15.2" cy="15.8" r="2" fill="#D95B38"/>
        `, size, extraClass);

      case 'penRed':
        return svgWrap(`
          <path d="M4.5 19.5L6.5 14L16.2 4.3C17 3.5 18.3 3.5 19.1 4.3L19.7 4.9C20.5 5.7 20.5 7 19.7 7.8L10 17.5L4.5 19.5Z" fill="#FBDCD3" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M14.2 6.3L17.7 9.8" stroke="#D95B38" stroke-width="1.8"/>
          <path d="M4.5 19.5L7.4 18.4L5.6 16.6L4.5 19.5Z" fill="#D95B38"/>
        `, size, extraClass);

      case 'lesson':
        return svgWrap(`
          <rect x="4.5" y="3.5" width="15" height="17" rx="2.8" fill="#D4EFE4" stroke="#183E37" stroke-width="1.7"/>
          <rect x="7.8" y="6.8" width="8.4" height="3" rx="1" fill="#2D9A72"/>
          <path d="M8 13H16M8 16.2H13.5" stroke="#183E37" stroke-width="1.65" stroke-linecap="round"/>
        `, size, extraClass);

      case 'bell':
        return svgWrap(`
          <path d="M12 4.2C8.6 4.2 6.2 6.8 6.2 10.6V14.5L4.4 16.8H19.6L17.8 14.5V10.6C17.8 6.8 15.4 4.2 12 4.2Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M9.8 17.2C10.2 18.8 11 19.8 12 19.8C13 19.8 13.8 18.8 14.2 17.2" stroke="#E09624" stroke-width="1.8" stroke-linecap="round"/>
        `, size, extraClass);

      case 'speak':
        return svgWrap(`
          <circle cx="12" cy="12" r="9" fill="#D4EFE4" stroke="#183E37" stroke-width="1.7"/>
          <path d="M12 16V8.5M8.8 11.5L12 8.2L15.2 11.5" stroke="#183E37" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'chat':
        return svgWrap(`
          <path d="M4 11.2C4 7.5 7.6 4.5 12 4.5C16.4 4.5 20 7.5 20 11.2C20 14.9 16.4 17.9 12 17.9C10.7 17.9 9.5 17.6 8.4 17.1L4.8 19.6L5.9 15.8C4.7 14.6 4 13 4 11.2Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <circle cx="9" cy="11.2" r="1.15" fill="#183E37"/>
          <circle cx="12" cy="11.2" r="1.15" fill="#183E37"/>
          <circle cx="15" cy="11.2" r="1.15" fill="#183E37"/>
        `, size, extraClass);

      case 'sleep':
        return svgWrap(`
          <circle cx="12" cy="12" r="9" fill="#FBDCD3" stroke="#183E37" stroke-width="1.7"/>
          <path d="M8 9H12.5L8 13.5H12.5" stroke="#183E37" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.8 12.8H16.8L13.8 15.8H16.8" stroke="#D95B38" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'check':
        return svgWrap(`
          <circle cx="12" cy="12" r="9" fill="#2D9A72" stroke="#183E37" stroke-width="1.65"/>
          <path d="M8.2 12.2L10.8 14.8L16 9.5" stroke="#FAF5EA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'cross':
        return svgWrap(`
          <circle cx="12" cy="12" r="9" fill="#FBDCD3" stroke="#183E37" stroke-width="1.65"/>
          <path d="M8.8 8.8L15.2 15.2M15.2 8.8L8.8 15.2" stroke="#D95B38" stroke-width="2" stroke-linecap="round"/>
        `, size, extraClass);

      case 'warning':
        return svgWrap(`
          <path d="M12 3.8L20.8 19.2H3.2L12 3.8Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M12 9.5V13.8" stroke="#D95B38" stroke-width="2" stroke-linecap="round"/>
          <circle cx="12" cy="16.5" r="1.1" fill="#183E37"/>
        `, size, extraClass);

      case 'coffee':
        return svgWrap(`
          <rect x="6.5" y="7.5" width="11" height="12.5" rx="2.2" fill="#E8C7A1" stroke="#183E37" stroke-width="1.65"/>
          <path d="M5.2 7.5H18.8" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M8.2 4.8H15.8L17 7.5H7L8.2 4.8Z" fill="#FAF5EA" stroke="#183E37" stroke-width="1.5" stroke-linejoin="round"/>
          <rect x="8.2" y="11.5" width="7.6" height="4.2" rx="1" fill="#FAF5EA"/>
        `, size, extraClass);

      case 'tea':
        return svgWrap(`
          <path d="M17.2 11.2C19.6 11.2 19.6 15.5 17.2 15.5" stroke="#183E37" stroke-width="1.75" stroke-linecap="round"/>
          <rect x="4.8" y="9.2" width="12.4" height="9.8" rx="3.2" fill="#D4EFE4" stroke="#183E37" stroke-width="1.7"/>
          <path d="M8.8 6.5V4.2M13 6.5V4.2" stroke="#2D9A72" stroke-width="1.7" stroke-linecap="round"/>
        `, size, extraClass);

      case 'lozenge':
        return svgWrap(`
          <circle cx="12" cy="12" r="8.5" fill="#D5ECF6" stroke="#183E37" stroke-width="1.7"/>
          <path d="M12 8.2V15.8M8.2 12H15.8" stroke="#2E7DA3" stroke-width="2" stroke-linecap="round"/>
        `, size, extraClass);

      case 'chair':
        return svgWrap(`
          <rect x="7" y="3.8" width="10" height="8.6" rx="2.6" fill="#D4EFE4" stroke="#183E37" stroke-width="1.65"/>
          <rect x="5.2" y="13.5" width="13.6" height="3.2" rx="1.4" fill="#2D9A72" stroke="#183E37" stroke-width="1.55"/>
          <path d="M12 16.8V20.5M8 20.5H16" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
        `, size, extraClass);

      case 'speaker':
        return svgWrap(`
          <rect x="4" y="5" width="16" height="14" rx="2.8" fill="#21544B" stroke="#183E37" stroke-width="1.7"/>
          <circle cx="9.6" cy="12" r="3.1" fill="#FCECC8" stroke="#183E37" stroke-width="1.5"/>
          <path d="M15 9.5H17.5M15 12H17.5M15 14.5H16.8" stroke="#FAF5EA" stroke-width="1.6" stroke-linecap="round"/>
        `, size, extraClass);

      case 'tutor':
        return svgWrap(`
          <rect x="3" y="4.8" width="18" height="13.4" rx="2.8" fill="#FCECC8" stroke="#183E37" stroke-width="1.7"/>
          <rect x="5.6" y="7.2" width="12.8" height="8.6" rx="1.4" fill="#FAF5EA"/>
          <path d="M7.8 12.8L10.4 10.2L12.8 12.6L16.2 9" stroke="#2D9A72" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'graph':
        return svgWrap(`
          <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="#FAF5EA" stroke="#183E37" stroke-width="1.7"/>
          <path d="M7 17V7M7 17H17.5" stroke="#183E37" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M8.2 15.2C10.5 8 14 8 16.8 15.2" stroke="#D95B38" stroke-width="1.9" stroke-linecap="round"/>
        `, size, extraClass);

      case 'ruler':
        return svgWrap(`
          <path d="M5 19V5.5L18.5 19H5Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M8.2 15.8V11.8L12.2 15.8H8.2Z" fill="#FAF5EA" stroke="#183E37" stroke-width="1.3" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'quiz':
        return svgWrap(`
          <rect x="4.5" y="3.2" width="15" height="17.6" rx="2.8" fill="#FAF5EA" stroke="#183E37" stroke-width="1.7"/>
          <path d="M7.6 8.8L9 10.2L11.6 7.5M7.6 13.8L9 15.2L11.6 12.5" stroke="#2D9A72" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.6 9H16.6M13.6 14H16.6" stroke="#183E37" stroke-width="1.65" stroke-linecap="round"/>
        `, size, extraClass);

      case 'group':
        return svgWrap(`
          <circle cx="8.5" cy="9" r="3" fill="#FBDCD3" stroke="#183E37" stroke-width="1.6"/>
          <circle cx="15.5" cy="9" r="3" fill="#D4EFE4" stroke="#183E37" stroke-width="1.6"/>
          <path d="M3.8 19C3.8 15.8 5.9 13.8 8.5 13.8C11.1 13.8 13.2 15.8 13.2 19" fill="#FBDCD3" stroke="#183E37" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M10.8 19C10.8 15.8 12.9 13.8 15.5 13.8C18.1 13.8 20.2 15.8 20.2 19" fill="#D4EFE4" stroke="#183E37" stroke-width="1.6" stroke-linecap="round"/>
        `, size, extraClass);

      case 'book':
        return svgWrap(`
          <path d="M3.5 6C3.5 5 4.4 4.2 5.5 4.2H11.5V19H5.5C4.4 19 3.5 19.6 3.5 20.2V6Z" fill="#D4EFE4" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M20.5 6C20.5 5 19.6 4.2 18.5 4.2H12.5V19H18.5C19.6 19 20.5 19.6 20.5 20.2V6Z" fill="#FAF5EA" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M6.2 8.2H9.5M14.5 8.2H17.8M6.2 11.5H9.5M14.5 11.5H17.8" stroke="#183E37" stroke-width="1.4" stroke-linecap="round"/>
        `, size, extraClass);

      case 'trophy':
        return svgWrap(`
          <path d="M7 4.8H17V10.5C17 13.4 14.8 15.6 12 15.6C9.2 15.6 7 13.4 7 10.5V4.8Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M7 6.8H4.5C4.5 9.8 5.6 11.2 7 11.2M17 6.8H19.5C19.5 9.8 18.4 11.2 17 11.2" stroke="#E09624" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M12 15.6V19M8.5 19.2H15.5" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
        `, size, extraClass);

      case 'chill':
        return svgWrap(`
          <circle cx="12" cy="12" r="9" fill="#D4EFE4" stroke="#183E37" stroke-width="1.7"/>
          <path d="M12 16.5C12 11.2 15.5 8.2 17 8.2C17 12.2 14.6 15.8 12 16.5Z" fill="#2D9A72"/>
          <path d="M12 16.5C12 12.2 8.8 9.5 7 9.5C7 13 9.5 15.8 12 16.5Z" fill="#183E37"/>
        `, size, extraClass);

      case 'sick':
        return svgWrap(`
          <rect x="4" y="5" width="16" height="14" rx="3.2" fill="#FAF5EA" stroke="#183E37" stroke-width="1.7"/>
          <path d="M12 8.5V15.5M8.5 12H15.5" stroke="#D95B38" stroke-width="2.2" stroke-linecap="round"/>
        `, size, extraClass);

      case 'drink':
        return svgWrap(`
          <rect x="7.5" y="5" width="9" height="15" rx="2.4" fill="#D4EFE4" stroke="#183E37" stroke-width="1.7"/>
          <rect x="9.2" y="2.8" width="5.6" height="2.2" rx="0.8" fill="#F2B83B" stroke="#183E37" stroke-width="1.4"/>
          <path d="M12.6 8.5L10 12.5H12L11.4 16L14 12H12L12.6 8.5Z" fill="#E09624"/>
        `, size, extraClass);

      case 'bread':
        return svgWrap(`
          <ellipse cx="12" cy="12.5" rx="8.5" ry="5.4" fill="#FCECC8" stroke="#183E37" stroke-width="1.7"/>
          <path d="M7.5 11C8.8 9.6 10.2 9.6 11.2 11M12.8 11C14.1 9.6 15.5 9.6 16.5 11" stroke="#E09624" stroke-width="1.6" stroke-linecap="round"/>
        `, size, extraClass);

      case 'lamp':
        return svgWrap(`
          <path d="M7.5 19.5H16.5" stroke="#183E37" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M12 19V11.8L9 8" stroke="#183E37" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M6.8 8.6L14.2 5.4L16.5 10.6L8.4 12.2L6.8 8.6Z" fill="#FBDCD3" stroke="#183E37" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="13.2" cy="12" r="1.5" fill="#F2B83B"/>
        `, size, extraClass);

      case 'mic':
        return svgWrap(`
          <rect x="8.8" y="3.5" width="6.4" height="10" rx="3.2" fill="#D4EFE4" stroke="#183E37" stroke-width="1.65"/>
          <path d="M6.4 11C6.4 14.3 8.9 16.6 12 16.6C15.1 16.6 17.6 14.3 17.6 11" stroke="#D95B38" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M12 16.6V20.2M9 20.2H15" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
        `, size, extraClass);

      case 'tablet':
        return svgWrap(`
          <rect x="4.8" y="3.2" width="14.4" height="17.6" rx="2.6" fill="#21544B" stroke="#183E37" stroke-width="1.7"/>
          <rect x="6.8" y="5.5" width="10.4" height="12" rx="1.2" fill="#FAF5EA"/>
          <path d="M8.5 13.8L10.8 10.5L13 12.5L15.6 8.8" stroke="#D95B38" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="12" cy="19.1" r="0.8" fill="#FAF5EA"/>
        `, size, extraClass);

      case 'broom':
        return svgWrap(`
          <path d="M18 4.2L10.5 12.6" stroke="#183E37" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M10.5 11.8L5.8 16.5L9.5 20.2L14.2 15.5L10.5 11.8Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M7.8 18.2L9.8 16.2M9.6 19.4L11.6 17.4" stroke="#E09624" stroke-width="1.4" stroke-linecap="round"/>
        `, size, extraClass);

      case 'back':
        return svgWrap(`
          <path d="M15.5 12H6.5M6.5 12L11.2 7.3M6.5 12L11.2 16.7" stroke="#183E37" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'arrowRight':
        return svgWrap(`
          <path d="M5.5 12H18.5M18.5 12L13.5 7M18.5 12L13.5 17" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'bed':
        return svgWrap(`
          <path d="M3 17.5V9.5C3 8.7 3.7 8 4.5 8H6.5V12.5H20.5C21.3 12.5 22 13.2 22 14V17.5" stroke="#183E37" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="6.5" y="10" width="4.8" height="2.6" rx="1.2" fill="#FCECC8" stroke="#183E37" stroke-width="1.35"/>
          <rect x="11.8" y="9.8" width="9.2" height="4.8" rx="1.8" fill="#D4EFE4" stroke="#183E37" stroke-width="1.5"/>
          <path d="M3 15.2H22M4.2 17.5V19.5M20.8 17.5V19.5" stroke="#183E37" stroke-width="1.75" stroke-linecap="round"/>
        `, size, extraClass);

      case 'lampOff':
        return svgWrap(`
          <path d="M8 19.5H16M12 19.2V13.2" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M6.8 13.2L9.2 6.2H14.8L17.2 13.2H6.8Z" fill="#D8CCB8" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
          <path d="M16.8 4.6C15.5 4.9 14.8 6.1 15.1 7.3C15.4 8.4 16.5 9.1 17.7 8.8C16.9 8.5 16.4 7.7 16.4 6.7C16.4 5.8 16.8 5.1 17.4 4.7" stroke="#E09624" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'phoneApp':
        return svgWrap(`
          <rect x="6" y="2.6" width="12" height="18.8" rx="2.6" fill="#FAF5EA" stroke="#183E37" stroke-width="1.65"/>
          <rect x="8.2" y="5.2" width="7.6" height="12" rx="1.2" fill="#D4EFE4"/>
          <rect x="10.2" y="8.6" width="3.6" height="3.6" rx="0.9" fill="#21544B"/>
          <circle cx="12" cy="19.3" r="0.85" fill="#183E37"/>
        `, size, extraClass);

      case 'chromeMenu':
        return svgWrap(`
          <rect x="4" y="4" width="16" height="16" rx="4" fill="#FAF5EA" stroke="#183E37" stroke-width="1.65"/>
          <circle cx="12" cy="7.8" r="1.45" fill="#183E37"/>
          <circle cx="12" cy="12" r="1.45" fill="#183E37"/>
          <circle cx="12" cy="16.2" r="1.45" fill="#183E37"/>
        `, size, extraClass);

      case 'iosShare':
        return svgWrap(`
          <rect x="5" y="9.2" width="14" height="11.2" rx="2.6" fill="#D5ECF6" stroke="#183E37" stroke-width="1.65"/>
          <path d="M12 14.2V4.2M8.4 7.6L12 3.8L15.6 7.6" stroke="#183E37" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
        `, size, extraClass);

      case 'addHome':
        return svgWrap(`
          <rect x="4" y="4" width="16" height="16" rx="3.8" fill="#FCECC8" stroke="#183E37" stroke-width="1.65"/>
          <path d="M12 8.2V15.8M8.2 12H15.8" stroke="#183E37" stroke-width="2" stroke-linecap="round"/>
        `, size, extraClass);

      case 'appAdded':
        return svgWrap(`
          <rect x="5.5" y="2.8" width="13" height="18.4" rx="2.6" fill="#FAF5EA" stroke="#183E37" stroke-width="1.65"/>
          <rect x="8.2" y="6.2" width="7.6" height="7.6" rx="1.8" fill="#2D9A72" stroke="#183E37" stroke-width="1.4"/>
          <path d="M10.1 10.1L11.5 11.5L14 8.7" stroke="#FAF5EA" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M9.2 17.4H14.8" stroke="#183E37" stroke-width="1.6" stroke-linecap="round"/>
        `, size, extraClass);

      case 'sparkle':
      default:
        return svgWrap(`
          <path d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z" fill="#FCECC8" stroke="#183E37" stroke-width="1.65" stroke-linejoin="round"/>
        `, size, extraClass);
    }
  }

  return { icon };
})();
