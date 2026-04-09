import { 
  Banknote, 
  Globe, 
  Smartphone, 
  CreditCard, 
  FileText, 
  Lock, 
  User, 
  Mail, 
  Key, 
  ShieldCheck,
  Twitter,
  Instagram,
  Facebook,
  Github,
  Youtube,
  Cloud,
  Wifi,
  Laptop,
  Tablet,
  Wallet
} from 'lucide-react';

export type Category = 'Bancos' | 'Redes Sociales' | 'Dispositivos' | 'Suscripciones' | 'Notas Personales' | 'Otros';

export interface LegacyEntry {
  id: string;
  category: Category;
  title: string;
  username?: string;
  password?: string;
  url?: string;
  route?: string;
  notes?: string;
  iconName: string;
  iconColor?: string;
  updatedAt: number;
}

export const CATEGORIES: Category[] = [
  'Bancos',
  'Redes Sociales',
  'Dispositivos',
  'Suscripciones',
  'Notas Personales',
  'Otros'
];

export const ICON_MAP: Record<string, any> = {
  Banknote,
  Globe,
  Smartphone,
  CreditCard,
  FileText,
  Lock,
  User,
  Mail,
  Key,
  ShieldCheck,
  Twitter,
  Instagram,
  Facebook,
  Github,
  Youtube,
  Cloud,
  Wifi,
  Laptop,
  Tablet,
  Wallet
};
