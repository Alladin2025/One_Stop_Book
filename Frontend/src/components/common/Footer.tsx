import React from 'react';
import FeatherIcon from './FeatherIcon';

interface FooterProps {
  navigate?: (page: string) => void;
}

const Footer: React.FC<FooterProps> = ({ navigate }) => {
  return (
    <footer className="bg-gray-800">
      <div className="max-w-7xl mx-auto py-12 px-4 overflow-hidden sm:px-6 lg:px-8">
        <nav className="-mx-5 -my-2 flex flex-wrap justify-center" aria-label="Footer">
          <div className="px-5 py-2">
            <button className="text-base text-gray-400 hover:text-gray-300">
              Home
            </button>
          </div>
          <div className="px-5 py-2">
            <button className="text-base text-gray-400 hover:text-gray-300">
              Facilities
            </button>
          </div>
          <div className="px-5 py-2">
            <button className="text-base text-gray-400 hover:text-gray-300">
              Booking
            </button>
          </div>
          <div className="px-5 py-2">
            <button className="text-base text-gray-400 hover:text-gray-300">
              About
            </button>
          </div>
        </nav>
        <div className="mt-8 flex justify-center space-x-6">
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-300">
            <FeatherIcon icon="facebook" className="h-6 w-6" />
          </a>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-300">
            <FeatherIcon icon="instagram" className="h-6 w-6" />
          </a>
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-300">
            <FeatherIcon icon="twitter" className="h-6 w-6" />
          </a>
        </div>
        <div className="mt-8 md:flex md:items-center md:justify-between">
          <p className="mt-8 text-base text-gray-400 md:mt-0 md:order-1 text-center">
            &copy; 2023 College Ground Booking System. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;