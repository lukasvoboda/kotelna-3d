// Data a kresba mapy kotelny. Používá je index.html i tisková verze.
// Prvek: id, sektor, x, y (v mapě), lever = směr páčky ve stupních (0 vpravo, 90 dolů, 270 nahoru), b = posun štítku,
// nazev, vidim = co je na fotce, napis = co je na místě napsané, odhad = domněnka k potvrzení, foto = číslo snímku
const SEKTORY = {
  A: { n: 'Levá stěna a vodní filtr', p: '-75,205 258,205 258,690 -75,690' },
  B: { n: 'Bojler', p: '264,75 690,75 690,488 264,488' },
  C: { n: 'Levý roh', p: '264,494 690,494 690,1165 264,1165' },
  D: { n: 'Střed: větve a filtr', p: '696,20 1108,20 1108,290 1400,290 1400,680 1185,680 1185,950 696,950' },
  E: { n: 'Rozdělení do pater', p: '1406,530 1752,530 1752,1245 1506,1245 1506,680 1406,680' },
  F: { n: 'Elektrické ovládání', p: '1191,686 1500,686 1500,950 1191,950', p2: '1406,340 1790,340 1790,524 1406,524' },
  G: { n: 'Pravý roh', p: '1758,530 1796,530 1796,20 2090,20 2090,1255 1758,1255' },
  H: { n: 'Kotel a prostor vlevo od něj', p: '696,956 1500,956 1500,1165 1210,1165 1210,1510 264,1510 264,1171 696,1171' },
  I: { n: 'Plynový kotel ve skříňce', p: '1116,6 1788,6 1788,286 1116,286' },
  J: { n: 'Darling, voda ze studny (vedlejší místnost)', p: '1226,1272 2090,1272 2090,1510 1226,1510' }
};
const PRVKY = [
  { id: 'A1', x: 95, y: 470, lever: 270, b: [-34, 32], nazev: 'Páčka před filtrem', vidim: 'Červená páčka míří nahoru, napříč trubkou.', odhad: 'Na fotce stojí napříč, tedy zavřená. Otevřená je nejspíš vodorovně, podél trubky.', deda: 'Napojuje se na ni voda z Darlingu od páčky J6. Otevírá se jen v nouzi, když neteče obecní voda, spolu s A2 a A3.', foto: 1101 },
  { id: 'A2', x: 165, y: 470, sym: 'filtr', b: [0, 150], nazev: 'Filtr se zelenou nádobou', vidim: 'Oranžová hlava, zelená nádoba, vlevo černý šroub s kolečkem.', odhad: 'Filtr vody ze studny. Otevírá se asi černým šroubem vlevo.', deda: 'Otevírá se v nouzi spolu s A1 a A3, když neteče obecní voda.', foto: 1101 },
  { id: 'A3', x: 225, y: 470, sym: 'disk', b: [0, -48], nazev: 'Měděné víko za filtrem', vidim: 'Kulaté měděné víko, otvorem uprostřed prosvítá nějaká páčka nebo klíč.', odhad: 'Pod víkem je asi třetí uzávěr.', deda: 'Otevírá se v nouzi spolu s A1 a A2, když neteče obecní voda.', foto: 1101 },
  { id: 'A4', x: -45, y: 312, sym: 'konec', b: [0, 48], nazev: 'Dva zaslepené konce trubek', vidim: 'Dvě izolované trubky, které nad dveřmi končí zátkou.', odhad: 'Příprava nebo zrušená větev.', foto: 1101 },
  { id: 'A5', x: 215, y: 657, sym: 'kabel', b: [-46, 0], nazev: 'Kabel ze soláru', vidim: 'Pod filtrem je tmavá krabice ve zdi, ze které vychází bílý kabel směrem k bojleru.', deda: 'Pod filtrem A2 vede kabel, kterým přichází elektřina ze soláru a napájí bojler. Řídí se to elektronicky.', odhad: 'Podle fotky je to bílý kabel z téhle krabice. Kudy přesně vede k bojleru, vidět není.', foto: 1100 },
  { id: 'B1', x: 540, y: 270, sym: 'knob', b: [48, 0], nazev: 'Otočný knoflík bojleru', vidim: 'Bílý knoflík, červenou fixou jsou na něm i pod ním dokreslené šipky. Vedle je malá kontrolka.', napis: 'HČ Miroterm, objem ohřívače 80/120/160/180/200 l', odhad: 'Nastavení teploty. Šipky ukazují obvyklou polohu.', deda: 'Kontrolka vedle knoflíku svítí zeleně, když bojler ohřívá elektřina ze soláru.', foto: 1102 },
  { id: 'B2', x: 300, y: 385, lever: 90, dbl: 1, b: [-22, 42], nazev: 'Červený ventil pod bojlerem', vidim: 'Červený motýlek podél trubky, u vývodu s červeným kroužkem.', odhad: 'Výstup teplé vody z bojleru.', foto: 1103 },
  { id: 'B3', x: 350, y: 475, sym: 'maly', b: [44, 8], nazev: 'Malý ventil na modrém vývodu', vidim: 'Poniklovaná armatura s malým bočním vývodem, nad ní odbočka doprava.', odhad: 'Přívod studené vody do bojleru, případně vypouštění.', foto: 1103 },
  { id: 'B4', x: 412, y: 385, sym: 'pojistny', b: [42, 0], nazev: 'Přetlakový ventil bojleru', vidim: 'Mosazný ventil s červenou hlavicí na druhém modrém vývodu.', odhad: 'Neměl by se zavírat ani zaslepovat.', deda: 'Jeden ze tří přetlakových ventilů. Chrání při přehřátí kotlů.', foto: 1103 },
  { id: 'B5', x: 340, y: 130, sym: 'vstup', b: [44, 0], nazev: 'Vývody topení na boku bojleru', vidim: 'Nahoře červený kroužek, dole modrý. V obou je vidět šroub nebo zátka.', napis: 'vstup topení (červený), výstup topení (modrý)', odhad: 'Připojení topení k bojleru, na tomhle boku zřejmě zaslepené. Kudy ho ohřívají kotle, ukáže děda.', deda: 'Vodu ohřívá plynový kotel, kotel na pevná paliva i solár. Když ji v létě ohřívá solár, ohřev z plynového kotle se vypne vypínači I4 a I5.', foto: 1097 },
  { id: 'B6', x: 540, y: 170, sym: 'teplomer', b: [48, 0], nazev: 'Teploměr bojleru', vidim: 'Ručičkový ukazatel na boku bojleru.', odhad: 'Teplota vody v bojleru.', deda: 'Podle tohohle teploměru se pozná, jestli je potřeba zase zapnout ohřev vody plynem.', foto: 1103 },
  { id: 'C1', x: 405, y: 590, lever: 0, b: [-44, -2], mos: 1, nazev: 'Ventil s cedulkou o státní vodě', vidim: 'Mosazná páčka podél trubky, visí na ní cedulka a něco s červenou rukojetí.', napis: 'Otevřít / Při otevření státní vody (cedulku zčásti zakrývá kabel)', odhad: 'Uzávěr na přívodu do domu. K čemu přesně se používá, z odpovědí nevyplývá.', deda: 'Běžně se bere obecní voda. Přichází přes vodoměr v garáži nad traktorem. Studna je jen na zalévání.', foto: 1104 },
  { id: 'C2', x: 621, y: 615, lever: 0, b: [-36, -26], nazev: 'Velká páčka vlevo', vidim: 'Červená páčka vodorovně, tedy napříč svislou trubkou.', odhad: 'Cesta z kotle na pevná paliva do bojleru, jedna ze dvou trubek.', deda: 'Když topí plyn, je vodorovně, tedy zavřená. Při topení pevnými palivy se otevírá do svislé polohy jen tehdy, když má kotel ohřívat i vodu na sprchování.', foto: 1104 },
  { id: 'C3', x: 665, y: 655, lever: 0, b: [-2, 40], nazev: 'Velká páčka vpravo', vidim: 'Červená páčka vodorovně, tedy napříč svislou trubkou.', odhad: 'Cesta z kotle na pevná paliva do bojleru, druhá trubka.', deda: 'Když topí plyn, je vodorovně, tedy zavřená. Při topení pevnými palivy se otevírá do svislé polohy jen tehdy, když má kotel ohřívat i vodu na sprchování.', foto: 1104 },
  { id: 'C4', x: 665, y: 545, sym: 'pahyl', b: [-36, 0], nazev: 'Krátký vývod s černým kolečkem', vidim: 'Odbočka, která po pár centimetrech končí ventilkem.', odhad: 'Vypouštění nebo odvzdušnění.', foto: 1104 },
  { id: 'C5', x: 578, y: 855, sym: 'mano', b: [0, -46], nazev: 'Tlakoměr', vidim: 'Stupnice 0 až 160 kPa, na fotce ukazuje zhruba 110 kPa.', odhad: 'Jestli je 150 na stupnici v kPa, vychází to na 1,5 baru.', deda: 'Tlak může být do 150. Při topení ho sledujte tady a na H11.', foto: 1104 },
  { id: 'C6', x: 590, y: 1050, sym: 'hadice', b: [-42, -14], nazev: 'Kohout s oranžovou hadicovou spojkou', vidim: 'Červený kohout, pod ním oranžová spojka na zahradní hadici.', odhad: 'Otevírá se červeným kohoutem.', deda: 'Tudy se dopouští voda do topení. Připojí se k tomu externí hadice.', foto: 1104 },
  { id: 'C7', x: 665, y: 930, lever: 90, dbl: 1, b: [-36, -14], nazev: 'Mosazný kohout s červeným motýlkem', vidim: 'Červený motýlek podél svislé trubky.', odhad: 'Uzávěr zpátečky do kotle. Trubka pod ním pokračuje jako H6 až ke spodku kotle.', foto: 1100 },
  { id: 'C8', x: 665, y: 1100, sym: 'sitko', b: [-40, 24], nazev: 'Šikmá armatura pod kohoutem', vidim: 'Šikmé hrdlo s víčkem, pod ním další díl, k němuž vede kabel.', odhad: 'Sítko na nečistoty, pod ním možná čerpadlo kotle.', foto: 1100 },
  { id: 'D1', x: 1080, y: 350, lever: 0, b: [-44, 2], nazev: 'Horní páčka', vidim: 'Červená páčka podél vodorovné trubky.', napis: 'Na páčce je písmeno, snad K', odhad: 'Trubka vede od bojleru do zdi k plynovému kotli. Může to být jedna ze dvou trubek na ohřev vody.', foto: 1098 },
  { id: 'D2', x: 1000, y: 455, lever: 0, dbl: 1, b: [-46, 0], nazev: 'Zpáteční ventil plynového kotle, levý', vidim: 'Červený motýlek podél trubky.', odhad: 'Trubka za ním jde nejspíš do zdi za D4.', deda: 'Zpáteční ventil do plynového kotle. Je otevřený a zavírá se jen při výměně kotle.', foto: 1098 },
  { id: 'D3', x: 1090, y: 455, lever: 0, dbl: 1, b: [52, 0], nazev: 'Zpáteční ventil plynového kotle, pravý', vidim: 'Červený motýlek podél trubky. Mezi oběma je mosazný díl.', odhad: 'Mezi oběma ventily může být sítko nebo zpětná klapka.', deda: 'Zpáteční ventil do plynového kotle. Je otevřený a zavírá se jen při výměně kotle.', foto: 1098 },
  { id: 'D4', x: 1144, y: 580, sym: 'vypust', b: [38, 0], nazev: 'Výpusť vedle filtru', vidim: 'Trubka shora končí malým kohoutkem s nátrubkem.', odhad: 'Vypouštění nebo dopouštění. Za ním jde do zdi další trubka, nejspíš zpátečka od D2 a D3.', foto: 1098 },
  { id: 'D5', x: 1070, y: 610, sym: 'fernox', b: [-50, 0], nazev: 'Černý filtr Fernox TF1', vidim: 'Černá nádoba, za ní nahoře a dole černá kolečka ventilů, vespod výpusť.', napis: 'Fernox TF1', odhad: 'Filtr nečistot v topné vodě. Trubka nad ním mizí ve zdi k plynovému kotli. Při čištění se zavírají oba černé ventily.', foto: 1097 },
  { id: 'D6', x: 896, y: 738, lever: 90, b: [-34, -28], nazev: 'Páčka na první větvi', vidim: 'Červená páčka visí dolů, napříč vodorovnou trubkou. Kolem je zelená páska.', odhad: 'Otevřená poloha je nejspíš vodorovně, podél trubky.', deda: 'Když topí plyn, je svisle, tedy zavřená. Při topení pevnými palivy se otevírá, a to až po zavření D9.', foto: 1098 },
  { id: 'D7', x: 905, y: 833, lever: 65, b: [-38, -6], nazev: 'Páčka na druhé větvi', vidim: 'Červená páčka míří šikmo dolů doprava.', odhad: 'Šikmá poloha na fotce je tedy ta správná pro plyn.', deda: 'Nikdy se úplně nezavírá, vyrovnává se jím tlak v kotlích. Při topení pevnými palivy je vodorovně, při plynu je zavřená jen částečně.', foto: 1098 },
  { id: 'D8', x: 1000, y: 894, sym: 'bez', b: [0, 38], nazev: 'Mosazný ventil bez páčky', vidim: 'Mosazné tělo s čepem, páčka na něm chybí. Vede k němu levá černá trubka.', odhad: 'Uzávěr, ze kterého někdo páčku sundal.', foto: 1098 },
  { id: 'D9', x: 1328, y: 560, lever: 270, b: [-40, -10], nazev: 'Přívod z plynového kotle', vidim: 'Červená páčka nahoru, podél trubky. Trubka nahoře mizí ve zdi.', odhad: 'Na fotce je svisle, tedy otevřená.', deda: 'Přívod teplé vody z plynového kotle. Při přechodu na pevná paliva se zavírá jako první, do vodorovné polohy.', foto: 1098 },
  { id: 'D10', x: 1008, y: 130, sym: 'expanzka', b: [0, 0], nazev: 'Tlaková nádoba s membránou', vidim: 'Velká červená nádoba, dolů z ní vede měděná trubka na první větev.', napis: 'Flexcon Top', odhad: 'Odborně expanzní nádoba. Návod výrobce Flamco k řadě Flexcon Top to má obráceně: o 0,2 baru vyšší má být tlak vody v topení než tlak v nádobě. Tlak v nádobě se nastavuje, když na straně vody žádný tlak není. Nastavení nechte na topenáři.', deda: 'Vyrovnává tlak, když se voda ohřívá: voda jde do nádoby a membrána se v ní prohne. Jednou za rok se kontroluje, že je v ní tlak o 0,2 atmosféry vyšší než v systému. Děda to tak dělá.', foto: 1097 },
  { id: 'E1', x: 1650, y: 565, lever: 90, b: [-34, -22], nazev: 'Páčka 2. NP', vidim: 'Červená páčka visí dolů, napříč vodorovnou trubkou.', napis: 'Nápis fixou, II NP', odhad: 'Na fotce je napříč, tedy zavřená.', deda: '2. NP není trvale obydlené, topí se tam jen občas. Páčka se pak dá do vodorovné polohy.', foto: 1099 },
  { id: 'E2', x: 1545, y: 565, sym: 'termo', b: [0, -40], nazev: 'Ventil s odšroubovanou hlavicí', vidim: 'Bílý kroužek s odkrytým čepem. Vlevo u něj visí bílá hlavice na kabelu.', odhad: 'Hlavice na něm není nasazená, takže patro se pouští ručně páčkou E1.', deda: 'Elektroventil pro 2. NP, ale nepoužívá se.', foto: 1099 },
  { id: 'E3', x: 1560, y: 745, lever: 270, b: [-34, 14], nazev: 'Páčka koupelen', vidim: 'Páčka nahoru, podél trubky, je na ní zelená páska.', napis: '…LNY na trubce, KOU červeně níž', odhad: 'Uzávěr větve do koupelen. Páčka je podél trubky, tedy otevřená.', deda: 'Když topí některý z okruhů 1 až 3, zapnou se automaticky i koupelny, pokud je někdo ručně nevypne. Je v nich podlahové topení a teplý žebřík. Páčka je schválně připnutá plastovou zábranou.', foto: 1099 },
  { id: 'E4', x: 1640, y: 745, lever: 270, b: [-34, 14], nazev: 'Páčka 1. NP', vidim: 'Páčka nahoru, podél trubky.', napis: '1 NP', odhad: 'Uzávěr větve do 1. NP, nejspíš otevřený.', deda: 'Každý ze tří okruhů jde zavřít i ručně.', foto: 1099 },
  { id: 'E5', x: 1720, y: 745, lever: 270, b: [-34, 14], nazev: 'Páčka přízemí', vidim: 'Páčka nahoru, podél trubky.', napis: 'PŘ… na páčce i na trubce', odhad: 'Uzávěr větve do přízemí, nejspíš otevřený.', deda: 'Každý ze tří okruhů jde zavřít i ručně.', foto: 1099 },
  { id: 'E6', x: 1640, y: 880, sym: 'hlava', b: [0, 42], nazev: 'Bílá hlavice 1. NP', vidim: 'Bílá hlavice s kabelem.', napis: '1.NP', odhad: 'Elektrická hlavice, kterou otevírá regulátor F1.', deda: 'Přízemí, 1. a 2. poschodí mají samostatnou automatickou regulaci elektroventily.', foto: 1099 },
  { id: 'E7', x: 1720, y: 880, sym: 'hlava', b: [0, 42], nazev: 'Bílá hlavice přízemí', vidim: 'Bílá hlavice s kabelem.', napis: 'PŘ', odhad: 'Elektrická hlavice, kterou otevírá regulátor F1.', deda: 'Přízemí, 1. a 2. poschodí mají samostatnou automatickou regulaci elektroventily.', foto: 1099 },
  { id: 'E8', x: 1590, y: 1205, sym: 'vypust', b: [40, 0], nazev: 'Kohoutek pod soklem', vidim: 'Malý vývod ve spodní zdi, vedle něj další tři zašlé armatury.', odhad: 'Vypouštění větví do pater.', foto: 1099 },
  { id: 'F1', x: 1665, y: 432, sym: 'regulator', b: [-140, 0], nazev: 'Regulátor pater Auraton 4D Pro', vidim: 'Pod krytem svítí červená kontrolka 230V, zelená KOTEL a zelená u okruhu 2. Okruhy 1, 3 a 4 nesvítí. Vpravo je vypínač.', napis: '230V, KOTEL. 1 přízemí, 2 1.NP, 3 2.NP, 4 koupelny', odhad: 'Při focení si teplo říkalo jen 1. NP a regulátor proto dával pokyn kotli.', deda: 'Přízemí, 1. a 2. poschodí mají samostatnou automatickou regulaci elektroventily. Koupelny se zapínají samy, když topí některé patro. Termostaty jsou v jednotlivých patrech, ne v téhle krabici.', foto: 1099 },
  { id: 'F2', x: 1255, y: 815, sym: 'prepinac', b: [0, 40], nazev: 'Přepínač Kotel tuhé', vidim: 'Zelený přepínač s polohami 0 a 1, na fotce zřejmě na 0.', napis: 'Ovládání čerpadla, KOTEL TUHÉ', odhad: 'Zapíná čerpadlo kotle na pevná paliva.', deda: 'Zapíná se, když se topí pevnými palivy: otočí se trochu doprava. Po zapnutí se červeně rozsvítí F4.', foto: 1099 },
  { id: 'F3', x: 1255, y: 905, sym: 'prepinac', b: [40, 0], nazev: 'Přepínač Termostat podkroví', vidim: 'Přepínač s polohami 0 a 1, na fotce zřejmě na 0.', napis: 'TERMOSTAT PODKROVÍ', deda: 'Termostat podkroví. Aby se ve 2. NP topilo, otočí se asi o 30 stupňů doprava. Když se nezapne, topí se tam jen koupelna. Dá se zapnout i při přehřátí kotle.', foto: 1099 },
  { id: 'F4', x: 1345, y: 815, sym: 'kontrolka', b: [0, 40], nazev: 'Kontrolka Provoz čerpadla', vidim: 'Kulatá kontrolka přelepená černou páskou.', napis: 'Provoz čerpadla', deda: 'Rozsvítí se červeně, když se zapne přepínač F2.', foto: 1099 },
  { id: 'F5', x: 1435, y: 815, sym: 'kontrolka', b: [0, 40], nazev: 'Alarm přetopení', vidim: 'Kulatý černý bzučák.', napis: 'ALARM přetopení', odhad: 'Podle nápisu měl hlásit přetopení. Jestli je odpojený, nebo jen nehouká, zatím nevíme.', deda: 'Žádný zvukový alarm není. Při přehřátí fungují tři přetlakové ventily: v plynovém kotli, pod bojlerem (B4) a za kotlem na pevná paliva (H7).', foto: 1099 },
  { id: 'F6', x: 1255, y: 730, sym: 'hodiny', b: [52, -8], nazev: 'Spínací hodiny', vidim: 'Zásuvkové hodiny s otočným kolečkem, leží na krabici.', odhad: 'Spínají nějaké čerpadlo podle času, jestli se vůbec používají.', foto: 1105 },
  { id: 'G1', x: 1880, y: 985, lever: 90, dbl: 1, b: [-44, -28], nazev: 'Ventil přívodu vody do prádelny', vidim: 'Bílý motýlek svisle, tedy napříč vodorovnou trubkou.', odhad: 'U téhle páčky tedy neplatí, že napříč znamená zavřeno.', deda: 'Horní ze tří trubek vpravo dole. Je to přívod vody do prádelny. Ventil je otevřený, páčka je jen špatně namontovaná.', foto: 1099 },
  { id: 'G2', x: 1945, y: 925, lever: 90, dbl: 1, b: [-40, 0], modry: 1, nazev: 'Plastový ventil s modrým středem', vidim: 'Bílý motýlek svisle, podél svislé trubky.', odhad: 'Obtok nebo odbočka studené vody.', foto: 1099 },
  { id: 'G3', x: 2052, y: 300, sym: 'nic', b: [-50, 0], nazev: 'Trubky do stropu', vidim: 'V pravém rohu stoupají plastové trubky ke stropu.', odhad: 'Pokračování G4 a G5, tedy teplá a studená do kuchyně v 1. NP.', foto: 1096 },
  { id: 'G4', x: 1925, y: 1055, sym: 'nic', b: [0, 0], nazev: 'Teplá voda do kuchyně v 1. NP', vidim: 'Spodní ze tří plastových trubek nad soklem. V rohu se otáčí nahoru.', deda: 'Teplá voda do kuchyně v 1. NP.', odhad: 'Pokračuje rohem nahoru ke stropu (G3).', foto: 1099 },
  { id: 'G5', x: 1860, y: 1020, sym: 'nic', b: [0, 0], nazev: 'Studená voda do kuchyně', vidim: 'Prostřední ze tří plastových trubek nad soklem. V rohu se otáčí nahoru.', deda: 'Studená voda do kuchyně.', odhad: 'Pokračuje rohem nahoru ke stropu (G3).', foto: 1099 },
  { id: 'H1', x: 1080, y: 1228, sym: 'nic', b: [0, 0], nazev: 'Kotel Rojek na pevná paliva', vidim: 'Šedá skříň s červeným čelem. Nahoře je dvojitý ukazatel H11, pod ním dvoje dvířka. Na levém boku má dvě zátky se šroubem, kohout H8 a dole přípojku trubky H6.', odhad: 'Typ bude na výrobním štítku. Podle něj půjde najít návod výrobce.', deda: 'V domě je kotel na pevná paliva a ovládá se ručně. Umí topit i ohřívat vodu.', napis: 'ROJEK, typ na fotce vidět není', foto: 1096 },
  { id: 'H2', x: 712, y: 985, sym: 'oranz', b: [4, -34], nazev: 'Oranžová krabička na trubce', vidim: 'Příložný termostat s otočným kolečkem, k trubce ho drží pružina.', odhad: 'Podle teploty trubky zapíná čerpadlo kotle.', foto: 1097 },
  { id: 'H3', x: 800, y: 985, sym: 'teplomer', b: [0, -36], nazev: 'Teploměr na trubce z kotle', vidim: 'Kulatý teploměr na konci trubky nad kotlem.', odhad: 'Teplota vody z kotle.', deda: 'Teploměr nad kotlem. Na plyn se jde zpátky, až když je v kotli vyhořeno a teplota tady klesne pod 50 stupňů.', foto: 1100 },
  { id: 'H4', x: 890, y: 1040, sym: 'pumpa', b: [0, -40], nazev: 'Černočervené čerpadlo', vidim: 'Malé čerpadlo s kabelem na nejvyšší plastové trubce.', odhad: 'Trubka je nejspíš Ts.', deda: 'Prohání teplou vodu dokola, aby se nemusela odpouštět. Bere to moc proudu, takže je čerpadlo odpojené ze zásuvky. Bez něj voda nekrouží, i když je okruh otevřený.', foto: 1100 },
  { id: 'H5', x: 1010, y: 1040, lever: 0, zluty: 1, b: [0, -36], nazev: 'Žlutá páčka', vidim: 'Žlutá páčka podél plastové trubky.', odhad: 'Uzávěr stejné trubky, na které je čerpadlo H4, nejspíš zpátečky teplé vody Ts.', foto: 1098 },
  { id: 'H6', x: 520, y: 1290, sym: 'nic', b: [0, -40], nazev: 'Trubka ke spodku kotle', vidim: 'Izolovaná trubka vede podél zdi vlevo od kotle dolů. U podlahy přechází v měděné koleno a vstupuje zboku do spodku kotle.', odhad: 'Zpátečka, tedy chladnější voda, která se vrací do kotle. Nahoře nejspíš navazuje na C7 a C8.', foto: 3 },
  { id: 'H7', x: 395, y: 1382, sym: 'pojistka', b: [-72, 0], nazev: 'Přetlakový ventil kotle na pevná paliva', vidim: 'Odbočka z trubky H6 s červenou hlavicí. Vývod míří dolů do černého kbelíku. Šikmo přes ni leží kovová tyč.', odhad: 'Podle místa je to ten třetí ventil za kotlem. Kdyby zabral, vytéká z něj do kbelíku voda, může být horká. Tyč z něj raději sundejte, až bude kotel studený.', deda: 'Jeden ze tří přetlakových ventilů je za kotlem na pevná paliva. Chrání při přehřátí kotlů. Kovová tyč na něm ležet nemusí.', foto: 3 },
  { id: 'H8', x: 692, y: 1380, sym: 'vypustk', b: [-46, 0], nazev: 'Malý kohout na boku kotle', vidim: 'Kohout s červenou páčkou a vroubkovanou krytkou na levém boku kotle. Páčka stojí nahoru, napříč.', odhad: 'Vypouštění vody z kotle, teď zavřené. Za provozu neotvírat.', foto: 3 },
  { id: 'H9', x: 386, y: 1220, sym: 'nic', b: [0, 0], nazev: 'Komín kotle na pevná paliva', vidim: 'Dvířka v zadní zdi, přes ně vede kovová lišta.', odhad: 'Přístup ke komínu při revizi.', deda: 'Levá dvířka patří ke komínu na pevná paliva. Revize je jednou ročně.', foto: 3 },
  { id: 'H10', x: 628, y: 1220, sym: 'nic', b: [0, 0], nazev: 'Komín plynového kotle', vidim: 'Druhá dvířka pod stejnou lištou, mají zapuštěné madlo.', napis: 'Červené písmeno P, zbytek není čitelný', odhad: 'P asi znamená plyn.', deda: 'Pravá dvířka patří ke komínu na plyn. Revize je jednou ročně.', foto: 3 },
  { id: 'H11', x: 805, y: 1228, sym: 'dvojukaz', b: [0, 38], nazev: 'Dvojitý ukazatel na kotli', vidim: 'Dva ručičkové ukazatele vedle sebe v jednom rámečku, každý má červené pole. Na fotce jsou obě ručičky dole mimo červené.', odhad: 'Levý a pravý ukazatel jsou teplota a tlak, který je který, z fotky nepoznám.', deda: 'Při topení se tu sleduje teplota a tlak. Mezní hranice je 90 stupňů.', foto: 4 },
  { id: 'H12', x: 935, y: 1338, sym: 'ruzice', b: [70, 0], nazev: 'Prostřední dvířka s růžicí', vidim: 'Dvířka s kulatou růžicí, která má dva otvory, a klikou vlevo.', odhad: 'Za nimi je ohniště s roštem, přikládá se nejspíš tudy. Růžicí se nastavuje, kolik vzduchu jde dovnitř.', foto: 4 },
  { id: 'H13', x: 935, y: 1436, sym: 'nic', b: [0, 0], nazev: 'Spodní dvířka', vidim: 'Druhá dvířka pod horními, na fotce zčásti uříznutá.', odhad: 'Popelník. Dole u nich je i přívod vzduchu, který ovládá H14.', foto: 4 },
  { id: 'H14', x: 1150, y: 1172, sym: 'nic', b: [0, 150], nazev: 'Regulace přívodu vzduchu', vidim: 'Z páčky nahoře na kotli visí řetízek podél pravé strany až dolů.', odhad: 'Čím je voda teplejší, tím víc vzduch přivírá.', deda: 'Termostatická hlavice s řetízkem. Jde nahoru a dolů a otevírá přívod vzduchu dole.', foto: 4 },
  { id: 'H15', x: 935, y: 1257, sym: 'nic', b: [0, 0], nazev: 'Čisticí dvířka za červeným krytem', vidim: 'Nízká široká dvířka nad dvířky s růžicí. Otevírají se doprava a uvnitř jsou saze.', deda: 'Před topením se musí vyčistit palivové cesty v kotli. Slouží k tomu červená štětka z věšáku vlevo.', odhad: 'Že se cesty čistí právě tudy, čtu z fotky, na které děda dvířka při čištění otevřel.', foto: 1118 },
  { id: 'I1', x: 1165, y: 120, lever: 90, dbl: 1, zluty: 1, b: [36, 0], nazev: 'Hlavní uzávěr plynu', vidim: 'Žlutý motýlek podél svislé trubky, od něj vede pod kotel vlnitá kovová hadice.', odhad: 'Motýlek je podél trubky, takže je plyn nejspíš otevřený.', deda: 'Žlutý ventil vlevo je hlavní uzávěr plynu.', foto: 2 },
  { id: 'I2', x: 1345, y: 108, sym: 'panel', b: [0, -40], nazev: 'Ovládací panel kotle', vidim: 'Displej, tlačítka se šipkami u symbolu kohoutku a radiátoru, tlačítko se symbolem vypnutí, léta a zimy.', napis: 'Immergas Victrix Tera, RESET, INFO', odhad: 'Režim se nejspíš přepíná pravým spodním tlačítkem se symboly. Vlevo se nastavuje teplota vody, vpravo teplota topení.', deda: 'Kotel má tři režimy. Sněhulák: topení i ohřev vody, vždy se nejdřív ohřeje voda a teprve potom se topí. Deštník: letní režim, jen ohřev vody. Třetí je vypnuto a tak má být, když se topí pevnými palivy. Přímo v kotli je i jeden ze tří přetlakových ventilů.', foto: 2 },
  { id: 'I3', x: 1475, y: 80, sym: 'mano', b: [46, 0], nazev: 'Tlakoměr kotle', vidim: 'Stupnice 0 až 6 bar, ručička je zhruba na 1 baru.', odhad: 'Tlak v topení. Tlakoměr C5 ukazuje skoro totéž, takže můžou být na stejném okruhu.', foto: 2 },
  { id: 'I4', x: 1420, y: 148, sym: 'vypinac', b: [-54, 4], nazev: 'Vypínač ohřevu bojleru, levý', vidim: 'Černý kolébkový vypínač s polohami 0 a 1, přidaný do krytu kotle.', napis: 'Fixou Z vlevo od vypínače, znamená zapnuto', odhad: 'Přidaný vypínač, z výroby na kotli není.', deda: 'Zapnuto znamená oba na Z: levý na 0, pravý na 1. Plyn pak ohřívá vodu a v zimě i topí. V zimě musí být na Z, jinak poteče ve sprše studená. Vypnuto je levý na 1 a pravý na 0: plyn vodu neohřívá. To je na léto, aby bojler nehřál solár i plyn zároveň a nepřehříval se. Mačkají se oba současně. Je to dědova vlastní úprava.', foto: 2 },
  { id: 'I5', x: 1475, y: 148, sym: 'vypinac', b: [54, 4], nazev: 'Vypínač ohřevu bojleru, pravý', vidim: 'Stejný černý vypínač s polohami 0 a 1.', napis: 'Fixou Z vpravo od vypínače, znamená zapnuto', odhad: 'Přidaný vypínač, z výroby na kotli není.', deda: 'Zapnuto znamená oba na Z: levý na 0, pravý na 1. Plyn pak ohřívá vodu a v zimě i topí. V zimě musí být na Z, jinak poteče ve sprše studená. Vypnuto je levý na 1 a pravý na 0: plyn vodu neohřívá. To je na léto, aby bojler nehřál solár i plyn zároveň a nepřehříval se. Mačkají se oba současně. Je to dědova vlastní úprava.', foto: 2 },
  { id: 'I6', x: 1418, y: 208, sym: 'nic', b: [0, 0], nazev: 'Čtyři měděné trubky do zdi', vidim: 'Pod kotlem vedou dolů čtyři měděné trubky a každá mizí ve zdi. Uzávěr na nich vidět není.', odhad: 'V kotelně to budou čtyři prostupy ve zdi. Přívod topení je D9, zpátečka vede přes D2 a D3. Zbývající dva jsou nejspíš D1 a D5.', deda: 'Kotel je hned za zdí kotelny. Dvě trubky jsou přívod a odvod pro topení. Dvě vpravo jsou přívod a odvod pro ohřev vody a při vypnutých vypínačích I4 a I5 nefungují.', foto: 2 },
  { id: 'I7', x: 1700, y: 215, sym: 'jistic', b: [46, 0], nazev: 'Krabice s jističem', vidim: 'Elektrická krabice s jističem vpravo dole, před ní leží věci.', odhad: 'Elektrické napájení plynového kotle.', foto: 2 },
  { id: 'I8', x: 1700, y: 110, sym: 'detektor', b: [46, 0], nazev: 'Hlásič oxidu uhelnatého (CO)', vidim: 'Stojí volně na poličce. Displej ukazuje 20 °C. Únik zemního plynu na štítku uvedený není.', napis: 'LM-201A detektor oxidu uhelnatého (CO). Nad 100 ppm vyvětrejte, nad 300 ppm nebezpečné, nad 500 ppm volejte 112. Err znamená chybu.', odhad: 'Únik plynu z potrubí nejspíš nehlídá. Funkci ověří tlačítko TEST/MENU.', foto: 2 },
  { id: 'I9', x: 1240, y: 232, sym: 'nic', b: [-2, 0], nazev: 'Šedá hadice pod kotlem', vidim: 'Šedá vlnitá hadice vede od spodku kotle do otvoru vlevo ve zdi.', odhad: 'Odvod kondenzátu z kotle.', foto: 2 },
  { id: 'I10', x: 1612, y: 200, sym: 'konektor', b: [0, 38], nazev: 'Kabely s černým konektorem', vidim: 'Svazek kabelů od kotle se štítkem na konektoru, dole mizí ve zdi.', odhad: 'Propojení kotle s regulací, třeba s F1.', foto: 2 },
  { id: 'I11', x: 1535, y: 192, sym: 'cerveny', b: [0, 34], nazev: 'Červený díl pod kotlem', vidim: 'Malý červený díl vpravo pod kotlem mezi kabely, z větší části schovaný.', odhad: 'Může to být kohoutek na dopouštění, z fotky to jistě poznat nejde.', foto: 2 },
  { id: 'J1', x: 1345, y: 1385, sym: 'nic', b: [0, 0], nazev: 'Darling, tlaková nádoba', vidim: 'Zelená nádoba na nohách, pod ní motor.', odhad: 'Drží zásobu vody pod tlakem, aby se čerpadlo nezapínalo při každém otevření kohoutku.', deda: 'Čerpá vodu ze studny na zalévání. Když neteče obecní voda, slouží havarijně i pro dům. Stojí ve vedlejší místnosti.', foto: 5 },
  { id: 'J2', x: 1345, y: 1470, sym: 'motor', b: [-62, 0], nazev: 'Motor čerpadla', vidim: 'Světle zelený elektromotor pod nádobou, vede do něj bílý kabel od J4.', odhad: 'Pohání čerpadlo, které tahá vodu ze studny.', foto: 5 },
  { id: 'J3', x: 1470, y: 1312, sym: 'mano', b: [44, 0], nazev: 'Tlakoměr Darlingu', vidim: 'Stupnice 0 až 4, na fotce ukazuje 2. Pod ním je kohout s černou páčkou.', odhad: 'Tlak vody ze studny v barech.', foto: 5 },
  { id: 'J4', x: 1470, y: 1370, sym: 'spinac', b: [44, 0], nazev: 'Černá krabička s kabelem', vidim: 'Černá krabička pod tlakoměrem, vede z ní bílý kabel k motoru.', odhad: 'Tlakový spínač. Když tlak klesne, sám čerpadlo zapne.', foto: 5 },
  { id: 'J5', x: 1640, y: 1350, sym: 'filtrj', b: [0, 48], nazev: 'Filtr za Darlingem', vidim: 'Tmavá průsvitná nádoba s pružinou na boku, za ní trubka k páčce J6.', odhad: 'Filtr hrubých nečistot ze studny.', foto: 5 },
  { id: 'J6', x: 1760, y: 1350, lever: 0, b: [0, 38], nazev: 'Velká červená páčka', vidim: 'Páčka na silné šedé trubce za filtrem, míří podél trubky, která odtud stoupá po zdi.', odhad: 'Na fotce stojí podél trubky, tedy nejspíš otevřená. Voda dál do domu nejde, dokud je zavřená A1.', deda: 'Napojuje se na A1 v kotelně. Nepoužívá se, jen v nouzovém případě. V nouzi: otevřená, podél trubky. Na zahradu: zavřená.', foto: 5 },
  { id: 'J7', x: 1570, y: 1455, lever: 180, b: [40, 0], nazev: 'Malá červená páčka', vidim: 'Menší páčka níž u nádoby, na fotce stojí napříč. Pod ní je volný vývod.', odhad: 'Na fotce je nejspíš zavřená.', deda: 'Pouští vodu do modré hadice na zahradu. Na zahradu: otevřená, s připojenou hadicí. Do kotelny: zavřená.', foto: 5 },
  { id: 'J8', x: 1945, y: 1455, sym: 'zastrcka', b: [0, -40], nazev: 'Zástrčka a zásuvka 380 V', vidim: 'Zástrčka s černým kabelem leží odpojená na polici. Vedle na zdi je zásuvka.', napis: '16 A, 380 V, 50 Hz', odhad: 'Na fotce je vypojená, takže Darling teď nečerpá.', deda: 'Darling je běžně vypnutý. V havarijní situaci se jen zapojí do zásuvky.', foto: 5 },
  { id: 'J9', x: 1700, y: 1482, sym: 'nic', b: [0, 0], nazev: 'Modrá hadice na zahradu', vidim: 'Modrá hadice s rychlospojkou leží na zemi, odpojená.', odhad: 'Připojuje se nejspíš k volnému vývodu pod J7.', deda: 'Když se tahle hadice připojí, teče voda na zahradu.', foto: 5 }
];
// třetí hodnota true = už zodpovězeno
const DOTAZY = [
  ['Q23', 'Co udělat, když se topí pevnými palivy a vypadne proud? Čerpadlo se tím zastaví.', true],
  ['Q24', 'Čím se při přehřátí zapnou všechny okruhy najednou? Termostaty v patrech, nebo něčím v kotelně?', true],
  ['Q25', 'Zavírá se přívod obecní vody u vodoměru, než se pustí voda ze studny?', true],
  ['Q27', 'Který tlak má být při roční kontrole o 0,2 vyšší: v červené nádobě D10, nebo v topení? Výrobce uvádí v topení.', true],
  ['Q29', 'Kterou páčkou se voda z Darlingu pouští na zahradu a kterou do kotelny?', true],
  ['Q30', 'Patří zástrčka J8 k Darlingu a zapojuje se, jen když je potřeba?', true],
  ['Q28', 'G1 na fotce stojí napříč trubkou. Je voda do prádelny schválně zavřená?', true],
  ['Q26', 'Má přes přetlakový ventil H7 ležet kovová tyč?', true],
  ['Q22', 'V jakém pořadí se jde zpátky na plyn, když už je vyhořeno a H3 je pod 50 stupňů?', true],
  ['Q10', 'Proč je u 2. NP sundaná hlavice (E2) a páčka E1 napříč? Na regulátoru F1 okruh 3 nesvítí. Je to schválně?', true],
  ['Q6', 'Co chrání soustavu před přehřátím a co udělat jako první, když houká alarm?', true],
  ['Q20', 'Jaký typ kotle Rojek to je (výrobní štítek) a jakou teplotu má ukazovat H11, když se topí?', true],
  ['Q21', 'K čemu je páčka s řetízkem H14 a nastavuje se nějak?', true],
  ['Q15', 'Co je za dvířky H9 a H10 vlevo od kotle a co znamená červené P?', true],
  ['Q3', 'Co znamenají písmena S, O…, T a Ts na čtyřech trubkách v levém rohu?', true],
  ['Q4', 'Co přesně udělat, když se přechází na státní vodu? (cedulka u C1)', true],
  ['Q5', 'Jaký má být tlak na C5 a kudy se voda dopouští?', true],
  ['Q1', 'Kde v domě je skříňka s plynovým kotlem? Je hned za zdí kotelny a jsou čtyři trubky I6 tytéž, které v kotelně mizí ve zdi u D1, D4, D5 a D9?', true],
  ['Q2', 'Kterými ventily se odstavuje plynový kotel, než se zatopí pevnými palivy? Stačí čísla z mapy a pořadí.', true],
  ['Q7', 'Kterými ventily se při provozu na plyn odstavuje cesta na ohřev vody z kotle na pevná paliva? Jsou to C2 a C3?', true],
  ['Q11', 'Je ohřev vody plynem vypnutý, když je I4 na 1 a I5 na 0? A jak poznáte, že solár na vodu nestačí a je čas ho zase zapnout?', true],
  ['Q12', 'Je u kotle ještě jiný hlásič, který hlídá únik plynu? I8 je podle štítku jen na oxid uhelnatý (CO).', true],
  ['Q8', 'Kudy vede solární ohřev vody a kde má ovládání? Na fotkách jsem ho nepoznal.', true],
  ['Q9', 'Jak se topí v koupelnách? Na regulátoru mají číslo 4, ale mezi třemi okruhy nezazněly.', true],
  ['Q13', 'V jakém pořadí se přepíná z plynu na pevná paliva? Zapíná se přitom i F2 a vypíná se plynový kotel?', true],
  ['Q14', 'Co se nastavuje, aby kotel na pevná paliva ohříval i vodu v bojleru?', true],
  ['Q16', 'Vypíná se při topení pevnými palivy plynový kotel na panelu I2? A kdy se zapíná čerpadlo F2?', true],
  ['Q17', 'Jak se jde zpátky na plyn? Jak poznáte, že kotel na pevná paliva už vychladl a cesty se můžou zavřít?', true],
  ['Q18', 'Co udělat jako první, když se kotel přehřívá nebo začne téct z přetlakového ventilu?', true]
];
// polohy: plyn, pevná paliva jen topení, pevná paliva topení i voda
const PREPNUTI = [
  ['I2', 'Plynový kotel', 'zapnutý', 'vypnutý', 'vypnutý'],
  ['F2', 'Čerpadlo kotle na pevná paliva', 'vypnuté', 'zapnuté', 'zapnuté'],
  ['D9', 'Přívod z plynového kotle', 'svisle', 'vodorovně', 'vodorovně'],
  ['D6', 'Větev od kotle na pevná paliva', 'svisle', 'vodorovně', 'vodorovně'],
  ['D7', 'Vyrovnání tlaku', 'šikmo, zavřít jen částečně', 'vodorovně', 'vodorovně'],
  ['C2, C3', 'Ohřev vody z kotle na pevná paliva', 'vodorovně', 'vodorovně', 'svisle'],
  ['D2, D3', 'Zpátečka plynového kotle', 'nechat otevřené', 'nechat otevřené', 'nechat otevřené']
];
// Postupy krok za krokem. start = polohy páček na začátku, ids = co se v kroku ukáže, pol = nová poloha páčky ve stupních,
// od = v kroku je něco, co děda neřekl (vypíše se červeně)
const TUHA = { D9: 0, D6: 0, D7: 0, C2: 270, C3: 270 };
const POSTUPY = [
  { id: 'tuha', n: 'Topení pevnými palivy', kroky: [
    { t: 'Zkontrolujte tlak na C5. Může být nejvýš 150.', ids: ['C5'] },
    { t: 'Vypněte plynový kotel na panelu I2.', ids: ['I2'], rez: 'off', stit: { I2: 'vypnout' }, od: 'Že má být vypnutý, víme. Že se vypíná hned na začátku, je můj odhad.' },
    { t: 'Zavřete D9: páčku dejte vodorovně. Tím se odstaví plynový kotel.', ids: ['D9'], pol: { D9: 0 } },
    { t: 'Otevřete D6 a D7: obě páčky dejte vodorovně. Tím se pustí topení.', ids: ['D6', 'D7'], pol: { D6: 0, D7: 0 } },
    { t: 'Jen když má kotel ohřívat i vodu na sprchování: otevřete C2 a C3, obě páčky dejte svisle. Jinak je nechte vodorovně.', ids: ['C2', 'C3'], pol: { C2: 270, C3: 270 } },
    { t: 'Zapněte čerpadlo přepínačem F2: otočte ho trochu doprava, z 0 na 1. Kontrolka F4 se rozsvítí červeně.', ids: ['F2', 'F4'], f2: 1, stit: { F2: 'zapnout' }, od: 'Že má být zapnuté, víme. Že se zapíná až po ventilech, je můj odhad.' },
    { t: 'Vyčistěte palivové cesty v kotli červenou štětkou. Visí na věšáku vlevo.', ids: ['H15'], anim: 'cisteni', foto: [['k-cesty', 'Otevřená dvířka H15 při čištění']], od: 'Čistěte jen vychladlý kotel, to doplňuji sám.' },
    { t: 'Otevřete spodní dvířka H13, vyčistěte rošt a spodek kotle a popel vyhrabte ven.', ids: ['H13', 'H12'], anim: 'popel', foto: [['k-rost', 'Rošt je vidět dvířky H12, popel je za H13'], ['k-popel', 'Vyhrabování popela hrablem']], od: 'Popel dávejte do kovové nádoby, to doplňuji sám.' },
    { t: 'Případně zvedněte termostaty v patrech.', ids: [], misto: 'Termostaty jsou v jednotlivých patrech, ne v kotelně, proto tu není co ukázat.', od: 'Důvod doplňuji sám: pustí se tím okruhy topení a teplo z kotle má kam odejít.' },
    { t: 'Zatopte a sledujte teplotu a tlak na H11 a C5. Mezní hranice je 90 stupňů.', ids: ['H11', 'C5'] }] },
  { id: 'plyn', n: 'Topení plynem', start: TUHA, stav: { f2: 1, rez: 'off' }, kroky: [
    { t: 'Když jste topili pevnými palivy, počkejte, až v kotli vyhoří a teploměr H3 klesne pod 50 stupňů.', ids: ['H3'] },
    { t: 'Zavřete C2 a C3: obě páčky dejte vodorovně.', ids: ['C2', 'C3'], pol: { C2: 0, C3: 0 } },
    { t: 'Zavřete D6: páčku dejte svisle. D7 zavřete jen částečně, zůstane šikmo.', ids: ['D6', 'D7'], pol: { D6: 90, D7: 65 } },
    { t: 'Vypněte čerpadlo přepínačem F2: vraťte ho na 0. Kontrolka F4 zhasne.', ids: ['F2', 'F4'], f2: 0, stit: { F2: 'vypnout' } },
    { t: 'Otevřete D9: páčku dejte svisle.', ids: ['D9'], pol: { D9: 270 }, od: 'Že má být při plynu svisle, víme. Že se otevírá až teď, je můj odhad.' },
    { t: 'Zkontrolujte, že jsou oba vypínače I4 a I5 na Z: levý na 0, pravý na 1. Jinak poteče ve sprše studená.', ids: ['I4', 'I5'], od: 'Že se to kontroluje až tady, je můj odhad.' },
    { t: 'Zapněte plynový kotel na panelu I2 a zvolte sněhuláka (topení i voda). Nejdřív ohřeje vodu, teprve potom začne topit.', ids: ['I2'], rez: 'zima', stit: { I2: 'sněhulák' }, od: 'Že je tohle poslední krok, je můj odhad.' }] },
  { id: 'np2', n: 'Vytopení 2. NP', kroky: [
    { t: 'Začněte aspoň 8 hodin předem. Je tam jen podlahové topení a podobně dlouho i dohřívá.', ids: [], misto: 'Tady se zatím nic neotáčí.' },
    { t: 'Otevřete E1: páčku dejte vodorovně.', ids: ['E1'], pol: { E1: 0 } },
    { t: 'Přepínač F3 (termostat podkroví) otočte asi o 30 stupňů doprava. Bez něj se ve 2. NP topí jen koupelna.', ids: ['F3'], f3: 1, stit: { F3: 'o 30° doprava' } }] },
  { id: 'horko', n: 'Kotel se přehřívá', start: TUHA, stav: { f2: 1, rez: 'off' }, kroky: [
    { t: 'Zvyšte termostaty v patrech, aby se topilo a teplo mělo kam odejít.', ids: [], misto: 'Termostaty jsou v jednotlivých patrech, ne v kotelně, proto tu není co ukázat.' },
    { t: 'Můžete zapnout i termostat podkroví F3: otočte ho asi o 30 stupňů doprava. Když ho nezapnete, topí se ve 2. NP jen koupelna.', ids: ['F3'], f3: 1, stit: { F3: 'o 30° doprava' } },
    { t: 'Pusťte ručně všechny okruhy topení, aby teplo mělo kam odejít. 2. NP se pouští páčkou E1 do vodorovné polohy.', ids: ['E1', 'E3', 'E4', 'E5'], pol: { E1: 0 }, od: 'Ručně znamená nejspíš páčky E3, E4 a E5 svisle. Jestli je potřeba otevřít ručně i hlavice E6 a E7, nevím.' },
    { t: 'Kotel co nejvíc uzavřete, aby do něj neproudil vzduch.', ids: ['H12', 'H13'], od: 'Že jde o růžici H12 a spodní dvířka H13, je můj odhad.' },
    { t: 'Sledujte H11 a nechoďte k ventilu H7, může z něj téct horká voda.', ids: ['H11', 'H7'], od: 'Tohle děda neřekl, je to obecná opatrnost. Studenou vodu do přehřátého kotle nedopouštějte.' }] },
  { id: 'proud', n: 'Topím a vypadl proud', start: TUHA, stav: { f2: 1, rez: 'off' }, kroky: [
    { t: 'Vyberte ohniště.', ids: ['H12', 'H13'], od: 'Doplňuji od sebe: žhavé uhlíky dávejte jen do kovové nádoby a hned ven, uvolňují jedovatý oxid uhelnatý.' },
    { t: 'Utlumte hoření.', ids: ['H12', 'H13'], od: 'Čerpadlo bez proudu neběží a teplo z kotle neodchází. Že se vzduch zavírá růžicí H12 a spodními dvířky H13, je můj odhad.' },
    { t: 'Sledujte teplotu a tlak na H11. Mezní hranice je 90 stupňů.', ids: ['H11'] }] },
  { id: 'solar', n: 'Topení vody jen solárem', stav: { rez: 'leto' }, kroky: [
    { t: 'Ověřte, že vedle B1 svítí zelená kontrolka. Solár teď ohřívá vodu.', ids: ['B1'] },
    { t: 'V létě přepněte oba vypínače současně pryč od Z: levý I4 na 1, pravý I5 na 0. Bojler pak nehřeje solár i plyn zároveň a nepřehřívá se.', ids: ['I4', 'I5'], vyp: 0, stit: { I4: 'na 1', I5: 'na 0' } },
    { t: 'Když je podle teploměru B6 voda studená, přepněte oba vypínače současně zpátky na Z a na panelu I2 nechte v létě deštník. Vodu pak zase ohřívá plyn.', ids: ['I4', 'I5', 'I2', 'B6'], vyp: 1, stit: { I4: 'na Z', I5: 'na Z', I2: 'deštník' }, od: 'Od kolika stupňů přepnout, zatím nevím.' },
    { t: 'V zimě musí být oba vypínače pořád na Z, jinak poteče ve sprše studená.', ids: ['I4', 'I5'], stit: { I4: 'na Z', I5: 'na Z' } }] },
  { id: 'zahrada', n: 'Zalévat ze studny', kroky: [
    { t: 'Zavřete velkou páčku J6: dejte ji napříč trubkou. Vede do kotelny k A1 a používá se jen v nouzi.', ids: ['J6'], pol: { J6: 90 } },
    { t: 'Připojte modrou hadici J9 k vývodu u malé páčky J7.', ids: ['J9', 'J7'] },
    { t: 'Otevřete malou páčku J7.', ids: ['J7'], pol: { J7: 90 } },
    { t: 'Zapojte Darling do zásuvky.', ids: ['J8'], zas: 1, stit: { J8: 'zapojit' } },
    { t: 'Po zalévání Darling vypojte a zavřete J7.', ids: ['J8', 'J7'], pol: { J7: 180 }, zas: 0, stit: { J8: 'vypojit' }, od: 'Víme, že je Darling běžně vypnutý. Zavření J7 jsem doplnil sám.' }] },
  { id: 'studna', n: 'Neteče obecní voda', kroky: [
    { t: 'Zavřete přívod obecní vody u vodoměru v garáži nad traktorem.', ids: [], misto: 'Vodoměr je v garáži, v modelu není.', od: 'Tenhle krok nikdy nevynechejte, voda ze studny se nesmí dostat do obecního řadu.' },
    { t: 'U Darlingu zavřete malou páčku J7 a velkou páčku J6 otevřete: dejte ji podél trubky.', ids: ['J6', 'J7'], pol: { J6: 0, J7: 180 } },
    { t: 'Zapojte Darling do zásuvky 380 V. Tlak uvidíte na J3.', ids: ['J8', 'J3'], zas: 1, stit: { J8: 'zapojit' } },
    { t: 'Otevřete A1, A2 a A3. Tím se pustí voda ze studny.', ids: ['A1', 'A2', 'A3'], pol: { A1: 0 } },
    { t: 'Vodu ze studny nepijte, není pitná. Na pití a vaření mějte balenou, dokud nemáte rozbor.', ids: [] },
    { t: 'Až obecní voda zase poteče: zavřete A1, A2, A3 a J6, odpojte Darling a teprve potom otevřete přívod obecní vody.', ids: ['A1', 'A2', 'A3', 'J6', 'J8'], pol: { A1: 270, J6: 90 }, zas: 0, stit: { J8: 'vypojit' }, od: 'Tenhle krok jsem doplnil sám jako opak zapojení. Před pitím nechte vodu z kohoutků chvíli odtéct.' }] }
];
const VYKLAD = [
  ['Plynový kotel', 'Základní zdroj. Ohřívá vodu i topení. Když topí plyn, musí být odstavená cesta na ohřev vody z kotle na pevná paliva.'],
  ['Kotel na pevná paliva', 'Ovládá se ručně a umí ohřívat i vodu. Před zatopením se musí ručně odstavit plynový kotel, jinak by se zpětně ohříval.'],
  ['Režimy plynového kotle', 'Sněhulák znamená topení i ohřev vody. Deštník je letní režim, jen ohřev vody. Třetí je vypnuto.'],
  ['Solární ohřev vody', 'Elektřina ze soláru napájí bojler kabelem A5 a řídí se to automaticky. Kontrolka vedle B1 pak svítí zeleně. V létě se ohřev vody plynem vypne dvěma vypínači (I4 a I5), oběma současně, aby bojler nehřál solár i plyn zároveň a nepřehříval se. V zimě musí být oba na Z (levý na 0, pravý na 1), jinak poteče ve sprše studená. Kdy ho zase zapnout, se pozná podle teploměru B6.'],
  ['Patra a koupelny', 'Přízemí, 1. a 2. poschodí jsou samostatné okruhy s elektroventily. Každý jde zavřít i ručně. Koupelny (podlahové topení a žebříky) se zapnou samy, když topí některé patro.'],
  ['Ochrana proti přehřátí', 'Zvukový alarm není. Chrání tři přetlakové ventily: jeden je přímo v plynovém kotli, druhý pod bojlerem (B4) a třetí za kotlem na pevná paliva (H7).'],
  ['Čtyři trubky v levém rohu', 'S je studna, O je obec, T je teplá voda z bojleru a Ts je její zpátečka. Teplá voda tudy může kroužit, aby se nemusela odpouštět. Bere to ale moc proudu, takže je to vypnuté.'],
  ['Voda do domu', 'Bere se obecní voda přes vodoměr v garáži nad traktorem. Studna je jen na zalévání. Čerpá ji Darling ve vedlejší místnosti (sektor J). V nouzi, když obecní voda neteče, jde voda ze studny i do domu trubkou S přes A1, A2 a A3. Pitná není.'],
  ['Darling', 'Běžně je vypnutý. Zahrada: malá páčka J7 otevřená s připojenou modrou hadicí, velká J6 zavřená. Kotelna, jen v nouzi: J7 zavřená, J6 otevřená podél trubky. J6 se napojuje na A1.'],
  ['Hranice', 'Teplota nejvýš 90 stupňů, tlak do 150. Sleduje se na C5 a H11. Dopouští se přes C6 externí hadicí.'],
  ['Jednou za rok', 'Revize obou komínů: H9 na pevná paliva, H10 na plyn. A kontrola tlaku v červené nádobě D10.'],
  ['Před zatápěním a před sezónou', 'Cesty se nastavují předem. Všechno se musí zkontrolovat, aby se topení nepřehřálo a nepoškodilo.']
];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function kresba(pol = {}) {
  const T = { sed: ['#6d737a', '#a9afb5'], cer: ['#17181a', '#45484d'], plast: ['#8f8a75', '#e6e1cd'], med: ['#7c4120', '#c47a48'] };
  const pipe = (t, d, w = 15) => `<polyline points="${d}" fill="none" stroke="${T[t][0]}" stroke-width="${w}" stroke-linejoin="round"/><polyline points="${d}" fill="none" stroke="${T[t][1]}" stroke-width="${w - 5}" stroke-linejoin="round"/>`;
  const skryte = d => `<polyline points="${d}" fill="none" stroke="#6d737a" stroke-width="5" stroke-dasharray="10 9"/>`;
  const zed = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="#3d4249" stroke-width="3"/><path d="M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" stroke="#3d4249" stroke-width="3"/>`;
  const t = (x, y, s, a = 'start', z = 20, c = '#3d4249') => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" fill="${c}">${s}</text>`;
  let s = '';
  // levá stěna
  s += pipe('sed', '-45,300 264,300') + pipe('sed', '-45,325 264,325');
  s += pipe('plast', '-50,250 35,250 35,470 235,470 235,640 440,640 440,1130 1400,1130 1400,1160');
  s += pipe('plast', '235,590 475,590 475,1100 1435,1100 1435,1160');
  s += pipe('plast', '300,345 300,540 510,540 510,1070 1470,1070 1470,1160');
  s += pipe('plast', '350,430 545,430 545,1040 1440,1040') + skryte('1440,1040 1495,1040');
  s += pipe('plast', '350,345 350,590');
  // za hlavními trubkami
  s += skryte('640,410 700,410') + pipe('sed', '700,410 1408,410 1408,626');
  s += skryte('640,470 706,470') + pipe('plast', '706,470 712,470 712,930 832,930 832,1040');
  s += skryte('768,455 768,500') + pipe('sed', '768,500 768,785 1000,785 1000,833');
  s += pipe('sed', '621,738 1328,738 1328,500') + zed(1328, 492);
  s += pipe('sed', '1092,700 1092,1000 1525,1000 1525,1160') + pipe('med', '1092,505 1092,700', 11) + zed(1092, 500);
  // V1, V2
  s += pipe('sed', '621,400 621,960 590,985', 17) + pipe('sed', '665,400 665,905', 17) + pipe('med', '665,905 665,1150', 13);
  s += pipe('sed', '665,545 684,545', 11);
  s += pipe('sed', '665,833 1092,833') + pipe('sed', '792,894 1092,894');
  s += skryte('640,350 700,350') + pipe('sed', '700,350 1256,350 1256,500') + zed(1256, 508);
  s += skryte('640,455 700,455') + pipe('sed', '700,455 1144,455 1144,560') + skryte('1144,505 1190,505') + zed(1200, 505);
  // kotel
  s += '<rect x="725" y="1165" width="475" height="325" rx="10" fill="#8b95a3" stroke="#4d525c" stroke-width="3"/><rect x="717" y="1158" width="491" height="16" rx="6" fill="#2b2d30"/>';
  s += pipe('sed', '745,1160 745,985', 17) + pipe('sed', '790,985 590,985 578,960 578,880', 17) + pipe('med', '590,990 590,1040', 11);
  s += '<rect x="745" y="1178" width="435" height="100" fill="#cf2f22" stroke="#7d0f1a" stroke-width="2"/>' + t(960, 1239, 'ROJEK', 'middle', 34, '#ffd21f')
    + '<g fill="#5c5f63" stroke="#2b2d30" stroke-width="3"><rect x="790" y="1292" width="290" height="92" rx="4"/><rect x="790" y="1394" width="290" height="84" rx="4"/></g>'
    + '<polyline points="1105,1150 1150,1168 1150,1465" fill="none" stroke="#2b2d30" stroke-width="5"/><line x1="1150" y1="1172" x2="1150" y2="1465" stroke="#d9dde1" stroke-width="3" stroke-dasharray="7 5"/>';
  // prostor vlevo od kotle
  s += [[330, 'H9'], [572, 'H10']].map(([x]) => `<rect x="${x}" y="1220" width="112" height="100" rx="20" fill="#dcd8d2" stroke="#6b665f" stroke-width="3"/>`).join('') + '<rect x="300" y="1262" width="420" height="12" fill="#b9bcc0" stroke="#6b7078" stroke-width="2"/>';
  s += '<path d="M352 1408h86l-9 78h-68z" fill="#1d1e20"/>';
  s += pipe('sed', '665,1150 665,1185 520,1185 520,1345 485,1400 485,1440', 17) + pipe('sed', '497,1382 410,1382', 11) + pipe('med', '485,1440 485,1455 700,1455', 13) + '<rect x="690" y="1438" width="36" height="34" fill="#5b4a3c" stroke="#2b2d30" stroke-width="3"/>';
  s += pipe('sed', '700,1380 725,1380', 11);
  // expanzka, měď, černé trubky
  s += pipe('med', '1008,215 1008,250 742,250 742,738', 11);
  s += '<circle cx="1008" cy="130" r="92" fill="#c8202f" stroke="#7d0f1a" stroke-width="3"/>';
  s += pipe('cer', '350,58 792,58 792,894 835,894', 20) + pipe('cer', '350,32 868,32 868,300 1464,300 1464,565', 20) + pipe('sed', '1464,565 1720,565 1720,640');
  s += t(345, 40, '← pod strop', 'end', 20);
  // plynový kotel ve skříňce
  s += '<rect x="1122" y="12" width="660" height="268" rx="10" fill="#f3dfc4" stroke="#a9764a" stroke-width="3"/>' + t(1690, 42, 'plynový kotel', 'middle', 20) + t(1690, 64, 've skříňce', 'middle', 20);
  s += pipe('plast', '1165,16 1165,165') + `<polyline points="1165,165 1165,190 1275,190 1275,170" fill="none" stroke="#5c5f63" stroke-width="12" stroke-dasharray="4 2"/>`;
  s += `<polyline points="1300,170 1300,205 1240,232 1135,240" fill="none" stroke="#6b7078" stroke-width="13" stroke-linejoin="round"/>`;
  s += [1340, 1385, 1450, 1485].map(x => pipe('med', `${x},170 ${x},240`, 11) + zed(x, 250)).join('');
  s += `<polyline points="1540,165 1612,180 1612,225 1580,266" fill="none" stroke="#f7f7f4" stroke-width="7"/><polyline points="1590,215 1690,215" fill="none" stroke="#f7f7f4" stroke-width="5"/>`;
  s += '<rect x="1250" y="22" width="310" height="150" rx="8" fill="#fbf8ef" stroke="#8f8a75" stroke-width="3"/>';
  // Darling ve vedlejší místnosti
  s += '<rect x="1232" y="1278" width="852" height="226" rx="10" fill="#eef1ea" stroke="#7a8a70" stroke-width="3"/>' + t(2070, 1304, 'vedlejší místnost', 'end', 20);
  s += '<path d="M1300 1430l-14 60M1390 1430l14 60" stroke="#1f5a22" stroke-width="8"/>' + pipe('plast', '1400,1400 1570,1400 1570,1350 1900,1350') + pipe('plast', '1570,1400 1570,1490', 13) + pipe('sed', '1470,1400 1470,1312', 9) + zed(1910, 1350);
  s += '<rect x="1255" y="1312" width="180" height="128" rx="50" fill="#2f7a33" stroke="#1f5a22" stroke-width="3"/>' + t(1345, 1352, 'Darling', 'middle', 24, '#fff');
  s += t(1932, 1356, 'do kotelny k A1', 'start', 18) + '<path d="M1610 1482H1790" stroke="#2459a8" stroke-width="11" stroke-linecap="round"/>' + t(1802, 1476, 'na zahradu', 'start', 18, '#2459a8') + skryte('1580,1486 1606,1482') + '<polyline points="1368,1478 1420,1499 1900,1499 1915,1464" fill="none" stroke="#2b2d30" stroke-width="4" stroke-dasharray="9 7"/>';
  // rozdělení
  s += pipe('sed', '1328,626 1720,626 1720,1020 1700,1050 1700,1160');
  s += pipe('sed', '1560,626 1560,1000 1590,1040 1590,1160') + pipe('sed', '1640,626 1640,1160');
  s += t(1557, 672, 'koupelny', 'middle', 19) + t(1640, 672, '1. NP', 'middle', 19) + t(1718, 672, 'přízemí', 'middle', 19);
  s = s.replace(/<text x="(1557|1640|1718)"/g, '<text paint-order="stroke" stroke="#fff" stroke-width="6" x="$1"');
  s += '<rect x="1428" y="548" width="24" height="42" rx="7" fill="#f3efdf" stroke="#77715c" stroke-width="3"/>';
  // pravý roh
  s += pipe('plast', '1945,985 1945,870 2015,870') + pipe('plast', '1780,1240 1780,985 2015,985 2015,780') + skryte('2015,780 2015,640');
  s += pipe('plast', '1808,1214 1808,1020 2042,1020 2042,40') + pipe('plast', '1836,1188 1836,1055 2068,1055 2068,40');
  s += t(2050, 28, '↑ strop', 'middle', 20);
  // bojler
  s += '<path d="M264 100q170-40 340 0v230q-170 50-340 0z" fill="#f4e3a4" stroke="#a3904a" stroke-width="3"/>' + t(434, 230, 'Bojler', 'middle', 30, '#5a4c15');
  s += '<circle cx="350" cy="352" r="9" fill="#2459a8"/><circle cx="412" cy="345" r="9" fill="#2459a8"/><circle cx="300" cy="350" r="9" fill="#c8202f"/><circle cx="300" cy="290" r="11" fill="#2459a8"/>';
  // krabice
  s += '<rect x="1200" y="762" width="288" height="176" rx="8" fill="#e9e4cb" stroke="#8f8a75" stroke-width="3"/>';
  s += '<rect x="1560" y="358" width="215" height="150" rx="8" fill="#fff" stroke="#77797d" stroke-width="3"/><rect x="1568" y="372" width="199" height="62" rx="6" fill="#4d525c"/><circle cx="1590" cy="390" r="6" fill="#ff3b3b"/><circle cx="1618" cy="390" r="6" fill="#4be36a"/>' + [1, 2, 3, 4].map(n => `<circle cx="${1562 + n * 28}" cy="416" r="6" fill="${n === 2 ? '#4be36a' : '#1d2126'}"/>`).join('') + t(1667, 464, '1 přízemí · 2 1.NP', 'middle', 17) + t(1667, 488, '3 2.NP · 4 koupelny', 'middle', 17);
  for (const [x, l] of [[440, 'S'], [475, 'O'], [510, 'T'], [545, 'Ts']]) s += `<text x="${x}" y="727" font-size="21" font-weight="700" text-anchor="middle" fill="#1d2126" stroke="#fff" stroke-width="7" paint-order="stroke">${l}</text>`;
  for (const x of [1400, 1435, 1470]) s += `<path d="M${x - 7} 1160h14l-7 10z" fill="#8f8a75"/>`;
  s += t(1435, 1194, 'do podlahy', 'middle', 18) + t(1660, 1186, 'do pater', 'middle', 18) + t(1850, 1186, 'teplá, kuchyně 1. NP', 'start', 18, '#b81826') + t(1822, 1212, 'studená, kuchyně', 'start', 18, '#2459a8') + t(1794, 1238, 'voda do prádelny', 'start', 18);
  s += t(-72, 218, 'ze studny,', 'start', 18) + t(-72, 238, 'od J6', 'start', 18);
  s += '<polyline points="230,650 268,650 268,455 325,455 325,340" fill="none" stroke="#2b2d30" stroke-width="8" stroke-linejoin="round"/><polyline points="230,650 268,650 268,455 325,455 325,340" fill="none" stroke="#ffd21f" stroke-width="4" stroke-dasharray="9 6" stroke-linejoin="round"/>';
  // symboly
  for (const p of PRVKY) s += symbol(p.id in pol ? { ...p, lever: pol[p.id] } : p);
  return s;
}
function symbol(p) {
  const { x, y } = p, S = 'stroke="#2b2d30" stroke-width="3"';
  if (p.lever != null) {
    const c = p.zluty ? '#f0c800' : p.mos ? '#b98a2e' : p.id[0] === 'G' ? '#f3efdf' : '#d81f30', L = p.dbl ? 23 : 42;
    const l = a => `<line x1="${x}" y1="${y}" x2="${x + L * Math.cos(a * Math.PI / 180)}" y2="${y + L * Math.sin(a * Math.PI / 180)}" `;
    const both = [p.lever, ...(p.dbl ? [p.lever + 180] : [])];
    return `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="4" fill="#b9a06a" ${S}/>` + both.map(a => l(a) + 'stroke="#2b2d30" stroke-width="15" stroke-linecap="round"/>').join('') + both.map(a => l(a) + `stroke="${c}" stroke-width="10" stroke-linecap="round"/>`).join('') + `<circle cx="${x}" cy="${y}" r="5" fill="${p.modry ? '#2459a8' : p.id === 'G1' ? '#d81f30' : '#2b2d30'}"/>`;
  }
  const c = (r, f, i = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S}/>${i}`, jehla = `<line x1="${x - 5}" y1="${y + 4}" x2="${x + 11}" y2="${y - 8}" ${S}/>`;
  const r = (w, h, f, rx = 4) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S}/>`;
  return {
    filtr: () => `<rect x="${x - 21}" y="${y + 10}" width="42" height="112" rx="18" fill="#1c5a43" ${S}/><rect x="${x - 27}" y="${y - 24}" width="54" height="42" rx="6" fill="#f08a2c" ${S}/>`,
    disk: () => c(27, '#c47a48', `<circle cx="${x}" cy="${y}" r="9" fill="#fff" ${S}/>`),
    konec: () => `<rect x="${x - 10}" y="${y - 24}" width="16" height="24" fill="#b9a06a" ${S}/><rect x="${x - 10}" y="${y + 2}" width="16" height="24" fill="#b9a06a" ${S}/>`,
    knob: () => c(19, '#fff', `<path d="M${x} ${y - 10}v19m-6-6l6 6 6-6" fill="none" stroke="#d81f30" stroke-width="3"/>`),
    maly: () => r(24, 24, '#c9ccd0') + `<rect x="${x - 27}" y="${y - 6}" width="15" height="12" fill="#c9ccd0" ${S}/>`,
    pojistny: () => `<rect x="${x - 10}" y="${y - 36}" width="20" height="34" fill="#c99a3a" ${S}/><rect x="${x - 13}" y="${y - 4}" width="26" height="28" rx="4" fill="#d81f30" ${S}/>`,
    pojistka: () => `<rect x="${x - 8}" y="${y - 4}" width="18" height="30" fill="#c9ccd0" ${S}/><rect x="${x - 14}" y="${y - 13}" width="30" height="26" rx="4" fill="#c9ccd0" ${S}/><rect x="${x - 38}" y="${y - 14}" width="26" height="28" rx="4" fill="#c8202f" ${S}/>`,
    vypustk: () => r(24, 20, '#b9a06a') + `<rect x="${x - 4}" y="${y - 38}" width="10" height="32" rx="4" fill="#d81f30" ${S}/>`,
    dvojukaz: () => r(74, 40, '#2b2d30') + `<rect x="${x - 32}" y="${y - 15}" width="64" height="30" fill="#fff"/><rect x="${x - 16}" y="${y - 15}" width="14" height="13" fill="#c8202f"/><rect x="${x + 16}" y="${y - 15}" width="14" height="13" fill="#c8202f"/><path d="M${x - 16} ${y - 2}l-9 11M${x + 16} ${y - 2}l-11 8" ${S}/>`,
    ruzice: () => c(30, '#5c5f63', `<path d="M${x} ${y}L${x - 24} ${y - 13}A27 27 0 0 0 ${x - 24} ${y + 13}zM${x} ${y}L${x + 24} ${y - 13}A27 27 0 0 1 ${x + 24} ${y + 13}z" fill="#111"/>`),
    motor: () => r(58, 32, '#7fae9a', 8) + `<path d="M${x + 14} ${y - 15}v30M${x + 21} ${y - 15}v30" ${S}/>`,
    spinac: () => r(28, 40, '#2b2d30'),
    filtrj: () => r(62, 40, '#6f6a5c', 8) + `<path d="M${x + 14} ${y - 19}v38" ${S}/>`,
    zastrcka: () => `<rect x="${x - 34}" y="${y - 13}" width="34" height="26" rx="7" fill="#b9bcc0" ${S}/><path d="M${x} ${y - 6}h10M${x} ${y + 6}h10" ${S}/><rect x="${x + 34}" y="${y - 22}" width="36" height="44" rx="5" fill="#b9bcc0" ${S}/><circle cx="${x + 52}" cy="${y}" r="9" fill="#2b2d30"/>`,
    vstup: () => c(14, '#c8202f', `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`),
    teplomer: () => c(18, '#fff', jehla), mano: () => c(23, '#fff', jehla),
    pahyl: () => `<rect x="${x + 16}" y="${y - 11}" width="12" height="22" rx="3" fill="#2b2d30"/>`,
    hadice: () => r(20, 26, '#f08a2c') + `<rect x="${x - 26}" y="${y - 22}" width="32" height="11" rx="4" fill="#d81f30" ${S}/>`,
    sitko: () => r(28, 30, '#a08b62') + `<path d="M${x - 8} ${y + 4}l-20 14 8 11 22-14z" fill="#a08b62" ${S}/>`,
    vypust: () => r(20, 26, '#b9a06a') + `<rect x="${x - 6}" y="${y + 13}" width="12" height="12" fill="#b9a06a" ${S}/>`,
    fernox: () => `<path d="M${x - 27} ${y - 66}h54v62l-17 54h-20l-17-54z" fill="#1d1e20" ${S}/><rect x="${x - 7}" y="${y + 50}" width="14" height="24" fill="#b9a06a" ${S}/><text x="${x}" y="${y - 28}" font-size="20" font-weight="700" text-anchor="middle" fill="#ffe600">TF1</text><circle cx="${x + 22}" cy="${y - 84}" r="9" fill="#1d1e20"/><circle cx="${x + 22}" cy="${y + 84}" r="9" fill="#1d1e20"/>`,
    bez: () => r(30, 26, '#8d7440') + `<circle cx="${x}" cy="${y}" r="5" fill="#2b2d30"/>`,
    termo: () => c(19, '#f3efdf', `<circle cx="${x}" cy="${y}" r="7" fill="#8d7440" ${S}/>`),
    hlava: () => r(36, 34, '#fff', 11), prepinac: () => c(17, '#2b2d30', `<line x1="${x}" y1="${y + 8}" x2="${x}" y2="${y - 10}" stroke="${p.id === 'F2' ? '#2fa866' : '#dfe3e6'}" stroke-width="8"/>`),
    kontrolka: () => c(17, '#2b2d30'), hodiny: () => `<rect x="${x - 34}" y="${y - 20}" width="68" height="40" rx="6" fill="#fff" ${S}/><circle cx="${x - 14}" cy="${y}" r="13" fill="#2b2d30"/><circle cx="${x + 16}" cy="${y}" r="9" fill="#dfe3e6" ${S}/>`,
    oranz: () => r(40, 28, '#f0702c'), pumpa: () => r(46, 32, '#2b2d30', 8) + `<rect x="${x + 4}" y="${y - 14}" width="13" height="28" fill="#c8202f"/>`,
    kabel: () => r(30, 32, '#2b2d30') + `<path d="M${x + 2} ${y - 11}l-8 13h6l-3 9 9-13h-6z" fill="#ffd21f"/>`,
    panel: () => r(76, 42, '#e4e0d4') + `<rect x="${x - 17}" y="${y - 13}" width="34" height="18" fill="#2b2d30"/>`,
    vypinac: () => r(28, 18, '#2b2d30') + `<line x1="${x + 4}" y1="${y}" x2="${x + 10}" y2="${y}" stroke="#fff" stroke-width="2"/><circle cx="${x - 6}" cy="${y}" r="3" fill="none" stroke="#fff" stroke-width="2"/><text x="${x + (p.id === 'I4' ? -23 : 23)}" y="${y + 6}" text-anchor="middle" style="font:700 17px sans-serif;fill:#1b1414">Z</text>`,
    jistic: () => r(46, 46, '#e9e4cb') + `<rect x="${x - 8}" y="${y - 12}" width="14" height="22" fill="#2b2d30"/>`,
    detektor: () => r(44, 48, '#fff', 9) + `<rect x="${x - 12}" y="${y - 14}" width="22" height="11" fill="#2b2d30"/><circle cx="${x}" cy="${y + 9}" r="6" fill="#c9ccd0"/>`,
    konektor: () => r(22, 30, '#2b2d30'), cerveny: () => r(12, 20, '#d81f30'),
    expanzka: () => '', regulator: () => '', nic: () => ''
  }[p.sym]();
}
const stitek = (p, hotovo) => { const x = p.x + p.b[0], y = p.y + p.b[1], w = p.id.length > 2 ? 48 : 40; return `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="15" fill="${hotovo ? '#12633f' : '#fff'}" stroke="#1d2126" stroke-width="2.5"/><text x="${x}" y="${y + 7}" font-size="21" font-weight="700" text-anchor="middle" fill="${hotovo ? '#fff' : '#1d2126'}">${esc(p.id)}</text>`; };
const bbox = k => { const n = (SEKTORY[k].p + ' ' + (SEKTORY[k].p2 || '')).trim().split(/[ ,]+/).map(Number), xs = n.filter((_, i) => i % 2 < 1), ys = n.filter((_, i) => i % 2), a = Math.min(...xs) - 14, b = Math.min(...ys) - 14; return [a, b, Math.max(...xs) + 14 - a, Math.max(...ys) + 14 - b]; };
const CELEK = [-90, 0, 2190, 1525];
if (typeof module !== 'undefined') module.exports = { SEKTORY, PRVKY, DOTAZY, PREPNUTI, POSTUPY, VYKLAD, kresba, stitek, bbox, CELEK, esc };
