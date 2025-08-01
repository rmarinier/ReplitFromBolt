import React from 'react';
import { 
  Network, 
  Shield, 
  Cloud, 
  Zap, 
  Settings, 
  Globe, 
  Lock, 
  TrendingUp, 
  Users, 
  Award,
  CheckCircle,
  Play,
  Cpu,
  Database,
  Wifi,
  Router,
  Server,
  MonitorSpeaker,
  Activity,
  BarChart3,
  Layers,
  Gauge,
  Target,
  Lightbulb,
  Wrench,
  ArrowUpRight,
  Building,
  Smartphone,
  Laptop,
  HardDrive,
  Cable,
  Radio,
  Satellite,
  Antenna,
  CircuitBoard,
  ShieldCheck
} from 'lucide-react';

// Bibliothèque d'icônes centralisée pour assurer la cohérence sur tout le site
export const IconLibrary = {
  // Catégories principales
  network: Network,
  security: Shield,
  shield: ShieldCheck, // Ajout de l'icône shield manquante
  cloud: Cloud,
  ai: Cpu,
  data: Database,
  
  // Technologies et infrastructure
  wifi: Wifi,
  router: Router,
  server: Server,
  connectivity: Cable,
  satellite: Satellite,
  antenna: Antenna,
  circuit: CircuitBoard,
  
  // Performance et monitoring
  performance: Zap,
  monitoring: Activity,
  analytics: BarChart3,
  gauge: Gauge,
  trending: TrendingUp,
  
  // Gestion et configuration
  settings: Settings,
  management: Wrench,
  layers: Layers,
  
  // Business et utilisateurs
  users: Users,
  building: Building,
  target: Target,
  award: Award,
  
  // Devices
  smartphone: Smartphone,
  laptop: Laptop,
  storage: HardDrive,
  speaker: MonitorSpeaker,
  
  // Actions et états
  check: CheckCircle,
  play: Play,
  lock: Lock,
  globe: Globe,
  lightbulb: Lightbulb,
  arrowUp: ArrowUpRight,
};

// Types pour TypeScript
export type IconName = keyof typeof IconLibrary;

// Composant wrapper pour utiliser les icônes de manière cohérente
interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  'aria-hidden'?: boolean;
}

export const Icon: React.FC<IconProps> = ({ 
  name, 
  size = 24, 
  className = '', 
  'aria-hidden': ariaHidden = true 
}) => {
  const IconComponent = IconLibrary[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in IconLibrary`);
    // Retourner une icône par défaut au lieu de null
    return <Shield size={size} className={className} aria-hidden={ariaHidden} />;
  }
  
  return (
    <IconComponent 
      size={size} 
      className={className} 
      aria-hidden={ariaHidden}
    />
  );
};

export default Icon;