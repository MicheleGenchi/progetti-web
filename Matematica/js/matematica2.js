// 1. Funzione per deselezionare tutte le caselle
function resetCaselle() {
    const checkboxes = document.querySelectorAll('#check input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
}

// 2. La tua funzione contaSpunte corretta
function contaSpunte2() {
    // Conta solo le checkbox dentro la tabella .numeri
    var selezionati = document.querySelectorAll('#check input[type="checkbox"]:checked').length;

    var operazione = document.getElementById('operazione');
    var primo = document.getElementById('primo');
    var secondo = document.getElementById('secondo');

    // Controlla il testo dentro l'elemento operazione (non l'elemento stesso)
    if (operazione.innerText.trim() === "") {
        primo.innerText = selezionati;
    } else {
        secondo.innerText = selezionati;
    }
}

// 3. Gestione del clic sui 4 simboli (+, -, X, ÷)
function impostaOperazione(simbolo) {
    // Inserisce il simbolo scelto
    document.getElementById('operazione').innerText = simbolo;

    // Azzera le spunte così l'utente può contare da capo il secondo numero
    resetCaselle();
    document.getElementById('secondo').innerText = "0";
}

// 4. Calcola il risultato quando si preme =
function calcolaRisultato() {
    var num1 = parseInt(document.getElementById('primo').innerText) || 0;
    var num2 = parseInt(document.getElementById('secondo').innerText) || 0;
    var op = document.getElementById('operazione').innerText.trim();
    var elementoRisultato = document.getElementById('vrisultato');
    var totale = 0;

    if (op === "") {
        elementoRisultato.innerText = num1;
        return;
    }

    switch (op) {
        case '+':
            totale = num1 + num2;
            break;
        case '-':
            totale = num1 - num2;
            break;
        case 'x':
            totale = num1 * num2;
            break;
        case '÷':
            if (num2 === 0) {
                elementoRisultato.innerText = "Impossibile dividere per 0";
                return;
            }
            // Arrotonda a massimo 2 decimali se il numero non è intero
            totale = Number((num1 / num2).toFixed(2));
            break;
    }

    elementoRisultato.innerText = totale;
}

// 4. Al caricamento della pagina, pulisci tutto
window.addEventListener('DOMContentLoaded', function () {
    resetCaselle();

    // Collega il clic alle 4 celle della tabella
    document.getElementById('addizione').onclick = () => impostaOperazione('+');
    document.getElementById('sottrazione').onclick = () => impostaOperazione('-');
    document.getElementById('moltiplicazione').onclick = () => impostaOperazione('x');
    document.getElementById('divisione').onclick = () => impostaOperazione('÷');
    document.getElementById('risultato').onclick = () => calcolaRisultato();
    document.getElementById('cancella').onclick = () => {
        resetCaselle();
        document.getElementById('primo').innerText = "";
        document.getElementById('secondo').innerText = "";
        document.getElementById('operazione').innerText = "";
        document.getElementById('vrisultato').innerText = "";
    }
});