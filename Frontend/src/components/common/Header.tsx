import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FeatherIcon from './FeatherIcon';
import { removeAuthToken } from '../../config/api';

interface NavLink {
  name: string;
  path: string;
  isCurrent?: boolean;
  anchor?: boolean;
}

interface User {
  name: string;
  avatarUrl: string;
  email: string;
}

interface HeaderProps {
  currentPage: string;
  isLoggedIn: boolean;
  user: User;
  type: 'home' | 'auth' | 'dashboard';
}

const Header: React.FC<HeaderProps> = ({ currentPage, isLoggedIn, user, type }) => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const toggleUserMenu = () => setIsUserMenuOpen(!isUserMenuOpen);

  // Get actual user info from localStorage if logged in
  const userName = localStorage.getItem('user_name') || user.name || 'User';
  const userEmail = localStorage.getItem('user_email') || user.email || '';
  const userAvatar = user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=4f46e5&color=fff`;

  const handleLogout = () => {
    removeAuthToken();
    navigate('/login', { replace: true });
  };

  const navLinks = (type: 'home' | 'auth' | 'dashboard'): NavLink[] => {
    switch (type) {
      case 'auth':
        return [
          { name: 'Back to Home', path: '/', isCurrent: false }
        ];
      case 'dashboard':
        return [
          { name: 'Dashboard', path: '/dashboard', isCurrent: currentPage === 'dashboard' },
          { name: 'Browse Ground', path: '/booking', isCurrent: currentPage === 'booking' },
          { name: 'History', path: '/history', isCurrent: currentPage === 'history' },
          { name: 'Profile', path: '/profile', isCurrent: currentPage === 'profile' }
        ];
      case 'home':
      default:
        return [
          { name: 'Home', path: '/', isCurrent: currentPage === 'home' },
          { name: 'Grounds', path: '/grounds', isCurrent: currentPage === 'grounds' }
        ];
    }
  };

  const links = navLinks(type);
  const isAuthPage = type === 'auth';

  const linkClass = (isCurrent: boolean | undefined) =>
    `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
      isCurrent
        ? 'border-indigo-500 text-gray-900'
        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
    }`;

  const mobileLinkClass = (isCurrent: boolean | undefined) =>
    `block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
      isCurrent
        ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
        : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700'
    }`;

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate('/')}>
              <img src="/cst-logo.svg" alt="CST Bhutan Logo" className="h-10 w-10" />
              <span className="ml-2 text-xl font-semibold text-gray-900">One Stop Book</span>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {links.map((link, index) => 
                link.anchor ? (
                  <a
                    key={`nav-${link.name}`}
                    href={link.path}
                    className={linkClass(link.isCurrent)}
                  >
                    {link.name}
                  </a>
                ) : (
                  <button
                    key={`nav-${link.name}`}
                    onClick={() => navigate(link.path)}
                    className={linkClass(link.isCurrent)}
                  >
                    {link.name}
                  </button>
                )
              )}
            </div>
          </div>
          
          {/* Desktop Right Side */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            {isAuthPage && (
              <button
                onClick={() => navigate('/')}
                className="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium"
              >
                Back to Home
              </button>
            )}
            {type === 'home' && !isLoggedIn && (
              <div className="flex space-x-3">
                <button
                  className="border border-indigo-600 px-4 py-2 rounded-md text-indigo-600 font-medium hover:bg-indigo-50 transition-all"
                  onClick={() => navigate('/register')}
                >
                  Sign Up
                </button>
                <button
                  className="bg-indigo-600 px-4 py-2 rounded-md text-white font-medium hover:bg-indigo-700 transition-all"
                  onClick={() => navigate('/login')}
                >
                  <FeatherIcon icon="user" className="inline mr-1 h-5 w-5" /> Login
                </button>
              </div>
            )}
            {isLoggedIn && type !== 'home' && (
              <div className="ml-3 relative">
                <div>
                  <button
                    type="button"
                    className="bg-white rounded-full flex text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    onClick={toggleUserMenu}
                  >
                    <span className="sr-only">Open user menu</span>
                    <img className="h-8 w-8 rounded-full" src={userAvatar} alt="User profile" />
                  </button>
                </div>
                {isUserMenuOpen && (
                  <div
                    className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10"
                    role="menu"
                  >
                    <button onClick={() => navigate('/profile')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" role="menuitem">Your Profile</button>
                    <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" role="menuitem">Settings</button>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" role="menuitem">Sign out</button>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Mobile Menu Button */}
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
              aria-controls="mobile-menu"
              aria-expanded={isMobileMenuOpen}
              onClick={toggleMobileMenu}
            >
              <span className="sr-only">Open main menu</span>
              <FeatherIcon icon={isMobileMenuOpen ? 'x' : 'menu'} className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu content */}
      {isMobileMenuOpen && (
        <div className="sm:hidden" id="mobile-menu">
          <div className="pt-2 pb-3 space-y-1">
            {links.map((link) => 
              link.anchor ? (
                <a
                  key={`mobile-${link.name}`}
                  href={link.path}
                  className={mobileLinkClass(link.isCurrent)}
                >
                  {link.name}
                </a>
              ) : (
                <button
                  key={`mobile-${link.name}`}
                  onClick={() => { navigate(link.path); toggleMobileMenu(); }}
                  className={mobileLinkClass(link.isCurrent)}
                >
                  {link.name}
                </button>
              )
            )}
            {type === 'home' && !isLoggedIn && (
              <div className="mt-4 pl-3 space-y-2">
                <button
                  className="block w-full text-left border border-indigo-600 px-4 py-2 rounded-md text-indigo-600 font-medium hover:bg-indigo-50 transition-all"
                  onClick={() => { navigate('/register'); toggleMobileMenu(); }}
                >
                  Sign Up
                </button>
                <button
                  className="block w-full text-left bg-indigo-600 px-4 py-2 rounded-md text-white font-medium hover:bg-indigo-700 transition-all"
                  onClick={() => { navigate('/login'); toggleMobileMenu(); }}
                >
                  <FeatherIcon icon="user" className="inline mr-1 h-5 w-5" /> Login
                </button>
              </div>
            )}
          </div>

          {isLoggedIn && type !== 'home' && (
             <div className="pt-4 pb-3 border-t border-gray-200">
                <div className="flex items-center px-4">
                    <div className="flex-shrink-0">
                        <img className="h-10 w-10 rounded-full" src={userAvatar} alt="User profile" />
                    </div>
                    <div className="ml-3">
                        <div className="text-base font-medium text-gray-800">{userName}</div>
                        <div className="text-sm font-medium text-gray-500">{userEmail}</div>
                    </div>
                </div>
                <div className="mt-3 space-y-1">
                    <button onClick={() => { navigate('/profile'); toggleMobileMenu(); }} className="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100">Your Profile</button>
                    <button className="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100">Settings</button>
                    <button onClick={() => { handleLogout(); toggleMobileMenu(); }} className="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100">Sign out</button>
                </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Header;