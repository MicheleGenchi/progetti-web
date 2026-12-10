
function contaSpunte() {
    var tutte = document.querySelectorAll('#check input[type="checkbox"]').length;
    var selezionati = document.querySelectorAll('#check input[type="checkbox"]:checked').length;

    document.getElementById('spuntati').innerText = selezionati;
    document.getElementById('non_spuntati').innerText = tutte - selezionati;
}

// Seleziona o azzera i primi N pop-it SOLO nella prima riga (riga 0)
function selezionaQuantita(quantita) {
  // Seleziona solo le checkbox della prima riga di dati (secondo <tr> della tabella)
  var checkboxesPrimaRiga = document.querySelectorAll('#check tr:nth-child(2) input[type="checkbox"]');

  // Verifica se le prime "quantita" bolle di questa riga sono già accese (e le restanti della riga spente)
  var giaSelezionati = Array.from(checkboxesPrimaRiga).every(function(cb, indice) {
    return indice < quantita ? cb.checked : !cb.checked;
  });

  // Se erano già selezionate le azzera; altrimenti seleziona le prime "quantita"
  checkboxesPrimaRiga.forEach(function(cb, indice) {
    cb.checked = giaSelezionati ? false : (indice < quantita);
  });

  contaSpunte();
}

// Spunta o deseleziona tutti i pop-it della singola riga cliccata
function attivaRiga(riga) {
    var checkboxesRiga = riga.querySelectorAll('input[type="checkbox"]');

    // Controlla se almeno una casella della riga non è ancora spuntata
    var ciSonoNonSpuntati = Array.from(checkboxesRiga).some(function (cb) {
        return !cb.checked;
    });

    // Se mancano delle spunte le attiva tutte; se erano già tutte piene le azzera
    checkboxesRiga.forEach(function (cb) {
        cb.checked = ciSonoNonSpuntati;
    });

    contaSpunte();
}

window.onload = function () {
    // 1. Gestione clic sulle colonne in alto (da 1 a 10)
    var intestazioniColonne = document.querySelectorAll('#check tr:first-child th:not(:first-child)');
    intestazioniColonne.forEach(function (th) {
        th.style.cursor = 'pointer';
        th.title = 'Clicca per selezionare ' + th.innerText + ' bolle';

        th.addEventListener('click', function () {
            var numero = parseInt(this.innerText, 10);
            selezionaQuantita(numero);
        });
    });

    // 2. Gestione clic sulle righe a sinistra (da 0 a 100)
    var intestazioniRighe = document.querySelectorAll('#check tr:not(:first-child) th:first-child');
    intestazioniRighe.forEach(function (th) {
        var valoreRiga = parseInt(th.innerText, 10);

        // Applica la funzione alle righe da 10 a 100 (escludendo lo 0 se preferisci)
        if (valoreRiga >= 10) {
            th.style.cursor = 'pointer';
            th.title = 'Clicca per spuntare tutta la riga del ' + valoreRiga;

            th.addEventListener('click', function () {
                // Risale all'elemento <tr> genitore della cella cliccata
                var rigaGenitore = this.parentElement;
                attivaRiga(rigaGenitore);
            });
        }
    });

    // Inizializza i contatori all'apertura della pagina
    contaSpunte();
};

