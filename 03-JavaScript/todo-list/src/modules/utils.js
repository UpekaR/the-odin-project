import {
    format,
    parseISO,
    isToday,
    isBefore,
    isAfter,
    isValid,
    startOfDay
} from "date-fns";

export function getTodayDate() {
    return format(new Date(), "yyyy-MM-dd");
}

export function formatDate(date) {
    if (!date) return "No deadline";

    const parsedDate = parseISO(date);

    if (!isValid(parsedDate)) return "Invalid date";

    if (isToday(parsedDate)) return "Today";

    return format(parsedDate, "dd MMM yyyy");
}

export function isDueToday(date) {
    if (!date) return false;

    return isToday(parseISO(date));
}

export function isOverdue(date) {
    if (!date) return false;

    return isBefore(
        parseISO(date),
        startOfDay(new Date())
    );
}

export function isUpcoming(date) {
    if (!date) return false;

    return isAfter(
        parseISO(date),
        startOfDay(new Date())
    );
}

export function formatDuration(minutes) {
    if (!minutes || minutes <= 0) {
        return "Not estimated";
    }

    if (minutes < 60) {
        return `${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return remaining
        ? `${hours}h ${remaining}m`
        : `${hours}h`;
}

export function getPriorityWeight(priority) {
    const priorities = {
        urgent: 4,
        high: 3,
        medium: 2,
        low: 1
    };

    return priorities[priority] || 0;
}

export function getGreeting() {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";

    return "Good evening";
}