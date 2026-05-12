"use client";

import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { PokemonTypeProvider } from "@/context/PokemonTypeContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PokemonTypeProvider>
      <div className="h-screen w-full overflow-x-hidden">

        <Sidebar />

        <main className="ml-56 mt-0 min-h-[100vh] text-gray-900">
          {children}
        </main>
      </div>
    </PokemonTypeProvider>
  );
}
