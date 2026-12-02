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
const DESTINATARIO = "matteosempro@gmail.com";
const MAX_LUNGHEZZA_MAILTO = 1800;
const mailBtn = document.getElementById("mailBtn");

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

function inizioSettimana() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
}

function rigaMail(evento) {
    const giorno = (d) => d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
    let quando = giorno(evento.start);
    if (evento.allDay && evento.end) {
        const ultimo = new Date(evento.end.getTime() - 864e5);
        if (ultimo.toDateString() !== evento.start.toDateString()) quando += ` → ${giorno(ultimo)}`;
    } else if (!evento.allDay) {
        quando += ` ore ${evento.start.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}`;
    }
    const classi = evento.extendedProps.classi || [];
    const dettaglio = classi.length ? ` (Classi: ${classi.map(etichettaClasse).join(", ")})` : " (Tutte le classi)";
    return `- ${quando}: ${evento.title}${dettaglio}`;
}

function costruisciMailto() {
    const da = inizioSettimana();
    const a = new Date(da);
    a.setDate(a.getDate() + 7);
    const ultimoGiorno = new Date(a.getTime() - 864e5);
    const f = (d) => d.toLocaleDateString("it-IT");
    const periodo = `${f(da)} - ${f(ultimoGiorno)}`;

    const eventi = calendar.getEvents()
        .filter((e) => e.start < a && (e.end || new Date(e.start.getTime() + 1)) > da)
        .sort((x, y) => x.start - y.start);

    const oggetto = `Circolari della settimana ${periodo}`;
    const compone = (righe) => `mailto:${DESTINATARIO}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(righe)}`;
    const intestazione = `Circolari e impegni della settimana ${periodo}:\n\n`;

    if (!eventi.length) return compone(intestazione + "Nessuna circolare o impegno in programma questa settimana.");

    const righe = [];
    for (const e of eventi) {
        const prova = intestazione + righe.concat(rigaMail(e)).join("\n") + "\n\n[...]";
        if (compone(prova).length > MAX_LUNGHEZZA_MAILTO) break;
        righe.push(rigaMail(e));
    }
    let corpo = intestazione + righe.join("\n");
    if (righe.length < eventi.length) corpo += `\n\n...e altri ${eventi.length - righe.length} impegni: vedi il calendario.`;
    return compone(corpo);
}

mailBtn.addEventListener("click", () => {
    if (typeof calendar === "undefined" || typeof calendar.getEvents !== "function") return;
    mailBtn.href = costruisciMailto();
});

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
