"use client";

import { useState, useEffect, useTransition } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns";
import { getEvents, createEvent, deleteEvent } from "@/app/actions/events";
import type { CalendarEvent } from "@/app/actions/events";
import { EventModal } from "./event-modal";

export function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMonth]);

  function loadEvents() {
    startTransition(async () => {
      try {
        const data = await getEvents(
          currentMonth.getFullYear(),
          currentMonth.getMonth()
        );
        setEvents(data);
      } catch {
        // Not authenticated or no table yet — show empty
        setEvents([]);
      }
    });
  }

  function handleCreateEvent(formData: FormData) {
    startTransition(async () => {
      await createEvent(formData);
      loadEvents();
      setShowModal(false);
    });
  }

  function handleDeleteEvent(eventId: string) {
    startTransition(async () => {
      await deleteEvent(eventId);
      loadEvents();
    });
  }

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    days.push(day);
    day = addDays(day, 1);
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function getEventsForDay(date: Date) {
    return events.filter((e) => isSameDay(new Date(e.start_time), date));
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition text-sm"
          >
            &larr; Prev
          </button>
          <button
            onClick={() => setCurrentMonth(new Date())}
            className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition text-sm"
          >
            Today
          </button>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition text-sm"
          >
            Next &rarr;
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
        {/* Week day headers */}
        <div className="grid grid-cols-7 bg-gray-50 dark:bg-gray-800/50">
          {weekDays.map((wd) => (
            <div
              key={wd}
              className="py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide"
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7">
          {days.map((d, i) => {
            const dayEvents = getEventsForDay(d);
            const inMonth = isSameMonth(d, currentMonth);
            const today = isToday(d);

            return (
              <div
                key={i}
                onClick={() => {
                  setSelectedDate(d);
                  setShowModal(true);
                }}
                className={`min-h-[100px] border-t border-r border-gray-200 dark:border-gray-700 p-2 cursor-pointer transition hover:bg-blue-50 dark:hover:bg-blue-900/20 ${
                  !inMonth ? "bg-gray-50 dark:bg-gray-900/30" : ""
                } ${i % 7 === 0 ? "border-l-0" : ""}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-sm font-medium ${
                      today
                        ? "bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center"
                        : inMonth
                        ? "text-foreground"
                        : "text-gray-400 dark:text-gray-600"
                    }`}
                  >
                    {format(d, "d")}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((evt) => (
                    <div
                      key={evt.id}
                      className="group flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div
                        className="text-xs px-1.5 py-0.5 rounded truncate flex-1"
                        style={{
                          backgroundColor: evt.color + "20",
                          color: evt.color,
                          borderLeft: `2px solid ${evt.color}`,
                        }}
                      >
                        {format(new Date(evt.start_time), "HH:mm")}{" "}
                        {evt.title}
                      </div>
                      <button
                        onClick={() => handleDeleteEvent(evt.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-500 text-xs hover:text-red-700 transition"
                        title="Delete event"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-gray-400">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isPending && (
        <div className="fixed top-4 right-4 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg shadow-lg">
          Loading...
        </div>
      )}

      {/* Event Modal */}
      {showModal && selectedDate && (
        <EventModal
          date={selectedDate}
          onClose={() => setShowModal(false)}
          onSubmit={handleCreateEvent}
        />
      )}
    </div>
  );
}
