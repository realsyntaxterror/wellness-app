# RCA1-32 - Frontend oldalak felépítése és bővítése

## Változások

Az előző frontend-alapok továbbépültek: 
elkészült a nyilvános kezdőoldal, a bejelentkezési felület, 
a foglalási folyamat és több Admin/Szolgáltató/Ügyfél felület.
A navigáció a felhasználó szerepköréhez igazodik.

- A nyitóoldal a `/` útvonalon érhető el; a bejelentkezés a `/login` útvonalon történik.
- A fejléc navigációs menüje szerepkör szerint jelenít meg oldalakat és műveleteket.

## Mappastruktúra

A frontend komponensei a _frontend/src/app/components_ könyvtárban találhatók.

- _layout/navbar_: szerepkörfüggő navigáció és felhasználói menü.
- _pages/public-home_: nyilvános kezdőoldal.
- _pages/login/basic-login_: bejelentkezési űrlap.
- _pages/booking_: foglalási folyamat:
  - Szolgáltatás kiválasztása: `/booking/selectService`
  - Időpont kiválasztása: `/booking/select-session/:serviceId`
  - Ügyféladatok megadása: `/booking/client-data`
  - Foglalás összegzése: `/booking/finish`
- _pages/adminpage_: Admin és Szolgáltató felületek:
  - Dashboard: `/dashboard`
  - Szolgáltatások listája és módosítása: `/admin/services`
  - Szolgáltatás létrehozása: `/admin/services/create`
  - Felhasználók és regisztráció: `/admin/users`, `/admin/user-register`
  - Foglalások: `/admin/bookings`
  - Ünnepnapok: `/admin/holidays`
  - Profil: `/profile`
  - Saját foglalások: `/my-reservations`

Az útvonalakhoz jogosultság-ellenőrző guard-ok tartoznak; a foglalási oldalak nyilvánosan elérhetők.

## CSS formázás

A képernyők Bootstrap osztályokat, valamint komponensenkénti SCSS formázást használnak. A közös navigációs sáv és az oldalak reszponzív elrendezést kaptak.

## Használt service-ek és működés

A _services/user.service_ végzi a bejelentkezéshez, kijelentkezéshez és aktuális felhasználó lekéréséhez tartozó backend-hívásokat. A _services/service.service_ a szolgáltatások lekérdezését és létrehozását végzi; a backend szolgáltatásvégpontjai listázást, egyedi lekérést, létrehozást, módosítást és törlést is támogatnak.

A foglalási képernyőkön jelenleg demó szolgáltatások, időpontok és foglalási adatok szerepelnek. Az ügyféladatok megadása és az összegző képernyő közötti navigáció működik, de a foglalás mentése és az e-mail küldése még csak demó. Hasonlóképpen a dashboard riportjai, a felhasználólista, a foglaláslista, az ünnepnapok, a saját foglalások és a szolgáltatáslista demoadatokat használnak.

A szolgáltatás létrehozása a backendhez kapcsolódik. A regisztrációs űrlap ellenőrzi és összeállítja az adatokat, de a felhasználó létrehozásához és a szolgáltatói beállítások mentéséhez jelenleg nincs bekötött backend-végpont.

## Demóadatok (dummy adatok)

Az alábbi képernyők adatforrása jelenleg frontendben megadott mintaadat; a megtekintés, szűrés, rendezés vagy űrlapon végzett változtatás nem jelenti azt, hogy az adatok backendből jönnek vagy adatbázisba mentődnek.

- _pages/booking/select-service/select-service.component.ts_: a foglalható szolgáltatások neve, leírása és ára helyben van megadva.
- _pages/booking/select-session/select-session.component.ts_: a szolgáltatások, heti elérhetőségek, időpontok és kapacitások demóadatokból készülnek. A naptár felülete működik, de a kiválasztott időpont nem kerül backendbe.
- _pages/booking/finish/finish.component.ts_: az összegzés az előző képernyőről kapott navigációs adatokból jelenik meg; az e-mail küldése csak szimuláció, a foglalás nincs elmentve.
- _pages/adminpage/dashboard/dashboard.component.ts_: a riportvégpont nem érhető el. A komponensben vannak előkészített dummy riportlisták, de a képernyő jelenleg az elérhetetlenséget és az üres riporttáblát jelzi.
- _pages/adminpage/service-list/service-demo-data.ts_ és _service-list.component.ts_: a szolgáltatók és szolgáltatások listája mintaadat. A listázás, szerepkör szerinti szűrés és rendezés működik, de nem a backend adatait mutatja.
- _pages/adminpage/service-modify/service-modify.component.ts_: a módosító űrlap ugyanezekből a mintaadatokból töltődik; a mentés csak a böngésző aktuális memóriájában módosítja az adatot, backend mentés nincs.
- _pages/adminpage/booking-list/booking-list.component.ts_: a foglalások, ügyfelek és szolgáltatók listája kódban megadott demoadatokból áll.
- _pages/adminpage/user-list/user-list.component.ts_: a felhasználók listája mintaadat; a szűrés, rendezés és ügyfél letiltásának felületi állapota nem mentődik backendbe.
- _pages/adminpage/myreservations-list/myreservations-list.component.ts_: a saját foglalások listája helyben megadott demófoglalásokat jelenít meg.

Az ünnepnaplista (_pages/adminpage/holiday-list/holiday-list.component.ts_) nem backendből töltődik: a dátumokat a frontend számolja ki az év és az ünnepnap-szabályok alapján, tehát itt nem kézzel felvett foglalási demo rekordokról van szó.
