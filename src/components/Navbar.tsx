import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Briefcase, Menu, X, User, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import AuthModal from './AuthModal';
import jobletLogo from '../images/Joblet (1).png';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showJobsDropdown, setShowJobsDropdown] = useState(false);
  const { isAuthenticated, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user is on onboarding page
  const isOnboarding = location.pathname.startsWith('/onboarding/');

  // Close modal when user becomes authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setShowAuthModal(false);
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <nav className="bg-white shadow top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo on the left */}
            <div className="flex items-center">
              {isOnboarding ? (
                <div className="flex items-center cursor-not-allowed opacity-60">
                  <span className="text-2xl font-bold text-gray-900">joblet.ai</span>
                </div>
              ) : (
                <Link to="/about-us" className="flex items-center">
                  <span className="text-2xl font-bold text-gray-900">joblet.ai</span>
                </Link>
              )}
            </div>

            {/* Centered Navigation - Hide during onboarding */}
            {!isOnboarding && (
              <div className="hidden md:flex items-center justify-center absolute left-1/2 transform -translate-x-1/2">{/* Rest of navigation */}
                <nav className="flex space-x-8 py-3 items-center">
                  {/* Jobs Dropdown */}
                  <div
                    className="relative"
                    onMouseEnter={() => setShowJobsDropdown(true)}
                    onMouseLeave={() => setShowJobsDropdown(false)}
                  >
                    <button className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary">
                      Jobs

                    </button>

                    {/* Dropdown Menu */}
                    <div
                      className={`absolute left-0 top-full mt-1 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50 transition-all duration-200 ${showJobsDropdown ? 'opacity-100 visible' : 'opacity-0 invisible'
                        }`}
                    >
                      <div className="py-1">
                        <Link
                          to="/"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-primary"
                          onClick={() => setShowJobsDropdown(false)}
                        >
                          Find Jobs
                        </Link>
                        <Link
                          to="/post-job"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-primary"
                          onClick={() => setShowJobsDropdown(false)}
                        >
                          Post a Job
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* <Link
                  to="/pricing"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary"
                >
                  Pricing
                </Link> */}
                  <Link
                    to="/blog"
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary"
                  >
                    Blogs
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary"
                  >
                    Contact
                  </Link>
                </nav>
              </div>
            )}

            {/* Auth buttons on the right - Show during onboarding with message */}
            <div className="hidden md:flex items-center space-x-4">
              {isOnboarding ? (
                <div className="text-sm text-gray-600 italic">
                  Complete your profile to continue
                </div>
              ) : isAuthenticated ? (
                <>
                  <Link
                    to={userProfile?.role === 'employer' ? '/employer/dashboard' : '/dashboard'}
                    className="flex items-center gap-2"
                  >
                    <User className="h-5 w-5 text-gray-500" />
                    <span className="text-sm text-gray-700">
                      {userProfile?.displayName}
                    </span>
                  </Link>
                  <button onClick={handleLogout} className="btn btn-outline-primary">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="btn btn-outline-primary"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setShowAuthModal(true);
                    }}
                    className="btn btn-primary"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="pt-2 pb-3 space-y-1">
              <Link
                to="/"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                Find Jobs
              </Link>
              <Link
                to="/post-job"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                Post a Job
              </Link>
              {/* <Link
                to="/pricing"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                Pricing
              </Link> */}
              <Link
                to="/blog"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                Blogs
              </Link>
              <Link
                to="/contact"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
            </div>
            <div className="pt-4 pb-4 border-t border-gray-200">
              {isAuthenticated ? (
                <div className="px-4 space-y-3">
                  <Link to="/dashboard" className="flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                    <User className="h-5 w-5 text-gray-500" />
                    <span className="text-sm text-gray-700">
                      {userProfile?.displayName}
                    </span>
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full btn btn-outline-primary flex justify-center"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="px-4 space-y-3">
                  <button
                    onClick={() => {
                      setShowAuthModal(true);
                      setIsMenuOpen(false);
                    }}
                    className="w-full btn btn-outline-primary flex justify-center"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setShowAuthModal(true);
                      setIsMenuOpen(false);
                    }}
                    className="w-full btn btn-primary flex justify-center"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode="login"
      />
    </>
  );
}