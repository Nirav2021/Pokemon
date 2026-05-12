"use client";

import { useEffect, useState, useCallback } from "react";
import { usePokemonType } from "@/context/PokemonTypeContext";

interface PokemonEntry {
  name: string;
  url: string;
}

interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonEntry[];
}

interface TypePokemon {
  pokemon: PokemonEntry;
  slot: number;
}

type ViewMode = "grid" | "list";

function getPokemonId(url: string): string {
  const parts = url.replace(/\/$/, "").split("/");
  return parts[parts.length - 1];
}

function getPokemonImage(id: string): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

const PageLimit = 20;

function PokemonGridCard({ pokemon, typeName }: { pokemon: PokemonEntry; typeName: string }) {
  const id = getPokemonId(pokemon.url);

  return (
    <div
      className={`flex flex-col items-center gap-3 rounded-2xl border p-4 
        hover:scale-105 hover:shadow-xl hover:shadow-black/40 transition-all duration-200 cursor-pointer backdrop-blur-sm`}
    >

      <div className="w-30 h-30">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getPokemonImage(id)}
          alt={pokemon.name}
          className="w-30 h-30"
          loading="lazy"
        />
      </div>

      <p className="text-sm font-semibold capitalize text-gray-800 text-center">
        {pokemon.name}
      </p>

    </div>
  );
}

function PokemonListCard({ pokemon, typeName }: { pokemon: PokemonEntry; typeName: string }) {
  const id = getPokemonId(pokemon.url);
  return (
    <div
      className={`flex items-center gap-4 rounded-xl border px-4 py-3 
        hover:shadow-lg hover:shadow-black/30 hover:translate-x-1 transition-all duration-150 cursor-pointer`}
    >
      <div className="w-15 h-15">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getPokemonImage(id)}
          alt={pokemon.name}
          className="w-14 h-14"
          loading="lazy"
        />
      </div>

        <p className="text-sm font-semibold capitalize text-gray-800 truncate">
          {pokemon.name}
        </p>

    </div>
  );
}

interface PaginationProps {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}

function Pagination({ page, totalPages, onPrev, onNext }: PaginationProps) {
  return (
    <div className="flex items-center justify-center gap-4 py-6">
      <button
        onClick={onPrev}
        disabled={page === 1}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 
          hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150"
      >
        Previous
      </button>

      <span className="text-sm text-gray-500">
        Page <span className="font-bold text-gray-800">{page}</span> of{" "}
        <span className="font-bold text-gray-800">{totalPages}</span>
      </span>

      <button
        onClick={onNext}
        disabled={page === totalPages}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 
          hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150"
      >
        Next
      </button>
    </div>
  );
}

export default function DashboardHomePage() {
  const { selectedType } = usePokemonType();

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [pokemon, setPokemon] = useState<PokemonEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const isAll = selectedType === "all";
  const totalPages = Math.max(1, Math.ceil(totalCount / PageLimit));

  useEffect(() => {
    setPage(1);
    setSearchQuery("");
  }, [selectedType]);

  const filteredPokemon = searchQuery.trim()
    ? pokemon.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : pokemon;

  const fetchPokemon = useCallback(async () => {
    setLoading(true);
    try {
      if (isAll) {
        const offset = (page - 1) * PageLimit;
        const res = await fetch(`/api/pokemon/list?limit=${PageLimit}&offset=${offset}`);
        const data: PokemonListResponse = await res.json();
        setPokemon(data.results ?? []);
        setTotalCount(data.count ?? 0);
      } else {
        const res = await fetch(`/api/pokemon/by-type/${selectedType}`);
        const data = await res.json();
        const entries: TypePokemon[] = data.pokemon ?? [];
        const list = entries.map((e) => e.pokemon);
        setTotalCount(list.length);
        const start = (page - 1) * PageLimit;
        setPokemon(list.slice(start, start + PageLimit));
      }
    } catch (err) {
      console.error("Failed to fetch pokemon:", err);
      setPokemon([]);
    } finally {
      setLoading(false);
    }
  }, [selectedType, page, isAll]);

  useEffect(() => {
    fetchPokemon();
  }, [fetchPokemon]);


  return (
    <div className="flex flex-col min-h-[100vh]">
      <div className="sticky top-0 z-30 backdrop-blur-md border-b border-gray-200 px-6 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  {selectedType}
            </h1>
          </div>

          <div className="flex-1 max-w-xs">
              <input
                id="pokemon-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name"
                className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-150 text-gray-800 placeholder-gray-400"
              />
          </div>

          <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-1">
            <button
              id="view-grid-btn"
              onClick={() => setViewMode("grid")}
              title="Grid view"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150 cursor-pointer
                ${viewMode === "grid"
                  ? "text-indigo-600 font-semibold"
                  : "text-gray-500 hover:text-gray-900"
                }`}
            >
              Grid
            </button>
            <button
              id="view-list-btn"
              onClick={() => setViewMode("list")}
              title="List view"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150 cursor-pointer
                ${viewMode === "list"
                  ? "text-indigo-600 font-semibold"
                  : "text-gray-500 hover:text-gray-900"
                }`}
            >
              List
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 py-6">
        {loading ? (
          <div>Loading...</div>
        ) : filteredPokemon.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4 text-gray-400">
            <p className="text-sm">
             No records found
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-sm text-indigo-500 hover:text-indigo-700 underline cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          <div className="flex flex-wrap gap-3">
            {filteredPokemon.map((p) => (
              <PokemonGridCard key={p.name} pokemon={p} typeName={selectedType} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredPokemon.map((p) => (
              <PokemonListCard key={p.name} pokemon={p} typeName={selectedType} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination — hidden while a search query is active */}
      {!loading && totalPages > 1 && !searchQuery && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
        />
      )}
    </div>
  );
}
