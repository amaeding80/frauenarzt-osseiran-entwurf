// Hinweise aus: ?ohne=1
if (location.search.indexOf('ohne=1') > -1) document.body.classList.add('ohne-hinweis')

// Darstellung merkt der Browser
var feld = document.getElementById('darstellung-feld')
var aufKnoepfe = document.querySelectorAll('.darstellung-auf')
function darstellungSchalten() {
  var zu = !feld.hidden
  feld.hidden = zu
  for (var i = 0; i < aufKnoepfe.length; i++) {
    aufKnoepfe[i].setAttribute('aria-expanded', zu ? 'false' : 'true')
  }
  if (!zu) feld.scrollIntoView({ block: 'nearest' })
}
for (var i = 0; i < aufKnoepfe.length; i++) {
  aufKnoepfe[i].onclick = darstellungSchalten
}
function merken() {
  localStorage.setItem('darstellung', JSON.stringify({
    schrift: document.body.classList.contains('schrift-sehr') ? 2 : document.body.classList.contains('schrift-gross') ? 1 : 0,
    kontrast: document.body.classList.contains('kontrast'),
    bewegung: document.body.classList.contains('wenig-bewegung')
  }))
  knoepfeStand()
}
function knoepfeStand() {
  var k = document.getElementById('kontrast')
  var b = document.getElementById('bewegung')
  if (k) k.className = document.body.classList.contains('kontrast') ? 'an' : ''
  if (b) b.className = document.body.classList.contains('wenig-bewegung') ? 'an' : ''
}
function schriftSetzen(n) {
  document.body.classList.remove('schrift-gross', 'schrift-sehr')
  if (n >= 2) document.body.classList.add('schrift-sehr')
  else if (n === 1) document.body.classList.add('schrift-gross')
  merken()
}
function schriftStand() {
  if (document.body.classList.contains('schrift-sehr')) return 2
  if (document.body.classList.contains('schrift-gross')) return 1
  return 0
}
try {
  var gespeichert = JSON.parse(localStorage.getItem('darstellung') || 'null')
  if (gespeichert) {
    schriftSetzen(gespeichert.schrift || 0)
    document.body.classList.toggle('kontrast', !!gespeichert.kontrast)
    document.body.classList.toggle('wenig-bewegung', !!gespeichert.bewegung)
    knoepfeStand()
  }
} catch (e) {}
var plus = document.getElementById('schrift-plus')
var minus = document.getElementById('schrift-minus')
if (plus) plus.onclick = function () { schriftSetzen(Math.min(2, schriftStand() + 1)) }
if (minus) minus.onclick = function () { schriftSetzen(Math.max(0, schriftStand() - 1)) }
var kontrast = document.getElementById('kontrast')
if (kontrast) kontrast.onclick = function () { document.body.classList.toggle('kontrast'); merken() }
var bewegung = document.getElementById('bewegung')
if (bewegung) bewegung.onclick = function () { document.body.classList.toggle('wenig-bewegung'); merken() }

// Links ohne Ziel, nur Vorschau
var texte = {
  impressum: 'Nur Vorschau: Hier käme das Impressum der Praxis.',
  datenschutz: 'Nur Vorschau: Hier käme die Datenschutzerklärung.'
}
var hinweis = document.getElementById('hinweis'), uhr
document.querySelectorAll('a[href="#"]').forEach(function (a) {
  a.onclick = function (e) {
    e.preventDefault()
    if (hinweis) {
      hinweis.textContent = texte[a.getAttribute('data-demo')] || 'Nur Vorschau.'
      hinweis.className = 'da'
      clearTimeout(uhr)
      uhr = setTimeout(function () { hinweis.className = '' }, 4000)
    }
  }
})

// Termin-Demo, sendet nichts
var grund = '', zeitText = ''
var anliegen = document.getElementById('anliegen')
var kalender = document.getElementById('kalender')
var woche = document.getElementById('woche')
var angaben = document.getElementById('angaben')
var ok = document.getElementById('ok')
if (anliegen) {
  anliegen.querySelectorAll('button').forEach(function (b) {
    b.onclick = function () {
      anliegen.querySelectorAll('button').forEach(function (x) { x.className = '' })
      b.className = 'aktiv'
      grund = b.getAttribute('data-grund')
      kalenderBauen()
      kalender.hidden = false
      angaben.hidden = true
      if (ok) ok.hidden = true
      kalender.scrollIntoView({ block: 'start' })
    }
  })
}

function kalenderBauen() {
  var tage = [], d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + 1)
  var wt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
  var mon = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
  // Zeiten nach den Google-Sprechzeiten, nur als Beispiel
  var plan = { 1: ['9:00', '10:30', '11:15', '15:00', '16:30'], 2: ['9:00', '10:30', '11:15', '15:00', '16:30'], 3: ['9:00', '10:00', '11:15'], 4: ['9:00', '10:30', '11:15', '15:00', '16:30'], 5: ['9:00', '10:00', '11:15'] }
  var schutz = 0
  while (tage.length < 4 && schutz < 21) {
    var wd = d.getDay()
    if (plan[wd]) {
      tage.push({
        kopf: wt[wd] + ', ' + d.getDate() + '. ' + mon[d.getMonth()].slice(0,3) + '.',
        zeiten: plan[wd],
        wert: wt[wd] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.'
      })
    }
    d.setDate(d.getDate() + 1)
    schutz++
  }
  woche.innerHTML = ''
  tage.forEach(function (t) {
    var spalte = document.createElement('div')
    spalte.className = 'tagspalte'
    var k = document.createElement('strong')
    k.textContent = t.kopf
    spalte.appendChild(k)
    t.zeiten.forEach(function (z) {
      var kn = document.createElement('button')
      kn.type = 'button'
      kn.className = 'stunde'
      kn.textContent = z + ' Uhr'
      kn.setAttribute('data-zeit', t.kopf + ', ' + z + ' Uhr')
      kn.onclick = function () {
        woche.querySelectorAll('.stunde').forEach(function (x) { x.className = 'stunde' })
        kn.className = 'stunde aktiv'
        zeitText = kn.getAttribute('data-zeit')
        angaben.hidden = false
        if (ok) ok.hidden = true
        document.getElementById('name').focus()
      }
      spalte.appendChild(kn)
    })
    woche.appendChild(spalte)
  })
}

var senden = document.getElementById('senden')
if (senden) {
  senden.onclick = function () {
    var name = document.getElementById('name').value.trim()
    var tel = document.getElementById('telefon').value.trim()
    if (!name) { document.getElementById('name').focus(); return }
    if (!tel) { document.getElementById('telefon').focus(); return }
    document.getElementById('ok-grund').textContent = grund
    document.getElementById('ok-zeit').textContent = zeitText
    document.getElementById('ok-wer').textContent = name + ', ' + tel
    ok.hidden = false
      ok.scrollIntoView({ block: 'start' })
    ok.focus()
  }
}


// Menü auf dem Handy
var menuAuf = document.querySelector('.menu-auf')
var menu = document.getElementById('menu')
if (menuAuf && menu) {
  menuAuf.onclick = function () {
    var offen = menu.className.indexOf('offen') > -1
    menu.className = offen ? 'menu' : 'menu offen'
    menuAuf.setAttribute('aria-expanded', offen ? 'false' : 'true')
  }
  menu.querySelectorAll('a').forEach(function (a) {
    a.onclick = function () {
      menu.className = 'menu'
      menuAuf.setAttribute('aria-expanded', 'false')
    }
  })
}
