"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Car, CarCategory, PackageLimits } from "@/lib/types";
import { CarCard } from "./CarCard";

const CATEGORIES: Array<"All" | CarCategory> = ["All", "Hatchback", "Sedan", "SUV", "MPV"];

type SortMode = "featured" | "price-asc" | "price-desc" | "name";

export function CarsExplorer({
  cars,
  packages,
  whatsappNumber,
}: {
  cars: Car[];
  packages: PackageLimits;
  whatsappNumber: string;
}) {
  const [category, setCategory] = useState<"All" | CarCategory>("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cars.filter((car) => {
      if (category !== "All" && car.category !== category) return false;
      if (q && !`${car.name} ${car.category} ${car.fuel} ${car.transmission}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (a.price12h ?? Number.MAX_SAFE_INTEGER) - (b.price12h ?? Number.MAX_SAFE_INTEGER));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (b.price12h ?? -1) - (a.price12h ?? -1));
    } else if (sortBy === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return sorted;
  }, [cars, category, query, sortBy]);

  return (
    <div className="space-y-8">
      <search>
        <div className="flex flex-col gap-4 rounded-2xl border border-[#d9ad45]/25 bg-[#101010] p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter cars by category">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const count =
                cat === "All" ? cars.length : cars.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#f2d27d] bg-gradient-to-r from-[#f3d685] to-[#d9ad45] text-[#080808]"
                      : "border-white/15 bg-[#161616] text-[#cfcfcf] hover:border-[#d9ad45]/50 hover:text-white"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[0.7rem] tabular-nums ${
                      active ? "bg-[#080808]/18 text-[#080808]" : "bg-white/10 text-[#cfcfcf]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <div className="relative">
              <label htmlFor="fleet-search" className="visually-hidden">
                Search car models
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#d9ad45]"
                aria-hidden="true"
              />
              <input
                id="fleet-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by car name, fuel or category..."
                className="rentzo-input pl-10"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#d9ad45]" aria-hidden="true" />
              <label htmlFor="fleet-sort" className="visually-hidden">
                Sort fleet
              </label>
              <select
                id="fleet-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="rentzo-input min-w-[200px]"
              >
                <option value="featured">Recommended Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>
      </search>

      <div className="flex items-center justify-between text-sm text-[#cfcfcf]">
        <p aria-live="polite">
          Showing <span className="font-bold text-[#f2d27d] tabular-nums">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "vehicle" : "vehicles"} · All Cars Are Top Model
        </p>
        {(category !== "All" || query) && (
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
            }}
            className="text-xs font-semibold text-[#f2d27d] underline-offset-4 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#d9ad45]/25 bg-[#111111] p-12 text-center">
          <p className="text-lg font-semibold text-white">No cars matched your filter.</p>
          <p className="mt-2 text-sm text-[#a6a6a6]">
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
            }}
            className="btn-outline-gold mt-5"
          >
            Show All Cars
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              packages={packages}
              whatsappNumber={whatsappNumber}
            />
          ))}
        </div>
      )}
    </div>
  );
}
