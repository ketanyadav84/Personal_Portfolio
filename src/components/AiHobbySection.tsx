import React, { useState } from 'react';
import { ExternalLink, Info, Play } from 'lucide-react';
import { AI_PROJECTS } from '../data/aiProjectsData';
import { AiProject } from '../types';
import { pathForProject } from '../seo';
import { linkProps } from './navLink';

interface AiHobbySectionProps {
  activeSlug: string | null;
  onOpenProject: (slug: string) => void;
}

export const AiHobbySection: React.FC<AiHobbySectionProps> = ({ activeSlug, onOpenProject }) => {
  const project = AI_PROJECTS.find((p) => p.slug === activeSlug) ?? AI_PROJECTS[0];

  return (
    <section className="pt-28 pb-16 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="text-center space-y-3 max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">AI Hobby</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            AI projects I build for fun
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
            Working apps from my own time, where I learn AI by building with it. Pick a project and try it on this page.
          </p>
        </header>

        <nav
          aria-label="AI projects"
          className="flex gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800"
        >
          {AI_PROJECTS.map((p) => {
            const isActive = p.slug === project.slug;
            return (
              <a
                key={p.slug}
                {...linkProps(pathForProject(p.slug), () => onOpenProject(p.slug))}
                aria-current={isActive ? 'page' : undefined}
                className={`shrink-0 px-4 py-3 -mb-px text-sm font-bold border-b-2 transition-colors ${
                  isActive
                    ? 'border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {p.tabLabel}
              </a>
            );
          })}
        </nav>

        <ProjectPanel key={project.slug} project={project} />
      </div>
    </section>
  );
};

const ProjectPanel: React.FC<{ project: AiProject }> = ({ project }) => {
  // The app loads only when asked for, so the page stays fast and a sleeping app isn't woken by every visit.
  const [launched, setLaunched] = useState(false);

  return (
    <div className="space-y-6">
      <div className="space-y-4 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{project.title}</h2>
        <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">{project.summary}</p>
        {project.highlights.length > 0 && (
          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}
        <p className="text-sm text-slate-600 dark:text-slate-300">
          <span className="font-bold text-slate-900 dark:text-white">Built with:</span> {project.builtWith.join(', ')}
        </p>
      </div>

      {project.notice && (
        <p
          role="note"
          className="flex items-start gap-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200"
        >
          <Info className="w-5 h-5 shrink-0" />
          <span>{project.notice}</span>
        </p>
      )}

      {launched ? (
        <iframe
          src={project.appUrl}
          title={project.title}
          allow="microphone; autoplay; clipboard-write"
          className="w-full h-[80vh] min-h-[600px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white"
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-6 py-16 text-center space-y-4">
          <button
            onClick={() => setLaunched(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Launch the app
          </button>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            It runs on Hugging Face. If nobody has used it for a while, it can take a minute to wake up.
          </p>
        </div>
      )}

      <a
        href={project.appUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
      >
        Open the app in a new tab <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
};
