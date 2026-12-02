# RCA1-31 - Bootstrap alap konfigurációja

## Változások

Angularban, a "bootstrap" csomagon kívül fel lett telepítve a "bootstrap-icons" csomag is.

Az éppen aktuális verziók:

- "bootstrap": "5.3.8"
- "bootstrap-icons": "1.13.2"

angular.json-ban bekonfigurálva a .css és a .js:

"styles": [
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
  "src/styles.scss"
],
...  
"scripts": [
  "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"
],
...

## Mappastruktúra

A _frontend/src/app/components_ könyvtár alatt találhatók a komponensek.

Ez alatt pedig

- Oldalak: _/pages_
  - Login oldal: _/login/basic-login_
    - Dashboard - nem igazi, dummy!! 
    - Szolgáltatás létrehozás - nem igazi: _/service-create_
    - Szolgáltatás lista - nem igazi!: _/services_
    - Felhasználó regisztráció: _/user_register_
  - Belső admin oldal: _/adminpage/_

- Oldalakhoz fejléc: _shared-components/header_

## CSS formázás

A component-ek használják a Bootstrap saját CSS class-ait.

## Használt service-k

Jelenleg csak a _services/user.service_ van használva. Működik a ki-be jelentkezés és a Service létrheozás.
A többi képernyő csak Dummy adatokkal van feltöltve.