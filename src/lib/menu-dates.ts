export const CANTEEN_TIME_ZONE = "Europe/Vilnius";

export function canteenTime(now = new Date()): { date: string; hour: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CANTEEN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    hour: Number(values.hour),
  };
}

export function addMenuDays(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function isMenuDateOpen(
  date: string,
  availableDate: string | null,
  now = new Date(),
): boolean {
  const local = canteenTime(now);
  return (
    date === availableDate &&
    date >= local.date &&
    (date !== local.date || local.hour < 9)
  );
}

export function suggestedMenuDate(now = new Date()): string {
  const local = canteenTime(now);
  let date = local.hour < 9 ? local.date : addMenuDays(local.date, 1);
  while ([0, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay()))
    date = addMenuDays(date, 1);
  return date;
}

export function menuWeek(date: string, offset = 0): string[] {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const monday = addMenuDays(
    date,
    -(weekday === 0 ? 6 : weekday - 1) + offset * 7,
  );
  return Array.from({ length: 7 }, (_, index) => addMenuDays(monday, index));
}

export function menuCalendarDays(
  availableDate: string,
  offset: number,
  today: string,
): string[] {
  const minimum = addMenuDays(today, -7);
  const tomorrow = addMenuDays(today, 1);
  const maximum = availableDate > tomorrow ? availableDate : tomorrow;
  const weekday = (date: string) => {
    const day = new Date(`${date}T12:00:00Z`).getUTCDay();
    return day >= 1 && day <= 5;
  };
  const days = menuWeek(availableDate, offset).filter(
    (day) => day >= minimum && day <= maximum && weekday(day),
  );
  if (offset === 0 && days.length) {
    let previous = addMenuDays(days[0], -1);
    while (days.length < 5 && previous >= minimum) {
      if (weekday(previous)) days.unshift(previous);
      previous = addMenuDays(previous, -1);
    }
  }
  return days;
}
