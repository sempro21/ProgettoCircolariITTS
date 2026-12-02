// ⚠️ Cambia queste credenziali. Sono visibili a chiunque apra il sorgente della pagina.
const CREDENZIALI = { username: "admin", password: "belluzzi2026" };
const CHIAVE_SESSIONE = "accessoEffettuato";

(() => {
    const schermata = document.getElementById("loginScreen");
    const form = document.getElementById("loginForm");
    const campoUser = document.getElementById("loginUser");
    const campoPass = document.getElementById("loginPass");
    const errore = document.getElementById("loginError");
    const esci = document.getElementById("logoutBtn");

    function sbloccato() {
        try {
            return sessionStorage.getItem(CHIAVE_SESSIONE) === "1";
        } catch {
            return false;
        }
    }

    function imposta(valore) {
        try {
            if (valore) sessionStorage.setItem(CHIAVE_SESSIONE, "1");
            else sessionStorage.removeItem(CHIAVE_SESSIONE);
        } catch {
            return;
        }
    }

    function mostraCalendario() {
        document.body.classList.remove("locked");
        schermata.hidden = true;
        // FullCalendar ricalcola le dimensioni ora che la pagina è visibile
        requestAnimationFrame(() => {
            try {
                if (typeof calendar !== "undefined" && typeof calendar.updateSize === "function") calendar.updateSize();
            } catch {
                return;
            }
        });
    }

    function mostraLogin() {
        document.body.classList.add("locked");
        schermata.hidden = false;
        form.reset();
        errore.textContent = "";
        campoUser.focus();
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (campoUser.value.trim() === CREDENZIALI.username && campoPass.value === CREDENZIALI.password) {
            imposta(true);
            mostraCalendario();
        } else {
            errore.textContent = "Username o password errati";
            campoPass.value = "";
            form.classList.remove("shake");
            void form.offsetWidth;
            form.classList.add("shake");
            campoPass.focus();
        }
    });

    esci.addEventListener("click", () => {
        imposta(false);
        mostraLogin();
    });

    if (sbloccato()) mostraCalendario();
    else campoUser.focus();
})();
