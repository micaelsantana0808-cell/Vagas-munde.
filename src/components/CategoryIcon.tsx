import React from 'react';
import {
  Briefcase,
  Factory,
  GraduationCap,
  Hammer,
  Headphones,
  HeartPulse,
  Laptop,
  Scissors,
  ShoppingBag,
  Sparkles,
  Truck,
  Utensils,
} from 'lucide-react';
import { CategoryInfo } from '../types';

interface CategoryIconProps {
  name: CategoryInfo['iconName'];
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'Headphones':
      return <Headphones className={className} strokeWidth={1.8} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} strokeWidth={1.8} />;
    case 'Utensils':
      return <Utensils className={className} strokeWidth={1.8} />;
    case 'Truck':
      return <Truck className={className} strokeWidth={1.8} />;
    case 'Briefcase':
      return <Briefcase className={className} strokeWidth={1.8} />;
    case 'HeartPulse':
      return <HeartPulse className={className} strokeWidth={1.8} />;
    case 'Sparkles':
      return <Sparkles className={className} strokeWidth={1.8} />;
    case 'Laptop':
      return <Laptop className={className} strokeWidth={1.8} />;
    case 'Hammer':
      return <Hammer className={className} strokeWidth={1.8} />;
    case 'Scissors':
      return <Scissors className={className} strokeWidth={1.8} />;
    case 'GraduationCap':
      return <GraduationCap className={className} strokeWidth={1.8} />;
    case 'Factory':
      return <Factory className={className} strokeWidth={1.8} />;
    default:
      return <Briefcase className={className} strokeWidth={1.8} />;
  }
};
