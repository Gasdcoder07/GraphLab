import type { SVGProps } from 'react';

export type IconName =
  | 'logo'
  | 'move'
  | 'node'
  | 'edge'
  | 'trash'
  | 'clear'
  | 'complement'
  | 'check'
  | 'x'
  | 'matrix'
  | 'sliders'
  | 'refresh'
  | 'arrow'
  | 'chevron'
  | 'info'
  | 'github'
  | 'list'
  | 'tree'
  | 'hash'
  | 'external'
  | 'clock'
  | 'pause'
  | 'play'
  | 'step-back'
  | 'step-forward'
  | 'undo'
  | 'search'
  | 'sun'
  | 'moon'
  | 'motion'
  | 'probes'
  | 'clusters';

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 16, ...rest }: IconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...rest,
  };

  switch (name) {
    case 'logo':
      return (
        <svg {...common}>
          <circle cx="5" cy="6" r="2.2" />
          <circle cx="19" cy="6" r="2.2" />
          <circle cx="12" cy="18" r="2.2" />
          <path d="M7.2 6h9.6M6.7 7.8l4.1 8.4M17.3 7.8l-4.1 8.4" />
        </svg>
      );
    case 'move':
      return (
        <svg {...common}>
          <path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12" />
          <path d="M11 12V5.5a1.5 1.5 0 0 1 3 0V12" />
          <path d="M14 12V7.5a1.5 1.5 0 0 1 3 0V13" />
          <path d="M17 11.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5.1-2.8L5 13.4a1.6 1.6 0 0 1 2.5-1.9L10 14" />
        </svg>
      );
    case 'node':
      return (
        <svg {...common}>
          <circle cx="10" cy="12" r="4.5" />
          <path d="M18 8v8M14 12h8" />
        </svg>
      );
    case 'edge':
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="2.2" />
          <circle cx="19" cy="12" r="2.2" />
          <path d="M7.2 12h9.6" />
        </svg>
      );
    case 'trash':
      return (
        <svg {...common}>
          <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v5M14 11v5" />
        </svg>
      );
    case 'clear':
      return (
        <svg {...common}>
          <path d="M4 20h16M6 16l8-8 4 4-8 8H6v-4Z" />
          <path d="m12 10 4 4" />
        </svg>
      );
    case 'complement':
      return (
        <svg {...common}>
          <path d="M8 7h12m0 0-4-4m4 4-4 4M16 17H4m0 0 4 4m-4-4 4-4" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );
    case 'x':
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    case 'matrix':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M4 9h16M4 15h16M9 4v16M15 4v16" />
        </svg>
      );
    case 'sliders':
      return (
        <svg {...common}>
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...common}>
          <path d="M20 11a8 8 0 1 0-2.4 5.7M20 4v7h-7" />
        </svg>
      );
    case 'arrow':
      return (
        <svg {...common}>
          <path d="M5 12h14m0 0-5-5m5 5-5 5" />
        </svg>
      );
    case 'chevron':
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case 'info':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      );
    case 'github':
      return (
        <svg {...common}>
          <circle cx="6" cy="5" r="2" />
          <circle cx="6" cy="19" r="2" />
          <circle cx="18" cy="9" r="2" />
          <path d="M6 7v10M18 11v1a5 5 0 0 1-5 5H8" />
        </svg>
      );
    case 'list':
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="2.4" />
          <circle cx="12" cy="12" r="2.4" />
          <circle cx="19" cy="12" r="2.4" />
          <path d="M7.4 10.6h7.2M7.4 13.4h7.2" />
        </svg>
      );
    case 'tree':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2.4" />
          <path d="M12 7.4v8M12 10.4 6.5 17M12 10.4l5.5 6.6" />
          <circle cx="6.5" cy="18.6" r="2.4" />
          <circle cx="17.5" cy="18.6" r="2.4" />
        </svg>
      );
    case 'hash':
      return (
        <svg {...common}>
          <path d="M8 6v12M16 6v12M6 8h12M6 16h12" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...common}>
          <path d="M9 5v14M15 5v14" />
        </svg>
      );
    case 'play':
      return (
        <svg {...common}>
          <path d="M8 5v14l11-7Z" />
        </svg>
      );
    case 'step-back':
      return (
        <svg {...common}>
          <path d="M6 5v14M18 6l-8 6 8 6Z" />
        </svg>
      );
    case 'step-forward':
      return (
        <svg {...common}>
          <path d="M18 5v14M6 6l8 6-8 6Z" />
        </svg>
      );
    case 'undo':
      return (
        <svg {...common}>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </svg>
      );
    case 'search':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-4.2-4.2" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...common}>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      );
    case 'external':
      return (
        <svg {...common}>
          <path d="M14 5h5v5M19 5l-8.5 8.5" />
          <path d="M7 14v5h5" />
        </svg>
      );
    case 'motion':
      return (
        <svg {...common}>
          <path d="M11 6.5v11l8-5.5Z" />
          <path d="M3 9h4M2 12h5M3 15h4" />
        </svg>
      );
    case 'probes':
      return (
        <svg {...common}>
          <rect x="2.5" y="15" width="5" height="5" rx="1" />
          <rect x="9.5" y="15" width="5" height="5" rx="1" />
          <rect x="16.5" y="15" width="5" height="5" rx="1" />
          <path d="M5 12.5C5 7 12 7 12 12.5M12 12.5C12 7 19 7 19 12.5" />
        </svg>
      );
    case 'clusters':
      return (
        <svg {...common}>
          <rect x="2.5" y="9.5" width="5" height="5" rx="1" fill="currentColor" />
          <rect x="7.5" y="9.5" width="5" height="5" rx="1" fill="currentColor" />
          <rect x="16.5" y="9.5" width="5" height="5" rx="1" />
          <path d="M2.5 6.5h10M2.5 17.5h10" />
        </svg>
      );
    default:
      return null;
  }
}
