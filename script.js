let calendar;

const modal = document.getElementById("eventModal");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");
const modalClassi = document.getElementById("modalClassi");
const filtroAnno = document.getElementById("filtroAnno");
const filtroSezione = document.getElementById("filtroSezione");
const filtroReset = document.getElementById("filtroReset");

const CHIAVE_FILTRI = "filtriClassi";

function etichettaClasse(classe) {
    if (classe.anno && classe.sezione) return `${classe.anno}${classe.sezione}`;
    if (classe.anno) return `${classe.anno}ª`;
    return `sez. ${classe.sezione}`;
}

function corrispondeFiltri(classi) {
    if (!classi || !classi.length) return true;
    const anno = Number(filtroAnno.value);
    const sezione = filtroSezione.value;
    if (!anno && !sezione) return true;
    return classi.some((c) =>
        (!anno || !c.anno || c.anno === anno) &&
        (!sezione || !c.sezione || c.sezione === sezione)
    );
}

function salvaFiltri() {
    try {
        localStorage.setItem(CHIAVE_FILTRI, JSON.stringify({ anno: filtroAnno.value, sezione: filtroSezione.value }));
    } catch {
        return;
    }
}

function ripristinaFiltri() {
    try {
        const salvati = JSON.parse(localStorage.getItem(CHIAVE_FILTRI));
        if (!salvati) return;
        filtroAnno.value = salvati.anno || "";
        filtroSezione.value = salvati.sezione || "";
    } catch {
        return;
    }
}

function aggiornaFiltri() {
    salvaFiltri();
    calendar.refetchEvents();
}

function formattaData(evento) {
    const opzioni = evento.allDay
        ? { day: "numeric", month: "long", year: "numeric" }
        : { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" };
    const inizio = evento.start.toLocaleString("it-IT", opzioni);
    if (!evento.end) return inizio;
    const fine = evento.end.toLocaleString("it-IT", opzioni);
    return fine === inizio ? inizio : `${inizio} → ${fine}`;
}

function apriModal(evento) {
    modalTitle.textContent = evento.title;
    modalDate.textContent = formattaData(evento);
    const classi = evento.extendedProps.classi || [];
    modalClassi.textContent = classi.length ? `Classi: ${classi.map(etichettaClasse).join(", ")}` : "Classi: tutte";
    modalBody.textContent = evento.extendedProps.description || "Nessun dettaglio presente.";
    modal.classList.add("open");
    modalClose.focus();
}

function chiudiModal() {
    modal.classList.remove("open");
}

modalClose.addEventListener("click", chiudiModal);

modal.addEventListener("click", (e) => {
    if (e.target === modal) chiudiModal();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") chiudiModal();
});

filtroAnno.addEventListener("change", aggiornaFiltri);
filtroSezione.addEventListener("change", aggiornaFiltri);

filtroReset.addEventListener("click", () => {
    filtroAnno.value = "";
    filtroSezione.value = "";
    aggiornaFiltri();
});

document.addEventListener("DOMContentLoaded", () => {
    ripristinaFiltri();

    calendar =new FullCalendar.Calendar(document.getElementById("calendar"), {
        initialView: "dayGridMonth",
        locale: "it",
        firstDay: 1,
        height: "100%",
        nowIndicator: true,
        dayMaxEvents: true,
        headerToolbar: {
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,listWeek"
        },
        buttonText: {
            today: "Oggi",
            month: "Mese",
            week: "Settimana",
            list: "Lista"
        },
        eventClick: (info) => {
            info.jsEvent.preventDefault();
            apriModal(info.event);
        }
    });

    calendar.render();
});
