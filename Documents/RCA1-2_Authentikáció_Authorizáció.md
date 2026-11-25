# RCA1-2: Authentikáció és Authorizáció

A wellness-alkalmazás a *feedback-app*-hoz hasonlóan HTTP Basic hitelesítést használ.

## Konfiguráció és Főbb Jellemzők

* **Biztonsági konfiguráció helye:** `backend/src/main/java/hu/syntaxterror/backend/common/config/SecurityConfig.java`
* **Védelmi szabályok:** Alapértelmezés szerint **minden kérés le van védve**, kivéve a bejelentkezéshez használt `GET /api/login` végpontot.
* **CSRF:** Ki van kapcsolva (hasonlóan a *feedback-app*-hoz).
* **CORS:** Be van kapcsolva; az engedélyezett címek az `application.yaml` fájlban találhatóak.
* **Munkamenet (Session):** Az alkalmazás session-alapú tárolást használ a bejelentkezett felhasználó azonosításához. 
A Session az adatbázisban tárolódik Spring JDBC Session segítségével. (spring_session, spring_session_attributes táblák)
* **Kijelentkezés:**
    * Végpont: `POST /api/logout`
    * Működés: Kitörli a `JSESSIONID` cookie-t, és lefuttatja a `customLogoutSuccessHandler`-t.
* **Felhasználó betöltése:** A `CustomUserDetailsService` email-cím alapján tölti be a felhasználót, majd a `user.getUserType()` alapján generálja a Spring-jogosultságokat.
* **Frontend session kezelés:** A böngésző kezeli automatikusan, viszont, hogy elküldje a cookie-t a kérésekkel a `withCredentials: true`-t kell tartalmaznia, 
hogy ne kelljen minden kéréshez oda írni egy interceptor lett létrehozva a `frontend/src/app/utils/interceptors` mappában.
* **Komponens levédés:** auth.guard-okkal van megoldva, ezek a `frontend/src/app/utils/guards` mappában találhatóak.
* **app.component:** Felhasználói betöltés illetve ha nincs bejelentkezés, a login oldalra navígálás, ehhez jobb esetben nem kell nyúlnod.
---

## Bejelentkezési folyamat

1. A kliens elküldi a hitelesítő adatokat HTTP Basic hitelesítéssel.
2. A Spring Security meghívja a `CustomUserDetailsService.loadUserByUsername(email)` metódust.
3. A szolgáltatás betölti a felhasználót az adatbázisból.
4. A felhasználó szerepköre Spring-jogosultságokká (`authorities`) alakul.
5. Létrejön egy `CustomUserDetails` objektum, amelyet a rendszer hitelesített alanyként (`principal`) használ.
6. A hitelesített felhasználó hozzáférhet a védett végpontokhoz.
7. A szerepkör-alapú hozzáférés érdekében a MethodSecurity korlátozhatja a metódusokat a `@Secured("ADMIN")` annotációval.

---

## Használat

### Backend
A Controller végpontokat a `@Secured("Role")` annotációval lehet levédeni.

* **Elérhető szerepkörök (Role-ok):**
    * `ADMIN`
    * `SERVICER`
    * `CLIENT`

  *(Fontos: a kis- és nagybetűk számítanak, a **nagybetűs** alak kötelező!)*

> **Megjegyzés:** Jelenleg egy felhasználóhoz egy szerepkör tartozhat, de a több szerepkörre történő módosítás a későbbiekben megvalósítható.

### Vendégfelhasználók: 
az `api/public/**` végpontok bejelentkezés nélkül is elérhetőek, ezekhek létrejön egy névtelen session/munkamenet 
amikhez attributumokat (spring_session_attributes tábla) lehet rendelni, ezek a munkamenet lejártakor törlődnek.

**Vendég és tényleges felhasználó megkülönböztetése:**
  ```
  if (principal == null) {
    return "guest";
  } else { 
    return "user";
  }
  ```
**session_attribute kezelés**
  ```
  session.setAttribute("key", data);
  session.getAttribute("key");
  ```

### Frontend
A route-okat az `app-routing.module.ts` fájlban a `canActivate: [Guard]` kulcsszóval lehet levédeni.

* **Elérhető Guard-ok:**
    * `roleGuard` ez kicsit másképp működik mint a többi: <br>```canActivate: [roleGuard], data: {roles: ['admin', 'servicer']}``` így az admin és a servicer is hozzáférhet.
    * `authGuard` <br> <br>

    Elavult Guardok
    * `adminAuthGuard`
    * `servicerAuthGuard`



## Teszt/demo kódok:

## Backend:
**TestController:** a getUserInfo() kivételével (bejelentkezéshez kell), az egész törölhető

## Frontend:
**adminpage:** ha nincs rá szükség, törölhető <br>
**guest-demo:** törölhető <br>
**home:** maga a komponens kell, a html és a metódusok törölhetőek <br>
**user.service:** a login/logout-on kívül minden törölhető (lásd jelölés) <br>



