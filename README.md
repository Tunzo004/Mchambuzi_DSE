# Mchambuzi wa Hisa

Tovuti tuli ya Kiswahili ya kusaidia wawekezaji wapya kuelewa uwiano wa kifedha wa kampuni za DSE. Imetengenezwa kwa HTML5, CSS3 na JavaScript ya kawaida; haina npm, mfumo wa build wala msimbo wa seva. Supabase hutolewa kupitia supabase-js v2 CDN kwa akaunti na hifadhi salama ya uchambuzi.

## Kuunganisha Supabase

1. Tengeneza mradi wa Supabase na uruhusu email/password kwenye sehemu ya **Authentication → Providers**.
2. Weka Project URL na anon key ya mradi wako kwenye `SUPABASE_URL` na `SUPABASE_ANON_KEY` ndani ya `js/supabase-client.js`.
3. Endesha SQL yote iliyo kwenye `supabase/schema.sql` kupitia **SQL Editor** ya Supabase. Itatengeneza `profiles`, `analyses`, sera za Row Level Security na trigger ya kuunda wasifu baada ya usajili.
4. Kwenye **Authentication → URL Configuration**, weka URL ya tovuti yako na URL za majaribio/preview kwenye orodha ya URL zinazoruhusiwa.

Usanidi wa tovuti hutumia anon key pekee. Sera za RLS kwenye SQL ndizo zinazozuia watumiaji kusoma au kubadilisha rekodi za akaunti nyingine.

## Kuendesha na kuchapisha

Fungua `index.html` kwa kutazama kurasa. Ili kujaribu maombi ya Supabase kwenye kompyuta, tumia local web server (kwa mfano `python3 -m http.server 8000`) kisha tembelea `http://localhost:8000`; ruhusu URL hiyo kwenye Supabase Auth.

Kwa Netlify, unganisha repository na weka publish directory kuwa `/` (repository root); build command haihitajiki. Unaweza pia kupakia folda ya tovuti moja kwa moja.

## Data na faragha

Uchambuzi huhifadhiwa Supabase chini ya akaunti iliyoingia, ulinzi wake ukitegemea sera za RLS kwenye `supabase/schema.sql`. Mipangilio ya giza pekee ndiyo inayohifadhiwa na tovuti kwenye `localStorage`; Supabase Auth hutumia `sessionStorage` kwa hali ya kuingia kwenye kichupo. Fomu ya mawasiliano inathibitisha pembejeo pekee na haitumi ujumbe. Matokeo ya uwekezaji ni ya elimu, si ushauri wa kifedha.
