import { useState, useEffect } from 'react';
import PillNav from './components/PillNav/PillNav';
import logo from '../assets/images/logo.svg';

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Education', href: '#education' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Contact', href: '#contact' }
];

export default function AppNav() {
  const [activeHref, setActiveHref] = useState('#home');

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash) {
        setActiveHref(window.location.hash);
      }
    };

    const sections = navItems
      .map(item => document.querySelector(item.href))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        });
      },
      { threshold: 0.3 }
    );

    sections.forEach((section) => observer.observe(section));
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      sections.forEach((section) => observer.unobserve(section));
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <PillNav
      logo={logo}
      logoAlt="PRAVEEN Logo"
      items={navItems}
      activeHref={activeHref}
      className="custom-nav"
      ease="power2.easeOut"
      baseColor="#050c16"
      pillColor="#6de3ff"
      hoveredPillTextColor="#ffffff"
      pillTextColor="#040b16"
      initialLoadAnimation={true}
    />
  );
}
