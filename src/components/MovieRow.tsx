import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Movie } from '@/types'
import MovieCard from './MovieCard'

export default function MovieRow({ title, movies }: { title: string; movies: Movie[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null)

  function scrollBy(amount: number) {
    scrollerRef.current?.scrollBy({ left: amount, behavior: 'smooth' })
  }

  if (movies.length === 0) return null

  return (
    <section className="group/row relative px-4 py-3 md:px-10">
      <h2 className="mb-2 text-base font-semibold text-gray-100 md:text-lg">{title}</h2>
      <div className="relative">
        <button
          aria-label="Scroll left"
          onClick={() => scrollBy(-600)}
          className="absolute left-0 top-0 z-20 hidden h-full w-10 items-center justify-center bg-gradient-to-r from-kusu-black to-transparent text-white opacity-0 transition-opacity group-hover/row:opacity-100 md:flex"
        >
          <ChevronLeft />
        </button>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex gap-2 overflow-x-auto scroll-smooth py-2"
        >
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>

        <button
          aria-label="Scroll right"
          onClick={() => scrollBy(600)}
          className="absolute right-0 top-0 z-20 hidden h-full w-10 items-center justify-center bg-gradient-to-l from-kusu-black to-transparent text-white opacity-0 transition-opacity group-hover/row:opacity-100 md:flex"
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  )
}
