import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
      <div className="container mx-auto px-6 text-center">
        <p className="font-medium text-slate-300 mb-2">
          © {new Date().getFullYear()} Karnataka Power Corporation Limited (KPCL). All Rights Reserved.
        </p>
        <p className="text-sm opacity-60">
          Powering Karnataka's Future
        </p>
      </div>
    </footer>
  );
};

export default Footer;