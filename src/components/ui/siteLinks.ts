import {
  Home,
  Code2,
  Cpu,
  Users,
  MessageCircle,
  Globe,
  Sparkles,
  BookOpen,
  FlaskConical,
  Heart,
  Trophy,
} from 'lucide-vue-next';

export const links = [
  { key: 'nav.about', href: '#about', icon: Home },
  { key: 'nav.skills', href: '#skills', icon: Cpu },
  { key: 'nav.achievements', href: '#achievements', icon: Trophy },
  { key: 'nav.hiring', href: '#hiring', icon: Sparkles },
  { key: 'nav.projects', href: '#projects', icon: Code2 },
  { key: 'nav.labs', href: '#labs', icon: FlaskConical },
  { key: 'nav.friends', href: '#friends', icon: Users },
  { key: 'nav.inspirations', href: '#inspirations', icon: Heart },
  { key: 'nav.communities', href: '#communities', icon: Globe },
  { key: 'nav.contact', href: '#contact', icon: MessageCircle },
  { key: 'nav.blog', href: '/blog/', icon: BookOpen },
];
