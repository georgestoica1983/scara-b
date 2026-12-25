# Scara B

Joc de cărți pe ture, în limba română, în patru acte. Totul pleacă de la Scara B și tot acolo se întoarce: urci zece etaje cu liftul stricat, străbați cartierul până la capătul liniei tramvaiului 0, intri în Instituție, până la camera 13, apoi te întorci acasă cu Personalul de noapte. Personajele, textele și grafica sunt originale. Muzica e generată cu Google Gemini (Lyria).

Trei eroi: Radu, curierul (Nervi și cărți la rând), Tanti Veta, pensionara (Sacoșe și Bârfă) și Mirela, electriciana (Tensiune).

Dificultate: „La plimbare” pentru început și „Pe bune”, cu 10 trepte care se deschid pe rând, câte una la fiecare victorie.

Cursa zilei: în fiecare zi, un act cu aceeași hartă și aceeași regulă pentru toți. Se schimbă la miezul nopții, ora României. Link direct: https://blocul.vercel.app/#zi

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
