import React from 'react';
import * as Icons from 'react-feather';

interface FeatherIconProps {
  icon: string; // The name of the feather icon (e.g., 'flag', 'user', 'menu')
  className?: string;
  size?: number;
}

const FeatherIcon: React.FC<FeatherIconProps> = ({ icon, className, size = 24 }) => {
  // Convert kebab-case to PascalCase for icon names
  const iconName = icon
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

  // Handle some common icon name mappings
  const iconMappings: { [key: string]: string } = {
    'UserPlus': 'UserPlus',
    'ArrowRight': 'ArrowRight',
    'MapPin': 'MapPin',
    'CheckCircle': 'CheckCircle',
    'AlertCircle': 'AlertTriangle',
    'PlusSquare': 'Plus',
    'Search': 'Search',
    'Filter': 'Filter',
    'Star': 'Star',
    'Users': 'Users',
    'Check': 'Check',
    'ArrowLeft': 'ArrowLeft',
    'ChevronLeft': 'ChevronLeft',
    'ChevronRight': 'ChevronRight',
    'Info': 'Info',
    'Calendar': 'Calendar',
    'Loader': 'Loader',
    'Disc': 'Circle',
    'Zap': 'Zap',
    'Grid': 'Grid',
    'Menu': 'Menu',
    'User': 'User',
    'LogOut': 'LogOut'
  };

  // Use mapping if exists, otherwise use the converted name
  const finalIconName = iconMappings[iconName] || iconName;
  const IconComponent = (Icons as any)[finalIconName];

  // If icon doesn't exist, fallback to a default icon
  if (!IconComponent) {
    const DefaultIcon = Icons.Circle;
    return <DefaultIcon className={className} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
};

export default FeatherIcon;