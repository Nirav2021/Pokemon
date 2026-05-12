"use client";

import React, { createContext, useContext, useState } from "react";

interface PokemonTypeContextValue {
  selectedType: string;
  setSelectedType: (type: string) => void;
}

const PokemonTypeContext = createContext<PokemonTypeContextValue>({
  selectedType: "all",
  setSelectedType: () => {},
});

export function PokemonTypeProvider({ children }: { children: React.ReactNode }) {
  const [selectedType, setSelectedType] = useState<string>("all");
  return (
    <PokemonTypeContext.Provider value={{ selectedType, setSelectedType }}>
      {children}
    </PokemonTypeContext.Provider>
  );
}

export function usePokemonType() {
  return useContext(PokemonTypeContext);
}
