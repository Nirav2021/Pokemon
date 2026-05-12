"use client";

import { useEffect, useState } from "react";
import { usePokemonType } from "@/context/PokemonTypeContext";

interface PokemonType {
  name: string;
  url: string;
}

export default function Sidebar() {
  const [types, setTypes] = useState<PokemonType[]>([]);
  const [loading, setLoading] = useState(true);
  const { selectedType, setSelectedType } = usePokemonType();

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const res = await fetch("/api/pokemon/types");
        const data = await res.json();
        setTypes(data.results ?? []);
      } catch (err) {
        console.error("Failed to fetch types:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTypes();
  }, []);

  const allTypes: PokemonType[] = [{ name: "all", url: "" }, ...types];

  return (
    <aside className="fixed top-0 left-0 w-56 h-[100vh] border-r border-gray-200 flex overflow-hidden z-40">

      <nav className="flex-1 overflow-y-auto py-2">
        {loading ? (
          <div className="flex px-3 py-2">
            Loading...
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5 px-2">
            {allTypes.map((type) => {
              const isActive = selectedType === type.name;
              return (
                <li key={type.name}>
                  <button
                    onClick={() => setSelectedType(type.name)}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer
                      ${
                        isActive
                          ? "text-indigo-600 font-semibold"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                      }`}
                  >
                    <span className="">{type.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </aside>
  );
}
