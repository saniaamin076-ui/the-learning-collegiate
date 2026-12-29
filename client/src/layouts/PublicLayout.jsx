import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  LogIn,
  ArrowRight,
  Megaphone,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import AdmissionsAssistant from '../components/AdmissionsAssistant';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Academic Classes', to: '/academics' },
  { label: 'Professional Courses', to: '/professional-courses' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Contact', to: '/contact' },
];

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [contactInfo, setContactInfo] = useState({
    phone: '+92-300-0000100',
    email: 'admissions@learningcollegiate.edu.pk',
    address: 'Main Campus — Details confirmed by Administration',
  });
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    api
      .get('/content/contact')
      .then((res) => {
        if (res.content?.data) setContactInfo(res.content.data);
      })
      .catch(() => {});
  }, []);

  const portalLink = user
    ? user.role === 'student'
      ? { to: '/student', label: 'Student Portal' }
      : { to: '/admin', label: 'Admin Panel' }
    : { to: '/login', label: 'Student Login' };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC] text-[#172334]">
      {/* Top Info Bar */}
      <div className="bg-[#0E1F36] text-blue-100 text-xs border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#E7B64A]" />
              <span>{contactInfo.phone}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#E7B64A]" />
              <span>{contactInfo.email}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/announcements"
              className="inline-flex items-center gap-1.5 font-medium text-blue-100 transition hover:text-[#E7B64A]"
            >
              <Megaphone className="h-3.5 w-3.5 text-[#E7B64A]" />
              <span>Announcements &amp; Events</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4EAF1] bg-white/95 shadow-[0_2px_12px_-4px_rgba(20,43,74,0.08)] backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-[3px] bg-gradient-to-r from-[#2463A6] via-[#3B82F6] to-[#E7B64A] transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="shrink-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2463A6]"
          >
            <BrandLogo />
          </Link>

          <nav
            className="hidden lg:flex items-center gap-1.5"
            aria-label="Primary navigation"
          >
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#142B4A]/7 font-semibold text-[#142B4A] after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#E7B64A]'
                      : 'text-[#344054] hover:bg-[#F7F9FC] hover:text-[#142B4A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex shrink-0 items-center gap-2.5">
            <Link to={portalLink.to} className="tlc-btn-outline py-2 px-3.5">
              <LogIn className="h-4 w-4 text-[#2463A6]" />
              <span>{portalLink.label}</span>
            </Link>
            <Link to="/admissions" className="tlc-btn-gold py-2 px-4">
              <span>Enrol Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/admissions"
              className="rounded-lg bg-[#E7B64A] px-3 py-2 text-xs font-bold text-[#142B4A] shadow-xs transition hover:bg-[#D4A135]"
            >
              Enrol Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="rounded-lg border border-[#D7E0EB] bg-white p-2 text-[#142B4A] hover:bg-[#F7F9FC]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-[#E4EAF1] bg-white px-4 py-4 shadow-lg lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#142B4A] font-semibold text-white'
                        : 'text-[#172334] hover:bg-[#F7F9FC]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/announcements"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#172334] hover:bg-[#F7F9FC]"
              >
                Announcements &amp; Events
              </Link>
              <hr className="my-2 border-[#E4EAF1]" />
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  to={portalLink.to}
                  onClick={() => setMobileOpen(false)}
                  className="tlc-btn-outline text-xs py-2.5"
                >
                  {portalLink.label}
                </Link>
                <Link
                  to="/admissions"
                  onClick={() => setMobileOpen(false)}
                  className="tlc-btn-gold text-xs py-2.5"
                >
                  Enrol Now
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer — extra bottom padding on mobile/desktop prevents chatbot trigger overlap */}
      <footer className="border-t border-[#E4EAF1] bg-[#142B4A] text-blue-100">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 sm:pb-20 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <BrandLogo darkText={false} size="sm" />
              <p className="mt-4 text-sm leading-relaxed text-blue-200">
                Dedicated to academic clarity from Montessori to Class 12 and practical future-ready education in English, IT, and Agentic AI.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#E7B64A]">
                Quick Links
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link to="/about" className="transition hover:text-white">About Us</Link></li>
                <li><Link to="/academics" className="transition hover:text-white">Academic Classes</Link></li>
                <li><Link to="/professional-courses" className="transition hover:text-white">Professional Courses</Link></li>
                <li><Link to="/admissions" className="transition hover:text-white">Admissions &amp; Enrol</Link></li>
                <li><Link to="/announcements" className="transition hover:text-white">Announcements &amp; Events</Link></li>
                <li><Link to="/login" className="transition hover:text-white">Student Portal Login</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#E7B64A]">
                Featured Programmes
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link to="/courses/montessori" className="transition hover:text-white">Montessori &amp; Classes 1–8</Link></li>
                <li><Link to="/courses/classes-11-12" className="transition hover:text-white">Classes 11–12 Study Groups</Link></li>
                <li><Link to="/courses/english-language" className="transition hover:text-white">English Language</Link></li>
                <li><Link to="/courses/cit" className="transition hover:text-white">CIT &amp; Computer Courses</Link></li>
                <li><Link to="/courses/agentic-ai" className="transition hover:text-white">Agentic AI (12-Month Pathway)</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#E7B64A]">
                Contact Institute
              </h4>
              <ul className="mt-4 space-y-3 text-sm text-blue-200">
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#E7B64A] shrink-0 mt-0.5" />
                  <span>{contactInfo.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#E7B64A] shrink-0" />
                  <span>{contactInfo.phone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#E7B64A] shrink-0" />
                  <span>{contactInfo.email}</span>
                </li>
              </ul>

              {contactInfo.socialLinks &&
                Object.entries(contactInfo.socialLinks).some(([, url]) => Boolean(url)) && (
                  <div className="mt-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                      Connect With Us
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {Object.entries(contactInfo.socialLinks)
                        .filter(([, url]) => typeof url === 'string' && url.trim().length > 0)
                        .map(([platform, url]) => (
                          <a
                            key={platform}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-medium capitalize text-white transition hover:border-[#E7B64A] hover:text-[#E7B64A]"
                          >
                            <span>{platform}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                    </div>
                  </div>
                )}
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-blue-200 sm:flex-row">
            <p>&copy; {new Date().getFullYear()} The Learning Collegiate. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <Link to="/privacy-policy" className="transition hover:text-white">Privacy Policy</Link>
              <Link to="/terms" className="transition hover:text-white">Terms &amp; Conditions</Link>
              <Link to="/contact" className="transition hover:text-white">Contact</Link>
            </div>
          </div>
        </div>
      </footer>

      <AdmissionsAssistant />
    </div>
  );
}
