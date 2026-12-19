import { useState } from 'react';
import { Calendar, Check, MapPin } from 'lucide-react';
import type { ClubEvent } from '../types/club';

interface EventsSectionProps {
  events: ClubEvent[];
  onRegisterEvent: (eventId: string) => void;
}

export function EventsSection({ events, onRegisterEvent }: EventsSectionProps) {
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);

  const handleRegister = (eventId: string) => {
    if (registeredIds.includes(eventId)) return;
    setRegisteredIds((prev) => [...prev, eventId]);
    onRegisterEvent(eventId);
  };

  return (
    <section id="events" className="bg-[#0E1117] border-t border-white/10 py-24 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#1D7BE8] mb-3">
              06. Events &amp; Innovision
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#E6EAF0] leading-[1.02] balance-text">
              Competitions, technical fest arenas, and intra-club sprints.
            </h2>
          </div>
          <p className="text-sm text-[#98A2B3] max-w-sm leading-relaxed">
            From national ASME EFX preparation camps to flagship challenges during NIT Rourkela Innovision.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {events.map((ev) => {
            const registered = registeredIds.includes(ev.id);
            return (
              <article
                key={ev.id}
                className="bg-[#12161D] border border-white/10 rounded-[4px] overflow-hidden flex flex-col group"
              >
                <div className="relative aspect-[16/10] bg-[#0B0D11] overflow-hidden">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#98A2B3]">
                    <span>{ev.category}</span>
                    <span className="font-mono-tabular">{ev.registrationsCount} registered</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-bold text-[#E6EAF0]">
                    {ev.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#98A2B3] leading-relaxed flex-1">
                    {ev.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10 space-y-1.5 text-xs text-[#98A2B3]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#1D7BE8]" />
                      <span>{ev.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#1D7BE8]" />
                      <span>{ev.venue}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!ev.registrationOpen || registered}
                    onClick={() => handleRegister(ev.id)}
                    className={`mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-[4px] transition-colors cursor-pointer disabled:cursor-default ${
                      registered
                        ? 'bg-[#181D26] text-[#E6EAF0] border border-white/20'
                        : ev.registrationOpen
                          ? 'bg-[#1D7BE8] hover:bg-[#368EF0] text-white'
                          : 'bg-[#181D26] text-[#98A2B3] border border-white/10'
                    }`}
                  >
                    {registered ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        RSVP Confirmed
                      </>
                    ) : ev.registrationOpen ? (
                      'Reserve Spot'
                    ) : (
                      'Registration Closed'
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
