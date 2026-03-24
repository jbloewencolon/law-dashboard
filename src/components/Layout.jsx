import { Scale } from 'lucide-react';
import { SITE_URL, BOOKING_URL } from '../utils/constants';

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">
              AI Ethics &amp; Compliance Navigator
            </h1>
            <p className="text-xs text-gray-500">by AI Alt Lab</p>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              <a
                href={SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 transition-colors hover:text-gray-800"
              >
                AI Alt Lab
              </a>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 transition-colors hover:text-gray-800"
              >
                Book a Consultation
              </a>
            </div>
            <p className="text-xs text-gray-400">
              For informational purposes only. Not legal advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
