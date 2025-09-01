
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="w-full max-w-5xl py-6 mb-8 text-center">
      <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
        provE_Wow!
      </h1>
      <p className="mt-2 text-slate-400 text-lg">
        Veja-se em um novo look, gerado por Inteligência Artificial.
      </p>
    </header>
  );
};

export default Header;