// Etiketten aus: ?ohne=1
if (location.search.indexOf('ohne=1') > -1) document.body.className = 'ohne-ideen'

// Vorschau: Links ohne Ziel (vor Livegang raus)
var texte = {
  impressum: 'Nur Vorschau: Hier käme das Impressum der Praxis.',
  datenschutz: 'Nur Vorschau: Hier käme die Datenschutzerklärung.',
  start: 'Nur Vorschau.'
}
var hinweis = document.getElementById('hinweis'), uhr
document.querySelectorAll('a[href="#"]').forEach(function (a) {
  a.onclick = function (e) {
    e.preventDefault()
    hinweis.textContent = texte[a.dataset.demo] || 'Nur Vorschau.'
    hinweis.className = 'da'
    clearTimeout(uhr)
    uhr = setTimeout(function () { hinweis.className = '' }, 4000)
  }
})

// Termin-Anfrage: nur Vorschau, es wird nichts gesendet
var form = document.getElementById('anfrage')
form.onsubmit = function (e) {
  e.preventDefault()
  var name = form.vorname.value.trim() || 'Anna', tel = form.telefon.value.trim() || 'Ihre Nummer'
  var zeit = form.zeit.value
  document.getElementById('d-name').textContent = name
  document.getElementById('d-zeit').textContent = zeit.indexOf('Vormittags') == 0 ? 'vormittags' : 'am Nachmittag'
  document.getElementById('k-grund').textContent = form.grund.value
  document.getElementById('k-zeit').textContent = zeit
  document.getElementById('k-kontakt').textContent = name + ', ' + tel
  document.getElementById('k-sprache').textContent = form.sprache.value
  var d = document.getElementById('danke')
  d.className = 'danke da'
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  d.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'nearest' })
}

// Bilder: kein Rechtsklick, kein Ziehen
document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('img, picture')) e.preventDefault() })
document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('img, picture')) e.preventDefault() })
