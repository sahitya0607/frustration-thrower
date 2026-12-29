declare module 'lucide-react' {
  import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';
  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: string | number;
    absoluteStrokeWidth?: boolean;
  }
  export type LucideIcon = ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
  >;
  export const Activity: LucideIcon;
  export const AlertCircle: LucideIcon;
  export const AlertTriangle: LucideIcon;
  export const ArrowDown: LucideIcon;
  export const ArrowLeft: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const ArrowUp: LucideIcon;
  export const Box: LucideIcon;
  export const Camera: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const CheckSquare: LucideIcon;
  export const ChevronRight: LucideIcon;
  export const Clock: LucideIcon;
  export const Compass: LucideIcon;
  export const Cpu: LucideIcon;
  export const Dices: LucideIcon;
  export const Flame: LucideIcon;
  export const Gamepad2: LucideIcon;
  export const Globe2: LucideIcon;
  export const Hand: LucideIcon;
  export const History: LucideIcon;
  export const LayoutDashboard: LucideIcon;
  export const MapPin: LucideIcon;
  export const Menu: LucideIcon;
  export const Moon: LucideIcon;
  export const Pause: LucideIcon;
  export const Play: LucideIcon;
  export const Receipt: LucideIcon;
  export const RotateCcw: LucideIcon;
  export const Save: LucideIcon;
  export const Settings: LucideIcon;
  export const ShieldAlert: LucideIcon;
  export const ShieldCheck: LucideIcon;
  export const Sliders: LucideIcon;
  export const Sparkles: LucideIcon;
  export const Sun: LucideIcon;
  export const Swords: LucideIcon;
  export const Trash2: LucideIcon;
  export const Upload: LucideIcon;
  export const UserCheck: LucideIcon;
  export const UserCog: LucideIcon;
  export const Volume2: LucideIcon;
  export const VolumeX: LucideIcon;
  export const X: LucideIcon;
  export const Zap: LucideIcon;
}

declare namespace React {
  namespace JSX {
    interface IntrinsicElements {
      group: Record<string, unknown>;
      mesh: Record<string, unknown>;
      boxGeometry: Record<string, unknown>;
      capsuleGeometry: Record<string, unknown>;
      sphereGeometry: Record<string, unknown>;
      cylinderGeometry: Record<string, unknown>;
      coneGeometry: Record<string, unknown>;
      planeGeometry: Record<string, unknown>;
      ringGeometry: Record<string, unknown>;
      meshStandardMaterial: Record<string, unknown>;
      ambientLight: Record<string, unknown>;
      directionalLight: Record<string, unknown>;
      pointLight: Record<string, unknown>;
      color: Record<string, unknown>;
      fog: Record<string, unknown>;
      primitive: Record<string, unknown>;
    }
  }
}
