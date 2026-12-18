import { register } from "../vendor/calendar-component/calendar.js";
import de from "../vendor/calendar-component/i18n/de.js";

const EVENT_MODAL_ID = "calendarEventModal";
const KIND_LABELS = {
    "erfasst": "überlieferte Originale",
    "verzeichnet/erwähnt": "verzeichnete und erwähnte Briefe",
};

register({});
// register()

let currentYear = 1657;
let undatedYear = null;
const UNDATED_LABEL = "ohne Jahr";
function createCalendar(i18n, allEvents, onEventClick) {
    const calendar = document.querySelector("acdh-ch-calendar");
    const activeKinds = new Set();
    const activeRecipients = new Set();
    const activeDestinations = new Set();
    const eventCountsByDate = new Map();
    let filteredEventsByYear = new Map();
    const yearsWithEvents = allEvents
        .map((event) => event.date.getUTCFullYear())
        .filter((year) => year !== undatedYear);
    const overviewStartYear = Math.min(...yearsWithEvents);
    const overviewEndYear = Math.max(...yearsWithEvents);

    function renderFilteredYear() {
        calendar.querySelector("#calendar-year-title").textContent =
            currentYear === undatedYear ? UNDATED_LABEL : String(currentYear);
        calendar.querySelector("acdh-ch-calendar-year").setData({
            currentYear,
            eventsByDate: filteredEventsByYear.get(currentYear) ?? null,
        });
    }

    function selectMonth(year, monthIndex) {
        calendar.setData({ events: allEvents, currentYear: year });
        currentYear = calendar.currentYear;
        writeYearToURL(currentYear);
        renderFilteredYear();
        const month = calendar.querySelectorAll("acdh-ch-calendar-year table")[monthIndex];
        const caption = month.querySelector("caption");
        caption.tabIndex = -1;
        caption.setAttribute("aria-label", `${i18n.months[monthIndex]} ${year}`);
        caption.focus({ preventScroll: true });
        month.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
    }

    function renderOverview() {
        const years = calendar.querySelector(".calendar-overview-years");
        const table = document.createElement("table");
        table.className = "calendar-overview-grid";
        table.setAttribute("aria-label", "Kalendereinträge pro Monat und Jahr");
        if (yearsWithEvents.length > 0) {
            const header = table.createTHead().insertRow();
            header.append(document.createElement("td"));
            const months = i18n.months;
            const countsByYear = new Map();

            for (let year = overviewStartYear; year <= overviewEndYear; year++) {
                const counts = Array(12).fill(0);
                for (const [date, events] of filteredEventsByYear.get(year) ?? []) {
                    counts[Number(date.slice(5, 7)) - 1] += events.length;
                }
                countsByYear.set(year, counts);
                const heading = document.createElement("th");
                heading.scope = "col";
                heading.className = "calendar-overview-year";
                heading.textContent = String(year);
                header.append(heading);
            }

            const body = table.createTBody();
            months.forEach((month, monthIndex) => {
                const row = body.insertRow();
                const heading = document.createElement("th");
                heading.scope = "row";
                heading.textContent = month;
                row.append(heading);
                for (let year = overviewStartYear; year <= overviewEndYear; year++) {
                    const count = countsByYear.get(year)[monthIndex];
                    const cell = row.insertCell();
                    cell.dataset.level = count === 0 ? "0" : count < 5 ? "1" : count < 10 ? "2" : count < 20 ? "3" : "4";
                    const label = `${month} ${year}: ${count} ${count === 1 ? "Eintrag" : "Einträge"}`;
                    cell.title = label;
                    if (count > 0) {
                        const button = document.createElement("button");
                        button.type = "button";
                        button.className = "calendar-overview-month";
                        button.setAttribute("aria-label", `${label}. Monat in der Jahresansicht öffnen`);
                        button.addEventListener("click", () => selectMonth(year, monthIndex));
                        cell.append(button);
                    } else {
                        const text = document.createElement("span");
                        text.className = "visually-hidden";
                        text.textContent = "0 Einträge";
                        cell.append(text);
                    }
                }
            });
            years.replaceChildren(table);
        } else {
            const message = document.createElement("p");
            message.textContent = "Keine datierten Einträge vorhanden.";
            years.replaceChildren(message);
        }

    }

    function applyFilter() {
        const filtered = allEvents.filter((event) =>
            (activeKinds.size === 0 || activeKinds.has(filterValue(event.kind)))
            && (activeRecipients.size === 0 || activeRecipients.has(filterValue(eventRecipient(event))))
            && (activeDestinations.size === 0 || activeDestinations.has(filterValue(event.destination)))
        );
        eventCountsByDate.clear();
        filteredEventsByYear = new Map();
        filtered.forEach((event) => {
            const date = event.date.toISOString().slice(0, 10);
            const year = event.date.getUTCFullYear();
            if (!filteredEventsByYear.has(year)) filteredEventsByYear.set(year, new Map());
            const eventsByDate = filteredEventsByYear.get(year);
            if (!eventsByDate.has(date)) eventsByDate.set(date, []);
            eventsByDate.get(date).push(event);
            const counts = eventCountsByDate.get(date) ?? new Map();
            counts.set(event.kind, (counts.get(event.kind) ?? 0) + 1);
            eventCountsByDate.set(date, counts);
        });
        renderFilteredYear();
        renderOverview();
    }
    if (i18n != null) {
        /** Optionally set locale, defaults to english. */
        calendar.setI18n(i18n);
    }

    calendar.setData({ events: allEvents, currentYear });
    currentYear = calendar.currentYear;

    const filterContainer = calendar.querySelector(".calendar-filters");
    createMetadataFilter(filterContainer.querySelector("[data-field='kind']"), allEvents, activeKinds, applyFilter, KIND_LABELS);
    createMetadataFilter(filterContainer.querySelector("[data-field='recipient']"), allEvents, activeRecipients, applyFilter);
    createMetadataFilter(filterContainer.querySelector("[data-field='destination']"), allEvents, activeDestinations, applyFilter);
    applyFilter();

    const updateEventCountBadges = () => {
        calendar.querySelectorAll("acdh-ch-calendar-year button[data-event-kinds]").forEach((button) => {
            const counts = eventCountsByDate.get(button.getAttribute("aria-label"));
            if (counts != null && counts.size > 1) {
                button.dataset.erfasstCount = String(counts.get("erfasst") ?? 0);
                button.dataset.verzeichnetCount = String(counts.get("verzeichnet/erwähnt") ?? 0);
            }
        });
    };

    const relabelUndatedYear = () => {
        const year = String(undatedYear);
        calendar.querySelectorAll("acdh-ch-calendar-year-picker label, acdh-ch-calendar-year-picker option").forEach((element) => {
            const input = element.querySelector?.("input");
            const value = input?.value ?? element.value;
            if (value !== year) return;
            const text = element.querySelector?.("span") ?? element;
            if (text.textContent !== UNDATED_LABEL) text.textContent = UNDATED_LABEL;
        });
    };

    const onMutation = () => {
        relabelUndatedYear();
        updateEventCountBadges();
    };

    onMutation();
    new MutationObserver(onMutation).observe(calendar, { childList: true, subtree: true });

    calendar.addEventListener("calendar-event-click", onEventClick);
    calendar.addEventListener("calendar-year-select", (event) => {
        currentYear = event.detail.year;
        writeYearToURL(currentYear);
        renderFilteredYear();
    });

}

function eventRecipient(event) {
    return filterValue(event.recipient) ?? event.recipient_worked_out;
}

function filterValue(value) {
    return typeof value === "string" && value.trim() ? value.trim() : null;
}

function createMetadataFilter(details, events, selected, onChange, labels = {}) {
    const field = details.dataset.field;
    const counts = new Map();
    events.forEach((event) => {
        const value = filterValue(field === "recipient" ? eventRecipient(event) : event[field]);
        counts.set(value, (counts.get(value) ?? 0) + 1);
    });

    const selectedCount = details.querySelector(".calendar-filter-selected");
    const updateSummary = () => {
        selectedCount.textContent = selected.size ? `(${selected.size})` : "";
    };
    const clear = details.querySelector("button");
    const options = details.querySelector(".calendar-filter-options");
    const displayValue = (value) => value === null ? "Nicht angegeben" : (labels[value] ?? value);
    const values = [...counts.keys()].sort((a, b) => {
        if (a === null) return 1;
        if (b === null) return -1;
        return displayValue(a).localeCompare(displayValue(b), "de");
    });
    values.forEach((value) => {
        const option = document.createElement("label");
        option.className = "calendar-filter-option";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        const text = document.createElement("span");
        text.textContent = `${displayValue(value)} (${counts.get(value)})`;
        checkbox.addEventListener("change", () => {
            if (checkbox.checked) selected.add(value);
            else selected.delete(value);
            updateSummary();
            onChange();
        });
        option.append(checkbox, text);
        options.append(option);
    });
    const search = details.querySelector("input[type='search']");
    if (search) {
        search.addEventListener("input", () => {
            const query = search.value.trim().toLocaleLowerCase("de");
            options.querySelectorAll("label").forEach((option) => {
                option.hidden = !option.textContent.toLocaleLowerCase("de").includes(query);
            });
        });
    }
    clear.addEventListener("click", () => {
        selected.clear();
        options.querySelectorAll("input").forEach((checkbox) => { checkbox.checked = false; });
        updateSummary();
        onChange();
    });
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;")
        .replaceAll("'", "&#39;");
}

function formatEventDescription(value) {
    return escapeHtml(value)
    .replaceAll("\\", "")
    .replace(/~~(.*?)~~/gu, '<del>$1</del>')
    .replace(/\*\*(.*?)\*\*/gu, '<strong>$1</strong>')
    // Note: using fst-normal because the em is inside italic text
    .replace(/\*(.*?)\*/gu, '<em class="fst-normal">$1</em>');
    }
// Remove "Leopold I." and the date from event labels
function normalizeEventLabel(value) {
    return String(value)
        .replace(/^Leopold I\.\s+/u, "")
        .replace(/\s+am\s+(?:\d{4}-\d{2}-\d{2}|\d{1,2}\.\s+\p{L}+\s+\d{4})/u, "")
        .trim();
}

function renderEventLabel(calendarEvent) {
    const label = escapeHtml(normalizeEventLabel(calendarEvent.label ?? ""));
    if (calendarEvent.link === true && typeof calendarEvent.id === "string") {
        const href = `${encodeURIComponent(calendarEvent.id)}.html`;
        return `<a href="${href}">${label}</a>`;
    }

    return label;
}

function ensureEventModal() {
    let modalElement = document.getElementById(EVENT_MODAL_ID);
    if (modalElement != null) {
        return modalElement;
    }

    modalElement = document.createElement("div");
    modalElement.id = EVENT_MODAL_ID;
    modalElement.className = "modal fade";
    modalElement.tabIndex = -1;
    modalElement.setAttribute("aria-labelledby", `${EVENT_MODAL_ID}Label`);
    modalElement.setAttribute("aria-hidden", "true");
    modalElement.innerHTML = `
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h1 class="modal-title fs-5" id="${EVENT_MODAL_ID}Label">Ereignisdetails</h1>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body"></div>
            </div>
        </div>
    `;

    document.body.append(modalElement);
    return modalElement;
}

function renderEventDetails(events) {
    const recorded = events.filter((calendarEvent) => calendarEvent.kind === "verzeichnet/erwähnt");
    const originals = events.filter((calendarEvent) => calendarEvent.kind === "erfasst");
    const distinctDescriptions = [...new Set(
        events
            .map((calendarEvent) => calendarEvent.description)
            .filter((description) => typeof description === "string" && description.trim() !== ""),
    )];

    const descriptionText = distinctDescriptions.length > 0
        ? distinctDescriptions.map(formatEventDescription).join(" | ")
        : false;
    const descriptionParagraph = descriptionText !== false
        ? `<p class="lead fst-italic">${descriptionText}</p>`
        : "";
    // Pair each recorded letter with its original (via original_letter_id);
    // an original shared by several recorded letters appears on the first one only.
    const usedOriginals = new Set();
    const rows = recorded.map((recordedEvent) => {
        const original = originals.find((candidate) => (
            candidate.id === recordedEvent.original_letter_id && !usedOriginals.has(candidate)
        ));
        if (original !== undefined) {
            usedOriginals.add(original);
        }
        return { recorded: recordedEvent, original };
    });
    originals
        .filter((original) => !usedOriginals.has(original))
        .forEach((original) => rows.push({ recorded: undefined, original }));

    const hasRecorded = recorded.length > 0;
    const hasOriginals = originals.length > 0;
    const workedOutRecipient = (row) => (
        row.recorded?.recipient_worked_out ?? row.original?.recipient_worked_out ?? ""
    );
    const hasWorkedOut = rows.some((row) => workedOutRecipient(row) !== "");
    const renderCell = (calendarEvent) => `<td>${calendarEvent ? renderEventLabel(calendarEvent) : ""}</td>`;

    let eventSections = "";
    if (rows.length > 0) {
        const head = [
            hasRecorded ? '<th scope="col">verzeichnete Briefe</th>' : "",
            hasOriginals ? '<th scope="col">überlieferte Originale</th>' : "",
            hasWorkedOut ? '<th scope="col">identifizierte Empfänger</th>' : "",
        ].join("");
        const body = rows.map((row) => `<tr>${
            hasRecorded ? renderCell(row.recorded) : ""
        }${
            hasOriginals ? renderCell(row.original) : ""
        }${
            hasWorkedOut ? `<td>${escapeHtml(workedOutRecipient(row))}</td>` : ""
        }</tr>`).join("");
        eventSections = `<table class="table table-sm">
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
    </table>`;
    }
    return `
        ${descriptionParagraph}
        ${eventSections}
    `;
}

function onEventClick(event) {
    const { date, events } = event.detail;
    const formattedDate = date.getUTCFullYear() === undatedYear
        ? UNDATED_LABEL
        : new Intl.DateTimeFormat("de-DE", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(date);
    const modalElement = ensureEventModal();
    const title = modalElement.querySelector(".modal-title");
    const body = modalElement.querySelector(".modal-body");

    if (title != null) {
        title.textContent = `${formattedDate}`;
    }

    if (body != null) {
        body.innerHTML = renderEventDetails(events);
    }

    const modal = new bootstrap.Modal(modalElement);
    modal.show();
}

async function request(url) {
    const response = await fetch(url);
    const events = await response.json();
    const dated = events
        .filter((event) => event.date)
        .map((event) => ({ ...event, date: new Date(event.date) }))
        .filter((event) => !Number.isNaN(event.date.getTime()));

    if (dated.length === 0) {
        throw new Error("Calendar data contains no valid dated events.");
    }
    const years = dated.map((event) => event.date.getUTCFullYear());
    const firstYear = Math.min(...years);
    const lastYear = Math.max(...years);

    // The calendar needs real dates, so undated events go into a dummy year after the last real one.
    undatedYear = lastYear + 1;
    const undated = events
        .filter((event) => !event.date)
        .map((event) => ({ ...event, date: new Date(Date.UTC(undatedYear, 0, 1)) }));

    return {
        events: [...dated, ...undated],
        firstYear,
        lastYear,
        hasUndated: undated.length > 0,
    };
}

function parseDateParam(value, { firstYear, lastYear, hasUndated }) {
    if (value === "undated" && hasUndated) {
        return { year: undatedYear };
    }

    if (!/^\d{4}(?:-\d{2}-\d{2})?$/.test(value ?? "")) return null;

    const year = Number(value.slice(0, 4));
    if (year < firstYear || year > lastYear) return null;
    if (value.length === 4) return { year };

    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        return null;
    }
    return { year, date: value };
}

function writeYearToURL(year) {
    const url = new URL(window.location.href);
    url.searchParams.set("date", year === undatedYear ? "undated" : String(year));
    window.history.replaceState({}, "", url);
}

try {
    const data = await request("js-data/calendarData.json");
    const params = new URLSearchParams(window.location.search);
    const selection = parseDateParam(params.get("date"), data);
    if (selection) currentYear = selection.year;
    createCalendar(de, data.events, onEventClick);
    if (selection?.date) {
        document
            .querySelector(`acdh-ch-calendar-year button[aria-label="${selection.date}"]`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    console.log("Successfully created calendar.");
} catch (error) {
    console.error("Failed to create calendar.\n", String(error));
}