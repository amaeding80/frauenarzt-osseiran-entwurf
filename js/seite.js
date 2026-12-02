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

// Termin zum Ausprobieren, als Fenster, sendet nichts
var fenster = document.getElementById('termin-fenster')
var grund = '', zeitText = '', schritt = 1
var woche = document.getElementById('woche')
var titel = [
  'Schön, dass Sie da sind. Worum geht es?',
  'Wann passt es Ihnen am besten?',
  'Wie dürfen wir Sie ansprechen?',
  'Wenn Sie mögen: ein paar Angaben vorab',
  'Danke, wir haben Sie vorgemerkt'
]

function fensterOeffnen(f) {
  if (f.showModal) f.showModal()
  else f.setAttribute('open', '')
  document.documentElement.classList.add('t-offen')
}

function schrittZeigen(n) {
  schritt = n
  for (var i = 1; i <= 5; i++) document.getElementById('s' + i).hidden = (i !== n)
  document.getElementById('termin-titel').textContent = titel[n - 1]
  document.getElementById('t-schritt').textContent = 'Schritt ' + n + ' von 4'
  document.getElementById('t-schritt').hidden = (n === 5)
  document.getElementById('t-zurueck').hidden = (n === 1 || n === 5)
  document.getElementById('t-fehler').textContent = ''
  fenster.scrollTop = 0
  document.getElementById('termin-titel').focus()
}

function terminAuf() {
  grund = ''
  zeitText = ''
  fenster.querySelectorAll('input, textarea').forEach(function (x) { x.value = '' })
  schrittZeigen(1)
  fensterOeffnen(fenster)
}

if (fenster) {
  document.querySelectorAll('.termin-auf').forEach(function (b) { b.onclick = terminAuf })
  fenster.querySelectorAll('.t-zu').forEach(function (b) {
    b.onclick = function () { fenster.close() }
  })
  document.getElementById('t-ende').onclick = function () { fenster.close() }
  // Klick neben das Fenster schließt, Esc schließt von selbst
  fenster.onclick = function (e) { if (e.target === fenster) fenster.close() }
  fenster.onclose = function () { document.documentElement.classList.remove('t-offen') }
  document.getElementById('t-zurueck').onclick = function () { schrittZeigen(schritt - 1) }

  fenster.querySelectorAll('#s1 button').forEach(function (b) {
    b.onclick = function () {
      grund = b.getAttribute('data-grund')
      kalenderBauen()
      schrittZeigen(2)
    }
  })

  document.getElementById('weiter-3').onclick = function () {
    var name = document.getElementById('name').value.trim()
    var tel = document.getElementById('telefon').value.trim()
    if (!name || !tel) {
      document.getElementById('t-fehler').textContent = 'Wir brauchen nur Ihren Namen und eine Telefonnummer.'
      document.getElementById(name ? 'telefon' : 'name').focus()
      return
    }
    schrittZeigen(4)
  }

  document.getElementById('senden').onclick = function () { fertigMelden(true) }
  document.getElementById('ueberspringen').onclick = function () { fertigMelden(false) }
}

function fertigMelden(mitAngaben) {
  var name = document.getElementById('name').value.trim()
  var tel = document.getElementById('telefon').value.trim()
  var ausgefuellt = false
  fenster.querySelectorAll('#s4 input, #s4 textarea').forEach(function (x) {
    if (x.value.trim()) ausgefuellt = true
  })
  document.getElementById('ok-grund').textContent = grund
  document.getElementById('ok-zeit').textContent = zeitText
  document.getElementById('ok-wer').textContent = name + ', ' + tel
  document.getElementById('ok-angaben').textContent = (mitAngaben && ausgefuellt)
    ? 'Sind bei uns angekommen.'
    : 'Keine, das besprechen wir gern im Gespräch.'
  schrittZeigen(5)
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
        kopf: wt[wd] + ', ' + d.getDate() + '. ' + mon[d.getMonth()].slice(0, 3) + '.',
        zeiten: plan[wd]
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
      kn.onclick = function () {
        zeitText = t.kopf + ', ' + z + ' Uhr'
        schrittZeigen(3)
        document.getElementById('name').focus()
      }
      spalte.appendChild(kn)
    })
    woche.appendChild(spalte)
  })
}

// Demo zum Anschauen: läuft von selbst, mit Pause und Wiederholen
var demoFenster = document.getElementById('demo-fenster')
var aufgaben = [], pos = 0, laeuft = false, uhr2
var dStand = 1
var dZeilen = [
  '1. Die Patientin wählt ihr Anliegen.',
  '2. Sie wählt Tag und Uhrzeit.',
  '3. Sie trägt Name und Telefon ein.',
  '4. Neu: Sie füllt den Anamnesebogen online aus, in Ruhe und wenn sie möchte.',
  '5. Sie sieht die Bestätigung. In der Praxis liegt dann schon alles vor.'
]

function dFinden(wahl) { return demoFenster.querySelector(wahl) }

function dPanel(n) {
  dStand = n
  for (var i = 1; i <= 5; i++) dFinden('#dm' + i).hidden = (i !== n)
  document.getElementById('d-zeile').textContent = dZeilen[n - 1]
  document.getElementById('d-zaehler').textContent = 'Schritt ' + n + ' von 5'
}

// Zeiger zu einem Knopf oder Feld schieben
function dHin(wahl) {
  var ziel = dFinden(wahl)
  var buehne = document.getElementById('d-buehne').getBoundingClientRect()
  var r = ziel.getBoundingClientRect()
  var z = document.getElementById('d-zeiger')
  z.style.left = (r.left - buehne.left + Math.min(r.width * 0.6, 120) - 12) + 'px'
  z.style.top = (r.top - buehne.top + r.height * 0.5 - 12) + 'px'
}

function dDruecken(wahl) { dFinden(wahl).classList.add('gedrueckt') }

function dLeeren() {
  demoFenster.querySelectorAll('.d-text').forEach(function (t) { t.textContent = '' })
  demoFenster.querySelectorAll('.gedrueckt').forEach(function (t) { t.classList.remove('gedrueckt') })
  document.getElementById('d-zeiger').style.left = '-40px'
  document.getElementById('d-zeiger').style.top = '10px'
}

function ablaufBauen() {
  aufgaben = []
  function plus(warte, tat) { aufgaben.push({ warte: warte, tat: tat }) }
  function hin(wahl) { plus(1000, function () { dHin(wahl) }) }
  function druck(wahl) { plus(900, function () { dDruecken(wahl) }) }
  function tippen(wahl) {
    var text = dFinden(wahl + ' .d-text').getAttribute('data-text')
    hin(wahl)
    for (var i = 1; i <= text.length; i++) {
      (function (n) {
        plus(n === 1 ? 600 : 60, function () { dFinden(wahl + ' .d-text').textContent = text.slice(0, n) })
      })(i)
    }
  }
  plus(400, function () { dPanel(1) })
  hin('#dm1 .erste'); druck('#dm1 .erste')
  plus(1100, function () { dPanel(2) })
  hin('#dm2 .zweite'); druck('#dm2 .zweite')
  plus(1100, function () { dPanel(3) })
  tippen('#dm3 .f1'); tippen('#dm3 .f2')
  hin('#dm3 .d-weiter'); druck('#dm3 .d-weiter')
  plus(1100, function () { dPanel(4) })
  tippen('#dm4 .f1'); tippen('#dm4 .f2'); tippen('#dm4 .f3'); tippen('#dm4 .f4')
  hin('#dm4 .d-weiter'); druck('#dm4 .d-weiter')
  plus(1100, function () { dPanel(5) })
  plus(2500, function () {
    document.getElementById('d-zeile').textContent = 'Ende der Demo. Sie können sie noch einmal ansehen.'
    document.getElementById('d-pause').disabled = true
  })
}

function weiterSpielen() {
  if (!laeuft || pos >= aufgaben.length) return
  var a = aufgaben[pos]
  uhr2 = setTimeout(function () {
    a.tat()
    pos++
    weiterSpielen()
  }, a.warte)
}

function pauseSchalten() {
  var knopf = document.getElementById('d-pause')
  if (laeuft) {
    laeuft = false
    clearTimeout(uhr2)
    knopf.textContent = 'Weiter'
  } else {
    laeuft = true
    knopf.textContent = 'Pause'
    weiterSpielen()
  }
}

function nochmal() {
  clearTimeout(uhr2)
  dLeeren()
  document.getElementById('d-pause').disabled = false
  document.getElementById('d-pause').textContent = 'Pause'
  ablaufBauen()
  pos = 0
  laeuft = true
  weiterSpielen()
}

// Wer weniger Bewegung möchte, bekommt die Schritte ohne Ablauf zum Weiterklicken
function ohneBewegung() {
  var system = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return system || document.body.classList.contains('wenig-bewegung')
}

function dStatisch(n) {
  dPanel(n)
  document.getElementById('d-zurueck').hidden = (n === 1)
  document.getElementById('d-weiter').hidden = (n === 5)
  document.getElementById('d-zeile').textContent = n === 5 ? dZeilen[4] : dZeilen[n - 1]
}

function demoAuf() {
  clearTimeout(uhr2)
  laeuft = false
  dLeeren()
  var ruhig = ohneBewegung()
  demoFenster.className = ruhig ? 'ruhig' : ''
  document.getElementById('d-an').hidden = ruhig
  document.getElementById('d-ruhig').hidden = !ruhig
  document.getElementById('d-film').textContent = ruhig
    ? 'Das sind einzelne Schritte. Klicken Sie auf Weiter. Sie müssen nichts ausfüllen.'
    : 'Das ist ein kurzer Film. Sie müssen nichts tun. Schauen Sie einfach zu.'
  fensterOeffnen(demoFenster)
  document.getElementById('demo-titel').focus()
  if (ruhig) {
    // alles schon ausgefüllt, kein Zeiger
    demoFenster.querySelectorAll('.d-text').forEach(function (t) { t.textContent = t.getAttribute('data-text') })
    demoFenster.querySelectorAll('.erste, .zweite').forEach(function (k) { k.classList.add('gedrueckt') })
    dStatisch(1)
  } else {
    document.getElementById('d-pause').disabled = false
    document.getElementById('d-pause').textContent = 'Pause'
    ablaufBauen()
    pos = 0
    laeuft = true
    weiterSpielen()
  }
}

if (demoFenster) {
  document.querySelectorAll('.demo-auf').forEach(function (b) { b.onclick = demoAuf })
  demoFenster.querySelectorAll('.t-zu').forEach(function (b) {
    b.onclick = function () { demoFenster.close() }
  })
  demoFenster.onclick = function (e) { if (e.target === demoFenster) demoFenster.close() }
  demoFenster.onclose = function () {
    clearTimeout(uhr2)
    laeuft = false
    document.documentElement.classList.remove('t-offen')
  }
  document.getElementById('d-pause').onclick = pauseSchalten
  document.getElementById('d-nochmal').onclick = nochmal
  document.getElementById('d-zurueck').onclick = function () { dStatisch(dStand - 1) }
  document.getElementById('d-weiter').onclick = function () { dStatisch(dStand + 1) }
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


// Wischreihen auf dem Handy: Knopf blättert weiter, am Ende zurück zur ersten Karte
function wischEinrichten(knopf) {
  var reihe = document.getElementById(knopf.getAttribute('aria-controls'))
  if (!reihe) return
  function amEnde() {
    return reihe.scrollLeft + reihe.clientWidth >= reihe.scrollWidth - 10
  }
  function stand() {
    var ende = amEnde() && reihe.scrollLeft > 8
    knopf.textContent = ende ? 'Zurück' : 'Wischen'
    knopf.setAttribute('aria-label', ende ? 'Zurück zur ersten Karte' : 'Weiter zur nächsten Karte')
  }
  function gleiten(nach) {
    var ruhig = document.body.classList.contains('wenig-bewegung') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    reihe.scrollTo({ left: nach, behavior: ruhig ? 'auto' : 'smooth' })
  }
  knopf.onclick = function () {
    if (amEnde() && reihe.scrollLeft > 8) {
      gleiten(0)
      return
    }
    var karte = reihe.querySelector('.wisch-karte')
    var schritt = karte ? karte.offsetWidth + 12 : Math.max(120, reihe.clientWidth * 0.8)
    gleiten(reihe.scrollLeft + schritt)
  }
  reihe.addEventListener('scroll', stand)
  reihe.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    var karte = reihe.querySelector('.wisch-karte')
    var schritt = karte ? karte.offsetWidth + 12 : 160
    if (e.key === 'ArrowRight') gleiten(reihe.scrollLeft + schritt)
    else gleiten(Math.max(0, reihe.scrollLeft - schritt))
  })
  stand()
}
document.querySelectorAll('.wisch-knopf').forEach(wischEinrichten)
