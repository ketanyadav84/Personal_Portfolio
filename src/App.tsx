import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { KeyCapabilities } from './components/KeyCapabilities';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { RGMCalculatorWidget } from './components/RGMCalculatorWidget';
import { PortfolioSection } from './components/PortfolioSection';
import { BlogSection } from './components/BlogSection';
import { AiHobbySection } from './components/AiHobbySection';
import { ContactSection } from './components/ContactSection';
import { DocViewer, openDoc } from './components/DocViewer';
import { Footer } from './components/Footer';
import { SEOHead } from './components/SEOHead';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { tabLink } from './components/navLink';
import { ToolsHub } from './components/tools/ToolsHub';
import { ElasticityCalculator } from './components/tools/ElasticityCalculator';
import { PromoRoiCalculator } from './components/tools/PromoRoiCalculator';
import { TOOL_TABS, Route, parsePath, pathForRoute, pathForTab } from './seo';

export default function App({ initialPath }: { initialPath?: string } = {}) {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('theme');
        if (saved) return saved === 'dark';
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      } catch (e) {
        return false;
      }
    }
    return false;
  });

  const [route, setRoute] = useState<Route>(() =>
    parsePath(initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/'))
  );
  const activeTab = route.tab;

  // Browser back/forward buttons
  useEffect(() => {
    const onPop = () => setRoute(parsePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (next: Route) => {
    const path = pathForRoute(next);
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setRoute(next);
  };
  const openResume = () => openDoc('resume');

  useEffect(() => {
    try {
      const root = document.documentElement;
      if (darkMode) {
        root.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        root.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    } catch (e) {
      // Storage error safeguard
    }
  }, [darkMode]);

  const tabsList = [
    { id: 'about', label: 'About & Bio' },
    { id: 'capabilities', label: 'Capabilities' },
    { id: 'experience', label: 'Experience' },
    { id: 'tools', label: 'Free Tools' },
    { id: 'blog', label: 'Blog Insights' },
    { id: 'ai-hobby', label: 'AI Hobby' },
    { id: 'contact', label: 'Contact' },
  ];

  const navTab = TOOL_TABS.includes(activeTab) ? 'tools' : activeTab;
  const currentTabIdx = tabsList.findIndex((t) => t.id === navTab);
  const prevTab = currentTabIdx > 0 ? tabsList[currentTabIdx - 1] : null;
  const nextTab = currentTabIdx < tabsList.length - 1 ? tabsList[currentTabIdx + 1] : null;

  const handleTabChange = (tabId: string) => {
    navigate({ tab: parsePath(pathForTab(tabId)).tab, postSlug: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActivePage = () => {
    switch (activeTab) {
      case 'about':
        return <Hero onOpenResumeModal={openResume} onNavigateTab={handleTabChange} />;
      case 'capabilities':
        return (
          <div className="pt-24 min-h-[70vh]">
            <KeyCapabilities />
          </div>
        );
      case 'experience':
        return (
          <div className="pt-24 min-h-[70vh]">
            <ExperienceTimeline />
          </div>
        );
      case 'simulator':
        return (
          <div className="pt-24 min-h-[70vh]">
            <RGMCalculatorWidget />
          </div>
        );
      case 'tools':
        return <ToolsHub onNavigate={handleTabChange} />;
      case 'tool-elasticity':
        return <ElasticityCalculator onNavigate={handleTabChange} />;
      case 'tool-promo':
        return <PromoRoiCalculator onNavigate={handleTabChange} />;
      case 'portfolio':
        return (
          <div className="pt-24 min-h-[70vh]">
            <PortfolioSection />
          </div>
        );
      case 'blog':
        return (
          <div className="pt-24 min-h-[70vh]">
            <BlogSection
              activeSlug={route.postSlug}
              onOpenPost={(slug) => navigate({ tab: 'blog', postSlug: slug })}
            />
          </div>
        );
      case 'ai-hobby':
        return (
          <AiHobbySection
            activeSlug={route.projectSlug ?? null}
            onOpenProject={(slug) => navigate({ tab: 'ai-hobby', postSlug: null, projectSlug: slug })}
          />
        );
      case 'contact':
        return (
          <div className="pt-24 min-h-[70vh]">
            <ContactSection />
          </div>
        );
      default:
        return <Hero onOpenResumeModal={openResume} onNavigateTab={handleTabChange} />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 selection:bg-blue-500 selection:text-white flex flex-col justify-between">
        <SEOHead route={route} />
        <Header
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onOpenResumeModal={openResume}
          activeTab={activeTab}
          setActiveTab={handleTabChange}
        />

        {/* Tab Page Container */}
        <main className="flex-grow">
          {renderActivePage()}

          {/* Page Bottom Navigation */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
              {prevTab ? (
                <a
                  {...tabLink(prevTab.id, handleTabChange)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all cursor-pointer"
                  id="prev-page-btn"
                >
                  <ChevronLeft className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Previous: {prevTab.label}</span>
                </a>
              ) : (
                <div />
              )}

              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 hidden sm:inline-block">
                Page {currentTabIdx + 1} of {tabsList.length}
              </span>

              {nextTab ? (
                <a
                  {...tabLink(nextTab.id, handleTabChange)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all ml-auto cursor-pointer"
                  id="next-page-btn"
                >
                  <span>Next: {nextTab.label}</span>
                  <ChevronRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </a>
              ) : (
                <div />
              )}
            </div>
          </div>
        </main>

        <DocViewer />

        <Footer
          onOpenResumeModal={openResume}
          activeTab={activeTab}
          setActiveTab={handleTabChange}
        />
      </div>
    </ErrorBoundary>
  );
}
