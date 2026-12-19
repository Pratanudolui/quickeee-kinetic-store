import React from 'react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-ink/15 bg-ink py-5 text-bone">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <p className="font-mono text-xs text-bone/70">
          KINETIC. Studio & Street Tech — Mock Checkout Demo
        </p>
        <p className="text-sm font-medium tracking-wide text-bone">
          Made with ❤️ by Pratanu Dolui
        </p>
      </div>
    </footer>
  );
}
