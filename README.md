# Scara B

Joc de cărți pe ture, în limba română, în două acte: urci zece etaje cu liftul stricat, apoi străbați cartierul până la capătul liniei tramvaiului 0. Personajele, textele și grafica sunt originale. Muzica e generată cu Google Gemini (Lyria).

Doi eroi: Radu, curierul (Nervi și cărți la rând) și Tanti Veta, pensionara (Sacoșe și Bârfă).

**Joacă:** https://blocul.vercel.app/

Rulează direct în browser, fără instalare: deschide `index.html`.

| Fișier | Ce conține |
|---|---|
| `date.js` | Cărți, obiecte, poțiuni, inamici, întâmplări. Aici se reglează echilibrul. |
| `joc.js` | Regulile, lupta, harta, salvarea |
| `arta.js`, `img/` | Imaginile și cum sunt folosite |
| `index.html`, `tema.css` | Ecranele și aspectul |
| `sunet/` | Muzica, generată cu Google Gemini (Lyria) și tăiată în bucle cu `atelier/bucle.py` |
| `fonturi/` | Fonturile Grenze și Alegreya Sans, cu licențele lor |
| `atelier/` | Sursele desenelor și programul care le pictează. Nu ajunge pe site. |

Orice modificare pe ramura `main` se publică automat pe site, după conectarea la Vercel.
