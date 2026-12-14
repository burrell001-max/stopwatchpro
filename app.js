/* ============================================================
   STOPWATCHPRO — app.js
   Single-file vanilla-JS app: router + 9 timer tools + i18n +
   theming + localStorage persistence. No build step required.
   ============================================================ */
(function(){
"use strict";

/* ---------------------------------------------------------
   1. I18N
--------------------------------------------------------- */
const I18N = {
  en:{ brand:"StopwatchPro",
    sponsor_tag:"Sponsored",
    sponsor_title:"Get instant video explanations to any question with splain",
    sponsor_body:"Ask a question or paste your own text, and splain turns it into a narrated explainer video with slides in seconds. It works in your browser, narrates in 30+ languages, and a free account starts with 10 minutes of video.",
    sponsor_cta:"Make a video with splain",
    btn_close:"Close",
    lbl_dark_mode:"Dark mode",
    btn_toggle_dark:"Toggle dark mode",
    lbl_settings:"Settings",
    lbl_colors_a11y:"Colors & accessibility",
    lbl_countdown_unit:"Countdown unit",
    lbl_countdown_amount:"Countdown amount",
    lbl_step_duration:"Step duration in seconds",
    lbl_alarm_sound:"Alarm sound",
    lbl_tempo_bpm:"Tempo, beats per minute",
    card_sw_sub:"Millisecond-accurate timing with unlimited laps.",
    card_cd_sub:"Any duration from 1 second to multiple years.",
    card_go:"Open tool →",
    card_open:"Open {tool}",
    seo_big_title:"Built for big screens",
    seo_big_body:"Every tool has a true full-screen mode with oversized digits — perfect for classrooms, gyms, conference rooms and stage presentations.",
    seo_everywhere_title:"Works everywhere",
    seo_everywhere_body:"Runs entirely in your browser on desktop, tablet or mobile. No installs, no accounts, fast to load.",
    seo_saved_title:"Your timers, saved locally",
    seo_saved_body:"Countdowns, interval routines and alarms save to your device automatically, ready whenever you come back.",
    nav_home:"Home", nav_stopwatch:"Stopwatch", nav_countdown:"Countdown",
    nav_splits:"Split Timer", nav_interval:"Interval", nav_clock:"Clock",
    nav_alarm:"Alarm", nav_metronome:"Metronome", nav_chess:"Chess Clock", nav_tally:"Tally Counter", nav_lap:"Lap Timer", nav_pomodoro:"Pomodoro Timer", nav_exam:"Exam Timer",
    nav_faq:"FAQ", nav_about:"About", nav_privacy:"Privacy", nav_contact:"Contact",
    nav_all_tools:"All Tools", menu_timers:"Timers", menu_clocks:"Clocks", menu_utilities:"Utilities",
    hero_eyebrow:"Free · No sign-up · Works offline",
    hero_title:"Free Online Stopwatch, Countdown Timer & Interval Timer",
    hero_sub:"Every timer tool you need, in one clean place: stopwatch, countdown, intervals, alarms and more — fast, distraction-free, and built for presentations, workouts, classrooms and meetings.",
    quick_access:"Quick access",
    start:"Start", stop:"Stop", pause:"Pause", resume:"Resume", reset:"Reset", lap:"Lap", split:"Split",
    fullscreen:"Full screen", exit_fullscreen:"Exit full screen",
    copy:"Copy results", save:"Save", edit:"Edit", delete:"Delete", load:"Load", cancel:"Cancel",
    ready:"ready", running:"running", paused:"paused",
    settings_title:"Appearance & Accessibility", lbl_bg:"Background", lbl_text:"Timer Text", lbl_accent:"Accent",
    lbl_largetext:"Large text mode", lbl_contrast:"High contrast mode", btn_save:"Save",
    ad_placeholder:"Advertisement — placeholder (activates after AdSense approval)",
    shortcuts:"Shortcuts", sc_fullscreen:"full screen", sc_start:"start/stop", sc_lap:"lap/split", sc_reset:"reset",
    empty_saved:"Nothing saved yet.", name_placeholder:"Name this timer…", add_step:"Add step",
    step_name:"Step name", step_seconds:"Seconds", routine_name:"Routine name…",
    countdown_units_s:"Seconds", countdown_units_m:"Minutes", countdown_units_h:"Hours",
    countdown_units_d:"Days", countdown_units_w:"Weeks", countdown_units_mo:"Months", countdown_units_y:"Years",
    alarm_add:"Add alarm", alarm_time:"Time", alarm_label:"Label", alarm_sound:"Sound", preview:"Preview", test:"Test",
    until_next:"Next alarm in", no_alarms:"No alarms set.", chess_p1:"Player 1", chess_p2:"Player 2",
    chess_minutes:"Minutes per side", chess_start:"Start game", tap_to_switch:"Tap your side after each move",
    metronome_tap:"Tap tempo", bpm:"BPM", tally_reset:"Reset",
    help_sw_title:"How to use the stopwatch",
    help_sw_body:"Press Start to begin timing. Record a lap at any moment to log an entry — each shows its own duration and the running total. Your best and worst entries are highlighted automatically. Use full screen for gyms, classrooms or stage timing.",
    help_split_title:"How to use the split timer",
    help_split_body:"Press Start to begin timing. Record a split at any moment to log an entry — each shows its own duration and the running total. Your best and worst entries are highlighted automatically. Use full screen for gyms, classrooms or stage timing.",
    help_cd_title:"About the countdown timer",
    help_cd_body:"Set any duration from a single second up to multiple years — pick a unit, enter a number, hit Set, then Start. Save named countdowns for recurring events or deadlines; they'll be here next time you visit.",
    help_iv_title:"Build a routine",
    nav_speech:"Speech Timer", nav_reaction:"Reaction Test", nav_hours:"Work Hours",
    nav_datecount:"Date Countdown", nav_breathe:"Breathing Timer", nav_blog:"Blog", nav_guides:"Guides", menu_learn:"Learn", nav_terms:"Terms", nav_how_to_use:"How to Use", footer_tools:"Timer tools:",
    st_ready:"Ready — press Start", st_green:"Green — keep going", st_amber:"Amber — wrap up", st_red:"Red — stop",
    st_target:"Speaking time (minutes)", st_warn:"Amber warning (minutes before the end)",
    st_lamp_green:"Green light", st_lamp_amber:"Amber light", st_lamp_red:"Red light",
    rt_ready:"Press Start, then click the panel as soon as it turns green.", rt_wait:"Wait for green…",
    rt_go:"Click!", rt_early:"Too soon — wait for green.", rt_last:"Last", rt_best:"Best",
    rt_avg:"Average", rt_round:"Round", rt_done:"Set complete — press Start for five more.", rt_ms:"ms",
    wh_start:"Start time", wh_end:"End time", wh_break:"Unpaid break (minutes)",
    wh_rate:"Hourly rate (optional)", wh_total:"Total time", wh_decimal:"Decimal hours",
    wh_pay:"Estimated pay", wh_calc:"Calculate", wh_invalid:"Enter a start and an end time.",
    dc_date:"Target date", dc_time:"Time (optional)", dc_set:"Set countdown", dc_clear:"Clear",
    dc_days:"Days", dc_hours:"Hours", dc_minutes:"Minutes", dc_seconds:"Seconds",
    dc_past:"Time since target", dc_none:"Choose a date to start the countdown.",
    br_inhale:"Inhale", br_hold_in:"Hold", br_exhale:"Exhale", br_hold_out:"Hold",
    br_cycle:"Cycles completed", br_pace:"Phase length (seconds)", br_start:"Start breathing",
    br_in:"Inhale (s)", br_hi:"Hold in (s)", br_out:"Exhale (s)", br_ho:"Hold out (s)",
    blog_home_title:"From the blog",
    blog_home_1:"The two-minute rule for starting avoided work",
    blog_home_2:"Timeboxing your day with a timer",
    blog_home_3:"How to run a meeting that ends on time",
    blog_home_4:"Why your timer drifts, and how to time accurately",
  },
  es:{ brand:"StopwatchPro",
    hero_eyebrow:"Gratis · Sin registro · Funciona sin conexión",
    hero_title:"Todas las herramientas de cronometraje que necesitas, en un solo lugar.",
    hero_sub:"Cronómetro, cuenta atrás, intervalos, alarmas y más — rápido, sin distracciones, ideal para presentaciones, entrenamientos, clases y reuniones.",
    quick_access:"Acceso rápido",
    start:"Iniciar", stop:"Detener", pause:"Pausar", resume:"Reanudar", reset:"Reiniciar", lap:"Vuelta", split:"Parcial",
    fullscreen:"Pantalla completa", exit_fullscreen:"Salir de pantalla completa",
    copy:"Copiar resultados", save:"Guardar", edit:"Editar", delete:"Eliminar", load:"Cargar", cancel:"Cancelar",
    ready:"listo", running:"en marcha", paused:"pausado",
    settings_title:"Apariencia y accesibilidad", lbl_bg:"Fondo", lbl_text:"Texto del temporizador", lbl_accent:"Acento",
    lbl_largetext:"Texto grande", lbl_contrast:"Alto contraste", btn_save:"Guardar",
    ad_placeholder:"Anuncio — marcador de posición (se activa tras la aprobación de AdSense)",
    shortcuts:"Atajos", sc_fullscreen:"pantalla completa", sc_start:"iniciar/detener", sc_lap:"vuelta/parcial", sc_reset:"reiniciar",
    empty_saved:"Nada guardado todavía.", name_placeholder:"Nombra este temporizador…", add_step:"Añadir paso",
    step_name:"Nombre del paso", step_seconds:"Segundos", routine_name:"Nombre de la rutina…",
    countdown_units_s:"Segundos", countdown_units_m:"Minutos", countdown_units_h:"Horas",
    countdown_units_d:"Días", countdown_units_w:"Semanas", countdown_units_mo:"Meses", countdown_units_y:"Años",
    alarm_add:"Añadir alarma", alarm_time:"Hora", alarm_label:"Etiqueta", alarm_sound:"Sonido", preview:"Vista previa", test:"Probar",
    until_next:"Próxima alarma en", no_alarms:"Sin alarmas configuradas.", chess_p1:"Jugador 1", chess_p2:"Jugador 2",
    chess_minutes:"Minutos por jugador", chess_start:"Iniciar partida", tap_to_switch:"Toca tu lado después de cada jugada",
    metronome_tap:"Marcar tempo", bpm:"BPM", tally_reset:"Reiniciar",
  },
  fr:{ brand:"StopwatchPro",
    hero_eyebrow:"Gratuit · Sans inscription · Fonctionne hors ligne",
    hero_title:"Tous les outils de chronométrage dont vous avez besoin, au même endroit.",
    hero_sub:"Chronomètre, compte à rebours, intervalles, alarmes et plus — rapide, sans distraction, idéal pour présentations, entraînements, cours et réunions.",
    quick_access:"Accès rapide",
    start:"Démarrer", stop:"Arrêter", pause:"Pause", resume:"Reprendre", reset:"Réinitialiser", lap:"Tour", split:"Intermédiaire",
    fullscreen:"Plein écran", exit_fullscreen:"Quitter le plein écran",
    copy:"Copier les résultats", save:"Enregistrer", edit:"Modifier", delete:"Supprimer", load:"Charger", cancel:"Annuler",
    ready:"prêt", running:"en cours", paused:"en pause",
    settings_title:"Apparence et accessibilité", lbl_bg:"Fond", lbl_text:"Texte du minuteur", lbl_accent:"Accent",
    lbl_largetext:"Texte agrandi", lbl_contrast:"Contraste élevé", btn_save:"Enregistrer",
    ad_placeholder:"Publicité — emplacement réservé (activé après approbation AdSense)",
    shortcuts:"Raccourcis", sc_fullscreen:"plein écran", sc_start:"démarrer/arrêter", sc_lap:"tour/intermédiaire", sc_reset:"réinitialiser",
    empty_saved:"Rien d'enregistré pour le moment.", name_placeholder:"Nommez ce minuteur…", add_step:"Ajouter une étape",
    step_name:"Nom de l'étape", step_seconds:"Secondes", routine_name:"Nom de la routine…",
    countdown_units_s:"Secondes", countdown_units_m:"Minutes", countdown_units_h:"Heures",
    countdown_units_d:"Jours", countdown_units_w:"Semaines", countdown_units_mo:"Mois", countdown_units_y:"Années",
    alarm_add:"Ajouter une alarme", alarm_time:"Heure", alarm_label:"Libellé", alarm_sound:"Son", preview:"Aperçu", test:"Tester",
    until_next:"Prochaine alarme dans", no_alarms:"Aucune alarme définie.", chess_p1:"Joueur 1", chess_p2:"Joueur 2",
    chess_minutes:"Minutes par joueur", chess_start:"Démarrer la partie", tap_to_switch:"Touchez votre côté après chaque coup",
    metronome_tap:"Tempo au tap", bpm:"BPM", tally_reset:"Réinitialiser",
  },
  de:{ brand:"StopwatchPro",
    hero_eyebrow:"Kostenlos · Keine Anmeldung · Funktioniert offline",
    hero_title:"Alle Timer-Tools, die Sie brauchen, an einem Ort.",
    hero_sub:"Stoppuhr, Countdown, Intervalle, Wecker und mehr — schnell, ablenkungsfrei, ideal für Präsentationen, Training, Unterricht und Meetings.",
    quick_access:"Schnellzugriff",
    start:"Start", stop:"Stopp", pause:"Pause", resume:"Fortsetzen", reset:"Zurücksetzen", lap:"Runde", split:"Zwischenzeit",
    fullscreen:"Vollbild", exit_fullscreen:"Vollbild beenden",
    copy:"Ergebnisse kopieren", save:"Speichern", edit:"Bearbeiten", delete:"Löschen", load:"Laden", cancel:"Abbrechen",
    ready:"bereit", running:"läuft", paused:"pausiert",
    settings_title:"Darstellung & Barrierefreiheit", lbl_bg:"Hintergrund", lbl_text:"Timer-Text", lbl_accent:"Akzent",
    lbl_largetext:"Große Schrift", lbl_contrast:"Hoher Kontrast", btn_save:"Speichern",
    ad_placeholder:"Werbung — Platzhalter (aktiviert nach AdSense-Freigabe)",
    shortcuts:"Tastenkürzel", sc_fullscreen:"Vollbild", sc_start:"Start/Stopp", sc_lap:"Runde/Zwischenzeit", sc_reset:"Zurücksetzen",
    empty_saved:"Noch nichts gespeichert.", name_placeholder:"Timer benennen…", add_step:"Schritt hinzufügen",
    step_name:"Schrittname", step_seconds:"Sekunden", routine_name:"Name der Routine…",
    countdown_units_s:"Sekunden", countdown_units_m:"Minuten", countdown_units_h:"Stunden",
    countdown_units_d:"Tage", countdown_units_w:"Wochen", countdown_units_mo:"Monate", countdown_units_y:"Jahre",
    alarm_add:"Alarm hinzufügen", alarm_time:"Uhrzeit", alarm_label:"Bezeichnung", alarm_sound:"Ton", preview:"Vorhören", test:"Testen",
    until_next:"Nächster Alarm in", no_alarms:"Keine Alarme eingestellt.", chess_p1:"Spieler 1", chess_p2:"Spieler 2",
    chess_minutes:"Minuten pro Spieler", chess_start:"Spiel starten", tap_to_switch:"Nach jedem Zug Ihre Seite antippen",
    metronome_tap:"Tempo tippen", bpm:"BPM", tally_reset:"Zurücksetzen",
  },
  nl:{ brand:"StopwatchPro", hero_eyebrow:"Gratis · Geen aanmelding · Werkt offline", hero_title:"Gratis online stopwatch, countdown-timer en intervaltimer", hero_sub:"Alle timertools die u nodig heeft, op één overzichtelijke plek: stopwatch, aftellen, intervallen, alarmen en meer — snel, zonder afleiding en gebouwd voor presentaties, trainingen, klaslokalen en vergaderingen.", quick_access:"Snelle toegang", start:"Begin", stop:"Stop", pause:"Pauze", resume:"Cv", reset:"Opnieuw instellen", lap:"Ronde", split:"Splitsen", fullscreen:"Volledig scherm", exit_fullscreen:"Sluit het volledige scherm af", copy:"Kopieer resultaten", save:"Redden", edit:"Bewerking", delete:"Verwijderen", load:"Laden", cancel:"Annuleren", ready:"gereed", running:"lopende", paused:"gepauzeerd", settings_title:"Uiterlijk en toegankelijkheid", lbl_bg:"Achtergrond", lbl_text:"Timertekst", lbl_accent:"Accent", lbl_largetext:"Grote tekstmodus", lbl_contrast:"Hoog contrastmodus", btn_save:"Redden", ad_placeholder:"Advertentie — tijdelijke aanduiding (wordt geactiveerd na goedkeuring door AdSense)", shortcuts:"Snelkoppelingen", sc_fullscreen:"volledig scherm", sc_start:"start/stop", sc_lap:"ronde/splitsing", sc_reset:"reset", empty_saved:"Nog niets opgeslagen.", name_placeholder:"Noem deze timer...", add_step:"Stap toevoegen", step_name:"Naam van stap", step_seconds:"Seconden", routine_name:"Routinenaam…", countdown_units_s:"Seconden", countdown_units_m:"Notulen", countdown_units_h:"Uur", countdown_units_d:"Dagen", countdown_units_w:"Weken", countdown_units_mo:"Maanden", countdown_units_y:"Jaren", alarm_add:"Alarm toevoegen", alarm_time:"Tijd", alarm_label:"Label", alarm_sound:"Geluid", preview:"Voorbeeld", test:"Test", until_next:"Volgende alarm binnen", no_alarms:"Geen alarmen ingesteld.", chess_p1:"Speler 1", chess_p2:"Speler 2", chess_minutes:"Minuten per kant", chess_start:"Spel starten", tap_to_switch:"Tik na elke beweging op uw zij", metronome_tap:"Tik op tempo", bpm:"BPM", tally_reset:"Opnieuw instellen", help_sw_title:"Hoe de stopwatch te gebruiken", help_sw_body:"Druk op Start om de timing te starten. Neem op elk moment een ronde op om iets vast te leggen; elke ronde toont zijn eigen duur en het lopende totaal. Uw beste en slechtste inzendingen worden automatisch gemarkeerd. Gebruik volledig scherm voor sportscholen, klaslokalen of podiumtiming.", help_split_title:"Hoe de splittimer te gebruiken", help_split_body:"Druk op Start om de timing te starten. Neem op elk moment een tussentijd op om een ​​item vast te leggen; elk toont zijn eigen duur en het lopende totaal. Uw beste en slechtste inzendingen worden automatisch gemarkeerd. Gebruik volledig scherm voor sportscholen, klaslokalen of podiumtiming.", help_cd_title:"Over de afteltimer", help_cd_body:"Stel een duur in van één seconde tot meerdere jaren: kies een eenheid, voer een getal in, druk op Set en vervolgens op Start. Bewaar benoemde aftellingen voor terugkerende evenementen of deadlines; de volgende keer dat u op bezoek komt, zijn ze er weer.", help_iv_title:"Bouw een routine op", st_ready:"Klaar — druk op Start", st_green:"Groen — doorgaan", st_amber:"Amber — afronden", st_red:"Rood — stop", st_target:"Spreektijd (minuten)", st_warn:"Amber waarschuwing (minuten voor het einde)", st_lamp_green:"Groen licht", st_lamp_amber:"Amberkleurig licht", st_lamp_red:"Rood licht", rt_ready:"Druk op Start en klik vervolgens op het paneel zodra het groen wordt.", rt_wait:"Wacht op groen…", rt_go:"Klik!", rt_early:"Te vroeg — wacht op groen.", rt_last:"Laat", rt_best:"Beste", rt_avg:"Gemiddeld", rt_round:"Ronde", rt_done:"Instelling voltooid — druk op Start voor nog eens vijf.", rt_ms:"ms", wh_start:"Starttijd", wh_end:"Eindtijd", wh_break:"Onbetaalde pauze (minuten)", wh_rate:"Uurtarief (optioneel)", wh_total:"Totale tijd", wh_decimal:"Decimale uren", wh_pay:"Geschat loon", wh_calc:"Bereken", wh_invalid:"Voer een begin- en eindtijd in.", dc_date:"Doeldatum", dc_time:"Tijd (optioneel)", dc_set:"Stel aftelling in", dc_clear:"Wissen", dc_days:"Dagen", dc_hours:"Uur", dc_minutes:"Notulen", dc_seconds:"Seconden", dc_past:"Tijd sinds het doel", dc_none:"Kies een datum om de aftelling te starten.", br_inhale:"Inademen", br_hold_in:"Vasthouden", br_exhale:"Uitademen", br_hold_out:"Vasthouden", br_cycle:"Voltooide cycli", br_pace:"Faselengte (seconden)", br_start:"Begin met ademen", br_in:"Inademen(s)", br_hi:"Inhouden (s)", br_out:"Uitademen (s)", br_ho:"Uithouden (s)", blog_home_title:"Van de blog", blog_home_1:"De regel van twee minuten om starten werk te vermijden", blog_home_2:"Timeboxing je dag met een timer", blog_home_3:"Hoe organiseer je een vergadering die op tijd eindigt", blog_home_4:"Waarom je timer afwijkt, en hoe je nauwkeurig kunt timen" },

  pt:{ brand:"StopwatchPro", hero_eyebrow:"Gratuito · Sem inscrição · Funciona off-line", hero_title:"Cronômetro online gratuito, cronômetro de contagem regressiva e cronômetro de intervalo", hero_sub:"Todas as ferramentas de cronômetro que você precisa, em um só lugar: cronômetro, contagem regressiva, intervalos, alarmes e muito mais — rápido, sem distrações e desenvolvido para apresentações, treinos, salas de aula e reuniões.", quick_access:"Acesso rápido", start:"Começar", stop:"Parar", pause:"Pausa", resume:"Retomar", reset:"Reiniciar", lap:"Colo", split:"Dividir", fullscreen:"Tela cheia", exit_fullscreen:"Sair da tela inteira", copy:"Copiar resultados", save:"Salvar", edit:"Editar", delete:"Excluir", load:"Carregar", cancel:"Cancelar", ready:"preparar", running:"correndo", paused:"pausado", settings_title:"Aparência e acessibilidade", lbl_bg:"Fundo", lbl_text:"Texto do temporizador", lbl_accent:"Sotaque", lbl_largetext:"Modo de texto grande", lbl_contrast:"Modo de alto contraste", btn_save:"Salvar", ad_placeholder:"Anúncio — espaço reservado (ativado após a aprovação do AdSense)", shortcuts:"Atalhos", sc_fullscreen:"tela cheia", sc_start:"iniciar/parar", sc_lap:"volta/repartição", sc_reset:"reiniciar", empty_saved:"Nada salvo ainda.", name_placeholder:"Dê um nome a este cronômetro…", add_step:"Adicionar etapa", step_name:"Nome da etapa", step_seconds:"Segundos", routine_name:"Nome da rotina…", countdown_units_s:"Segundos", countdown_units_m:"Minutos", countdown_units_h:"Horas", countdown_units_d:"Dias", countdown_units_w:"Semanas", countdown_units_mo:"Meses", countdown_units_y:"Anos", alarm_add:"Adicionar alarme", alarm_time:"Tempo", alarm_label:"Rótulo", alarm_sound:"Som", preview:"Visualização", test:"Teste", until_next:"Próximo alarme em", no_alarms:"Nenhum alarme definido.", chess_p1:"Jogador 1", chess_p2:"Jogador 2", chess_minutes:"Minutos por lado", chess_start:"Iniciar jogo", tap_to_switch:"Toque no seu lado após cada movimento", metronome_tap:"Toque no ritmo", bpm:"BPM", tally_reset:"Reiniciar", help_sw_title:"Como usar o cronômetro", help_sw_body:"Pressione Iniciar para começar a cronometrar. Grave uma volta a qualquer momento para registrar uma entrada — cada uma mostra sua própria duração e o total da corrida. Suas melhores e piores entradas são destacadas automaticamente. Use tela inteira para academias, salas de aula ou cronometragem de palco.", help_split_title:"Como usar o temporizador dividido", help_split_body:"Pressione Iniciar para começar a cronometrar. Grave uma divisão a qualquer momento para registrar uma entrada — cada uma mostra sua própria duração e o total acumulado. Suas melhores e piores entradas são destacadas automaticamente. Use tela inteira para academias, salas de aula ou cronometragem de palco.", help_cd_title:"Sobre o cronômetro de contagem regressiva", help_cd_body:"Defina qualquer duração de um único segundo a vários anos – escolha uma unidade, insira um número, pressione Definir e depois Iniciar. Salve contagens regressivas nomeadas para eventos ou prazos recorrentes; eles estarão aqui na próxima vez que você visitar.", help_iv_title:"Construa uma rotina", st_ready:"Pronto — pressione Iniciar", st_green:"Verde — continue", st_amber:"Âmbar — termine", st_red:"Vermelho — pare", st_target:"Tempo de fala (minutos)", st_warn:"Aviso âmbar (minutos antes do fim)", st_lamp_green:"Luz verde", st_lamp_amber:"Luz âmbar", st_lamp_red:"Luz vermelha", rt_ready:"Pressione Iniciar, então clique no painel assim que ele ficar verde.", rt_wait:"Espere pelo verde…", rt_go:"Clique!", rt_early:"Muito cedo — espere pelo verde.", rt_last:"Último", rt_best:"Melhor", rt_avg:"Média", rt_round:"Rodada", rt_done:"Definição concluída — pressione Iniciar para mais cinco.", rt_ms:"ms", wh_start:"Hora de início", wh_end:"Hora de término", wh_break:"Pausa não remunerada (minutos)", wh_rate:"Taxa por hora (opcional)", wh_total:"Tempo total", wh_decimal:"Horas decimais", wh_pay:"Pagamento estimado", wh_calc:"Calcular", wh_invalid:"Digite uma hora de início e uma hora de término.", dc_date:"Data alvo", dc_time:"Tempo (opcional)", dc_set:"Definir contagem regressiva", dc_clear:"Limpar", dc_days:"Dias", dc_hours:"Horas", dc_minutes:"Minutos", dc_seconds:"Segundos", dc_past:"Tempo desde o alvo", dc_none:"Escolha uma data para iniciar a contagem regressiva.", br_inhale:"Inspire", br_hold_in:"Manter", br_exhale:"Expire", br_hold_out:"Manter", br_cycle:"Ciclos concluídos", br_pace:"Duração da fase (segundos)", br_start:"Comece a respirar", br_in:"Inspire (s)", br_hi:"Manter pressionado (s)", br_out:"Expire (s)", br_ho:"Manter para fora (s)", blog_home_title:"Do blog", blog_home_1:"A regra de dois minutos para evitar iniciar o trabalho", blog_home_2:"Timeboxing do seu dia com um temporizador", blog_home_3:"Como conduzir uma reunião que termina no horário", blog_home_4:"Por que seu temporizador se atrasa e como cronometrar com precisão" },
  it:{ brand:"StopwatchPro", hero_eyebrow:"Gratuito · Nessuna registrazione · Funziona offline", hero_title:"Cronometro online gratuito, timer per il conto alla rovescia e timer a intervalli", hero_sub:"Tutti gli strumenti timer di cui hai bisogno, in un unico posto pulito: cronometro, conto alla rovescia, intervalli, sveglie e altro ancora: veloce, senza distrazioni e progettato per presentazioni, allenamenti, aule e riunioni.", quick_access:"Accesso rapido", start:"Inizio", stop:"Fermare", pause:"Pausa", resume:"Riprendere", reset:"Reset", lap:"Giro", split:"Diviso", fullscreen:"A schermo intero", exit_fullscreen:"Esci dallo schermo intero", copy:"Copia i risultati", save:"Salva", edit:"Modificare", delete:"Eliminare", load:"Carico", cancel:"Cancellare", ready:"pronto", running:"corsa", paused:"in pausa", settings_title:"Aspetto e accessibilità", lbl_bg:"Sfondo", lbl_text:"Testo del timer", lbl_accent:"Accento", lbl_largetext:"Modalità testo grande", lbl_contrast:"Modalità ad alto contrasto", btn_save:"Salva", ad_placeholder:"Pubblicità: segnaposto (si attiva dopo l'approvazione di AdSense)", shortcuts:"Scorciatoie", sc_fullscreen:"a schermo intero", sc_start:"avviare/interrompere", sc_lap:"giro/parziale", sc_reset:"reset", empty_saved:"Niente ancora salvato.", name_placeholder:"Assegna un nome a questo timer...", add_step:"Aggiungi passaggio", step_name:"Nome del passaggio", step_seconds:"Secondi", routine_name:"Nome della routine...", countdown_units_s:"Secondi", countdown_units_m:"Minuti", countdown_units_h:"Ore", countdown_units_d:"Giorni", countdown_units_w:"Settimane", countdown_units_mo:"Mesi", countdown_units_y:"Anni", alarm_add:"Aggiungi allarme", alarm_time:"Tempo", alarm_label:"Etichetta", alarm_sound:"Suono", preview:"Anteprima", test:"Test", until_next:"Prossimo allarme in arrivo", no_alarms:"Nessun allarme impostato.", chess_p1:"Giocatore 1", chess_p2:"Giocatore 2", chess_minutes:"Minuti per lato", chess_start:"Inizia il gioco", tap_to_switch:"Tocca il tuo fianco dopo ogni mossa", metronome_tap:"Tocca il tempo", bpm:"BPM", tally_reset:"Reset", help_sw_title:"Come utilizzare il cronometro", help_sw_body:"Premere Start per iniziare il cronometraggio. Registra un giro in qualsiasi momento per registrare una voce: ciascuno mostra la propria durata e il totale parziale. Le tue voci migliori e peggiori vengono evidenziate automaticamente. Utilizza lo schermo intero per palestre, aule o cronometraggio sul palco.", help_split_title:"Come utilizzare il timer diviso", help_split_body:"Premere Start per iniziare il cronometraggio. Registra un tempo parziale in qualsiasi momento per registrare una voce: ciascuno mostra la propria durata e il totale parziale. Le tue voci migliori e peggiori vengono evidenziate automaticamente. Utilizza lo schermo intero per palestre, aule o cronometraggio sul palco.", help_cd_title:"Informazioni sul timer per il conto alla rovescia", help_cd_body:"Imposta qualsiasi durata da un singolo secondo fino a più anni: scegli un'unità, inserisci un numero, premi Imposta, quindi Avvia. Salva i conti alla rovescia con nome per eventi o scadenze ricorrenti; saranno qui la prossima volta che visiterai.", help_iv_title:"Costruisci una routine", st_ready:"Pronto — premi Avvia", st_green:"Verde — continua", st_amber:"Ambra — concludi", st_red:"Rosso — fermati", st_target:"Tempo di parola (minuti)", st_warn:"Avviso ambrato (minuti prima della fine)", st_lamp_green:"Luce verde", st_lamp_amber:"Luce ambrata", st_lamp_red:"Luce rossa", rt_ready:"Premi Start, poi clicca il pannello appena diventa verde.", rt_wait:"Aspetta il verde…", rt_go:"Clicca!", rt_early:"Troppo presto — aspetta il verde.", rt_last:"Ultimo", rt_best:"Migliore", rt_avg:"Media", rt_round:"Giro", rt_done:"Impostazione completata — premi Start per altri cinque minuti.", rt_ms:"ms", wh_start:"Orario di inizio", wh_end:"Ora di fine", wh_break:"Pausa non retribuita (minuti)", wh_rate:"Tariffa oraria (opzionale)", wh_total:"Tempo totale", wh_decimal:"Ore decimali", wh_pay:"Retribuzione stimata", wh_calc:"Calcola", wh_invalid:"Inserisci un orario di inizio e un orario di fine.", dc_date:"Data obiettivo", dc_time:"Tempo (opzionale)", dc_set:"Imposta conto alla rovescia", dc_clear:"Cancella", dc_days:"Giorni", dc_hours:"Ore", dc_minutes:"Minuti", dc_seconds:"Secondi", dc_past:"Tempo trascorso dal target", dc_none:"Scegli una data per iniziare il conto alla rovescia.", br_inhale:"Inspira", br_hold_in:"Tieni premuto", br_exhale:"Espira", br_hold_out:"Tieni premuto", br_cycle:"Cicli completati", br_pace:"Lunghezza della fase (secondi)", br_start:"Inizia a respirare", br_in:"Inspira (s)", br_hi:"Tieni premuto in (s)", br_out:"Espira (s)", br_ho:"Tieni premuto fuori (s)", blog_home_title:"Dal blog", blog_home_1:"La regola dei due minuti per evitare il lavoro", blog_home_2:"Timeboxing della tua giornata con un timer", blog_home_3:"Come condurre una riunione che finisca in orario", blog_home_4:"Perché il tuo timer deriva e come cronometrarlo con precisione" },
  ja:{ brand:"StopwatchPro", hero_eyebrow:"無料・サインアップ不要・オフラインでも使用可能", hero_title:"無料オンラインストップウォッチ、カウントダウンタイマー＆インターバルタイマー", hero_sub:"必要なすべてのタイマーツールを、ここひとつにまとめました：ストップウォッチ、カウントダウン、インターバル、アラームなど — 迅速で、気が散らず、プレゼンテーション、トレーニング、教室、会議のために作られています。", quick_access:"クイックアクセス", start:"開始", stop:"停止", pause:"一時停止", resume:"再開", reset:"リセット", lap:"ラップ", split:"スプリット", fullscreen:"フルスクリーン", exit_fullscreen:"全画面を終了", copy:"結果をコピー", save:"保存", edit:"編集", delete:"削除", load:"ロード", cancel:"キャンセル", ready:"準備完了", running:"実行中", paused:"一時停止", settings_title:"外観とアクセシビリティ", lbl_bg:"背景", lbl_text:"タイマーテキスト", lbl_accent:"アクセント", lbl_largetext:"大きな文字モード", lbl_contrast:"高コントラストモード", btn_save:"保存", ad_placeholder:"広告 — プレースホルダー（AdSense承認後に有効化）", shortcuts:"ショートカット", sc_fullscreen:"全画面", sc_start:"開始/停止", sc_lap:"周回/分割", sc_reset:"リセット", empty_saved:"まだ何も保存されていません。", name_placeholder:"このタイマーに名前を付けます…", add_step:"ステップを追加", step_name:"ステップ名", step_seconds:"秒", routine_name:"ルーチン名…", countdown_units_s:"秒", countdown_units_m:"分", countdown_units_h:"時間", countdown_units_d:"日数", countdown_units_w:"週間", countdown_units_mo:"月", countdown_units_y:"年数", alarm_add:"アラームを追加", alarm_time:"時間", alarm_label:"ラベル", alarm_sound:"音", preview:"プレビュー", test:"テスト", until_next:"次のアラームまで", no_alarms:"アラームは設定されていません。", chess_p1:"プレイヤー1", chess_p2:"プレイヤー2", chess_minutes:"片面あたりの分数", chess_start:"ゲーム開始", tap_to_switch:"各動作の後に自分の側をタップしてください", metronome_tap:"タップテンポ", bpm:"BPM", tally_reset:"リセット", help_sw_title:"ストップウォッチの使い方", help_sw_body:"タイミングを開始するにはスタートを押します。エントリを記録するためにいつでもラップを記録できます — それぞれのラップは自身の所要時間と合計時間を表示します。最良と最悪のエントリは自動的にハイライトされます。ジム、教室、舞台でのタイミングには全画面表示を使用してください。", help_split_title:"スプリットタイマーの使い方", help_split_body:"タイミングを開始するにはスタートを押します。エントリを記録するためにいつでもスプリットを記録できます — それぞれのスプリットは自身の所要時間と合計時間を表示します。最良と最悪のエントリは自動的にハイライトされます。ジム、教室、舞台でのタイミングには全画面表示を使用してください。", help_cd_title:"カウントダウンタイマーについて", help_cd_body:"1秒から数年までの任意の期間を設定できます — 単位を選び、数字を入力して、設定を押し、その後スタートを押します。繰り返しのイベントや締め切りのために名前付きカウントダウンを保存できます；次回訪問時にもここに表示されます。", help_iv_title:"ルーティンを作成する", st_ready:"準備完了 — スタートを押す", st_green:"グリーン — 続けて", st_amber:"アンバー — まとめ", st_red:"赤 — 停止", st_target:"発話時間（分）", st_warn:"終了前の警告（残り数分）", st_lamp_green:"グリーンライト", st_lamp_amber:"アンバーライト", st_lamp_red:"赤いライト", rt_ready:"スタートを押し、パネルが緑に変わったらすぐにクリックしてください。", rt_wait:"緑を待ちます…", rt_go:"クリック！", rt_early:"早すぎます — 緑になるのを待ちましょう。", rt_last:"最後", rt_best:"最適", rt_avg:"平均", rt_round:"ラウンド", rt_done:"設定完了 — スタートを押してさらに5回行います。", rt_ms:"ミリ秒", wh_start:"開始時間", wh_end:"終了時間", wh_break:"未払いの休憩（分）", wh_rate:"時給（任意）", wh_total:"総時間", wh_decimal:"十進数の時間", wh_pay:"推定給与", wh_calc:"計算する", wh_invalid:"開始時間と終了時間を入力してください。", dc_date:"目標日", dc_time:"時間（任意）", dc_set:"カウントダウンを設定", dc_clear:"クリア", dc_days:"日数", dc_hours:"時間", dc_minutes:"分", dc_seconds:"秒", dc_past:"目標からの経過時間", dc_none:"カウントダウンを開始する日付を選択してください。", br_inhale:"息を吸い込め", br_hold_in:"保持", br_exhale:"息を吐く", br_hold_out:"保持", br_cycle:"完了したサイクル", br_pace:"フェーズの長さ（秒）", br_start:"呼吸を始める", br_in:"吸い込む(s)", br_hi:"保持（秒）", br_out:"息を吐く（秒数）", br_ho:"保持（外）（秒）", blog_home_title:"ブログから", blog_home_1:"2分間のスタートルールは作業を回避するものでした", blog_home_2:"タイマーを使った1日のタイムボクシング", blog_home_3:"時間通りに終わる会議の運営方法", blog_home_4:"なぜあなたのタイマーがずれるのか、そして正確に時間を計る方法" },
  ko:{ brand:"StopwatchPro", hero_eyebrow:"무료 · 회원 가입 불필요 · 오프라인에서 작동", hero_title:"무료 온라인 스톱워치, 카운트다운 타이머 및 인터벌 타이머", hero_sub:"한 곳에서 필요한 모든 타이머 도구: 스톱워치, 카운트다운, 인터벌, 알람 등 — 빠르고, 방해받지 않으며, 프레젠테이션, 운동, 교실, 회의에 맞게 설계되었습니다.", quick_access:"빠른 접근", start:"시작", stop:"중지", pause:"일시정지", resume:"다시 시작", reset:"재설정", lap:"랩", split:"분할", fullscreen:"전체 화면", exit_fullscreen:"전체 화면 종료", copy:"결과 복사", save:"저장", edit:"편집", delete:"삭제", load:"로드", cancel:"취소", ready:"준비됨", running:"실행 중", paused:"일시정지됨", settings_title:"외관 및 접근성", lbl_bg:"배경", lbl_text:"타이머 텍스트", lbl_accent:"강조", lbl_largetext:"큰 글자 모드", lbl_contrast:"고대비 모드", btn_save:"저장", ad_placeholder:"광고 — 자리 표시자 (AdSense 승인 후 활성화)", shortcuts:"단축키", sc_fullscreen:"전체 화면", sc_start:"시작/중지", sc_lap:"랩/스플릿", sc_reset:"리셋", empty_saved:"아직 저장된 내용이 없습니다.", name_placeholder:"이 타이머의 이름을 지정하세요…", add_step:"단계 추가", step_name:"단계 이름", step_seconds:"초", routine_name:"루틴 이름…", countdown_units_s:"초", countdown_units_m:"분", countdown_units_h:"시간", countdown_units_d:"일수", countdown_units_w:"주간", countdown_units_mo:"개월", countdown_units_y:"연도", alarm_add:"알람 추가", alarm_time:"시간", alarm_label:"라벨", alarm_sound:"소리", preview:"미리보기", test:"테스트", until_next:"다음 알람까지", no_alarms:"설정된 알람 없음.", chess_p1:"플레이어 1", chess_p2:"플레이어 2", chess_minutes:"각 측당 분", chess_start:"게임 시작", tap_to_switch:"각 이동 후에 당신의 쪽을 탭하세요", metronome_tap:"템포 탭", bpm:"BPM", tally_reset:"재설정", help_sw_title:"스톱워치를 사용하는 방법", help_sw_body:"시작을 눌러 타이머를 시작하세요. 언제든 랩을 기록하여 항목을 로그로 남길 수 있습니다 — 각각의 항목은 개별 지속 시간과 누적 시간을 표시합니다. 최고의 항목과 최악의 항목이 자동으로 강조 표시됩니다. 체육관, 교실, 무대 타이밍에는 전체 화면을 사용하세요.", help_split_title:"스플릿 타이머를 사용하는 방법", help_split_body:"시작을 눌러 타이머를 시작하세요. 언제든 스플릿을 기록하여 항목을 로그로 남길 수 있습니다 — 각각의 항목은 개별 지속 시간과 누적 시간을 표시합니다. 최고의 항목과 최악의 항목이 자동으로 강조 표시됩니다. 체육관, 교실, 무대 타이밍에는 전체 화면을 사용하세요.", help_cd_title:"카운트다운 타이머에 대하여", help_cd_body:"1초부터 수년까지 원하는 기간을 설정할 수 있습니다 — 단위를 선택하고, 숫자를 입력한 후 설정(Set) 버튼을 누르고 시작(Start)하세요. 반복되는 이벤트나 마감일을 위해 이름을 붙인 카운트다운을 저장하면, 다음 방문 때 이곳에서 확인할 수 있습니다.", help_iv_title:"루틴 만들기", st_ready:"준비 — 시작 버튼 누르기", st_green:"초록 — 계속 진행", st_amber:"앰버 — 정리", st_red:"빨강 — 정지", st_target:"발화 시간(분)", st_warn:"종료 몇 분 전에 나타나는 황색 경고", st_lamp_green:"초록 불", st_lamp_amber:"앰버 라이트", st_lamp_red:"빨간 불", rt_ready:"시작 버튼을 누른 후 패널이 녹색으로 바뀌자마자 클릭하세요.", rt_wait:"녹색이 될 때까지 기다리세요…", rt_go:"클릭!", rt_early:"너무 이르다 — 초록색을 기다리세요.", rt_last:"마지막", rt_best:"최고", rt_avg:"평균", rt_round:"라운드", rt_done:"설정 완료 — 시작(Start)을 눌러 다섯 번 더 진행하세요.", rt_ms:"밀리초", wh_start:"시작 시간", wh_end:"종료 시간", wh_break:"무급 휴식(분)", wh_rate:"시간당 요금 (선택 사항)", wh_total:"총 시간", wh_decimal:"십진법 시간", wh_pay:"예상 급여", wh_calc:"계산하기", wh_invalid:"시작 시간과 종료 시간을 입력하세요.", dc_date:"목표 날짜", dc_time:"시간 (선택 사항)", dc_set:"카운트다운 설정", dc_clear:"지우기", dc_days:"일수", dc_hours:"시간", dc_minutes:"분", dc_seconds:"초", dc_past:"목표 이후의 시간", dc_none:"카운트다운을 시작할 날짜를 선택하세요.", br_inhale:"숨 들이마시기", br_hold_in:"홀드", br_exhale:"내쉬기", br_hold_out:"홀드", br_cycle:"완료된 사이클", br_pace:"단계 길이(초)", br_start:"호흡 시작", br_in:"숨 들이마시기 (초)", br_hi:"홀드 인 (초)", br_out:"내쉬기(s)", br_ho:"홀드 아웃 (초)", blog_home_title:"블로그에서", blog_home_1:"시작을 위해 일하지 않는 2분 규칙", blog_home_2:"타이머로 하루를 타임박싱하기", blog_home_3:"시간에 맞춰 회의를 진행하는 방법", blog_home_4:"타이머가 흔들리는 이유와 정확하게 시간을 측정하는 방법" },
  ar:{ brand:"StopwatchPro", hero_eyebrow:"مجاني · لا حاجة للتسجيل · يعمل دون اتصال", hero_title:"ساعة توقيت مجانية على الإنترنت، ومؤقت تنازلي ومؤقت فترات", hero_sub:"كل أداة توقيت تحتاجها، في مكان واحد منظم: ساعة توقيت، عد تنازلي، فترات، منبهات والمزيد — بسرعة، بدون تشويش، ومصممة للعروض التقديمية، التمارين، الفصول الدراسية والاجتماعات.", quick_access:"وصول سريع", start:"ابدأ", stop:"توقف", pause:"إيقاف مؤقت", resume:"استئناف", reset:"إعادة ضبط", lap:"لفة", split:"التقسيم", fullscreen:"ملء الشاشة", exit_fullscreen:"الخروج من الشاشة الكاملة", copy:"نسخ النتائج", save:"حفظ", edit:"تحرير", delete:"حذف", load:"تحميل", cancel:"إلغاء", ready:"جاهز", running:"تشغيل", paused:"موقوف مؤقتًا", settings_title:"المظهر وسهولة الوصول", lbl_bg:"الخلفية", lbl_text:"نص المؤقت", lbl_accent:"لهجة", lbl_largetext:"وضع النص الكبير", lbl_contrast:"وضع التباين العالي", btn_save:"حفظ", ad_placeholder:"إعلان — عنصر نائب (يتفعل بعد موافقة AdSense)", shortcuts:"الاختصارات", sc_fullscreen:"ملء الشاشة", sc_start:"ابدأ/توقف", sc_lap:"لفة/تقسيم", sc_reset:"إعادة تعيين", empty_saved:"لم يتم حفظ أي شيء بعد.", name_placeholder:"سمِّ هذا المؤقت…", add_step:"أضف خطوة", step_name:"اسم الخطوة", step_seconds:"ثوانٍ", routine_name:"اسم الروتين…", countdown_units_s:"ثوانٍ", countdown_units_m:"الدقائق", countdown_units_h:"الساعات", countdown_units_d:"أيام", countdown_units_w:"أسابيع", countdown_units_mo:"الأشهر", countdown_units_y:"سنوات", alarm_add:"أضف منبه", alarm_time:"الوقت", alarm_label:"الوسم", alarm_sound:"الصوت", preview:"معاينة", test:"اختبار", until_next:"المنبه التالي في", no_alarms:"لا توجد منبهات مضبوطة.", chess_p1:"اللاعب 1", chess_p2:"اللاعب 2", chess_minutes:"الدقائق لكل جانب", chess_start:"ابدأ اللعبة", tap_to_switch:"اضغط على جانبك بعد كل حركة", metronome_tap:"اضغط على الإيقاع", bpm:"BPM", tally_reset:"إعادة ضبط", help_sw_title:"كيفية استخدام ساعة الإيقاف", help_sw_body:"اضغط على ابدأ لبدء التوقيت. سجّل لفة في أي لحظة لتسجيل إدخال — كل واحد يظهر مدته الخاصة والإجمالي الجاري. يتم تسليط الضوء تلقائيًا على أفضل وأسوأ إدخالاتك. استخدم الشاشة الكاملة للصالات الرياضية أو الفصول الدراسية أو توقيت المسرح.", help_split_title:"كيفية استخدام المؤقت المقسم", help_split_body:"اضغط على ابدأ لبدء التوقيت. سجّل جزءاً في أي لحظة لتسجيل إدخال — كل واحد يظهر مدته الخاصة والإجمالي الجاري. يتم تسليط الضوء تلقائيًا على أفضل وأسوأ إدخالاتك. استخدم الشاشة الكاملة للصالات الرياضية أو الفصول الدراسية أو توقيت المسرح.", help_cd_title:"حول عداد العد التنازلي", help_cd_body:"اضبط أي مدة من ثانية واحدة حتى عدة سنوات — اختر وحدة زمنية، أدخل رقمًا، اضغط تعيين، ثم ابدأ. احفظ العدادات التنازلية المسماة للأحداث أو المواعيد المتكررة؛ ستكون هنا في المرة التالية التي تزور فيها.", help_iv_title:"بناء روتين", st_ready:"جاهز — اضغط بدء", st_green:"أخضر — استمر", st_amber:"عنبر — الخلاصة", st_red:"أحمر — توقف", st_target:"وقت الكلام (بالدقائق)", st_warn:"تحذير بالضوء الكهرماني (بالدقائق قبل النهاية)", st_lamp_green:"الضوء الأخضر", st_lamp_amber:"الضوء الكهرماني", st_lamp_red:"الضوء الأحمر", rt_ready:"اضغط على ابدأ، ثم انقر على اللوحة بمجرد أن تتحول إلى اللون الأخضر.", rt_wait:"انتظر حتى يصبح اللون أخضر...", rt_go:"انقر!", rt_early:"أسبق من اللازم — انتظر حتى يصبح اللون أخضر.", rt_last:"آخر", rt_best:"الأفضل", rt_avg:"المتوسط", rt_round:"جولة", rt_done:"تم التعيين — اضغط ابدأ لخمس مرات أخرى.", rt_ms:"مللي ثانية", wh_start:"ابدأ الوقت", wh_end:"وقت الانتهاء", wh_break:"استراحة غير مدفوعة (بالدقائق)", wh_rate:"الأجرة بالساعة (اختياري)", wh_total:"إجمالي الوقت", wh_decimal:"الساعات العشرية", wh_pay:"الأجر المقدر.", wh_calc:"حساب", wh_invalid:"أدخل وقت البدء ووقت الانتهاء.", dc_date:"تاريخ الهدف", dc_time:"الوقت (اختياري)", dc_set:"اضبط العد التنازلي", dc_clear:"مسح", dc_days:"أيام", dc_hours:"الساعات", dc_minutes:"الدقائق", dc_seconds:"ثوانٍ", dc_past:"الوقت منذ الهدف", dc_none:"اختر تاريخًا لبدء العد التنازلي.", br_inhale:"الشهيق", br_hold_in:"ثَبِّت", br_exhale:"ازفر", br_hold_out:"ثَبِّت", br_cycle:"الدورات المكتملة", br_pace:"طول المرحلة (بالثواني)", br_start:"ابدأ التنفس", br_in:"الشهيق (ثوانٍ)", br_hi:"الثبات في الداخل (ثوانٍ)", br_out:"ازفر (ث)", br_ho:"الثبات في الخارج (ثوانٍ)", blog_home_title:"من المدونة", blog_home_1:"قاعدة الدقيقتين لتجنب بدء العمل", blog_home_2:"تحديد وقت يومك باستخدام مؤقت", blog_home_3:"كيفية إدارة اجتماع ينتهي في الوقت المحدد", blog_home_4:"لماذا يتحرك مؤقتك، وكيفية القياس بدقة" },
  /* i18n:generated:start */
  pt:{ brand:"StopwatchPro", sponsor_tag:"Patrocinado", sponsor_title:"Obtenha explicações instantâneas em vídeo para qualquer pergunta com splain", sponsor_body:"Faça uma pergunta ou cole seu próprio texto e o splain o transforma em um vídeo explicativo narrado com slides em segundos. Funciona no seu navegador, narra em mais de 30 idiomas e uma conta gratuita começa com 10 minutos de vídeo.", sponsor_cta:"Faça um vídeo com splain", btn_close:"Fechar", lbl_dark_mode:"Modo escuro", btn_toggle_dark:"Alternar modo escuro", lbl_settings:"Configurações", lbl_colors_a11y:"Cores e acessibilidade", lbl_countdown_unit:"Unidade da contagem regressiva", lbl_countdown_amount:"Quantidade da contagem regressiva", lbl_step_duration:"Duração da etapa em segundos", lbl_alarm_sound:"Som do alarme", lbl_tempo_bpm:"Tempo, batidas por minuto", card_sw_sub:"Cronometragem com precisão de milissegundos e voltas ilimitadas.", card_cd_sub:"Qualquer duração, de 1 segundo a vários anos.", card_go:"Abrir ferramenta →", card_open:"Abrir {tool}", seo_big_title:"Feito para telas grandes", seo_big_body:"Cada ferramenta tem um modo de tela cheia de verdade, com dígitos gigantes — perfeito para salas de aula, academias, salas de reunião e apresentações em palco.", seo_everywhere_title:"Funciona em qualquer lugar", seo_everywhere_body:"Roda inteiramente no seu navegador, no computador, tablet ou celular. Sem instalações, sem contas e com carregamento rápido.", seo_saved_title:"Seus temporizadores, salvos no aparelho", seo_saved_body:"Contagens regressivas, rotinas de intervalos e alarmes são salvos automaticamente no seu aparelho e ficam prontos quando você voltar.", hero_eyebrow:"Gratuito · Sem inscrição · Funciona off-line", hero_title:"Cronômetro online gratuito, cronômetro de contagem regressiva e cronômetro de intervalo", hero_sub:"Todas as ferramentas de cronômetro que você precisa, em um só lugar: cronômetro, contagem regressiva, intervalos, alarmes e muito mais — rápido, sem distrações e desenvolvido para apresentações, treinos, salas de aula e reuniões.", quick_access:"Acesso rápido", start:"Começar", stop:"Parar", pause:"Pausa", resume:"Retomar", reset:"Reiniciar", lap:"Colo", split:"Dividir", fullscreen:"Tela cheia", exit_fullscreen:"Sair da tela inteira", copy:"Copiar resultados", save:"Salvar", edit:"Editar", delete:"Excluir", load:"Carregar", cancel:"Cancelar", ready:"preparar", running:"correndo", paused:"pausado", settings_title:"Aparência e acessibilidade", lbl_bg:"Fundo", lbl_text:"Texto do temporizador", lbl_accent:"Sotaque", lbl_largetext:"Modo de texto grande", lbl_contrast:"Modo de alto contraste", btn_save:"Salvar", ad_placeholder:"Anúncio — espaço reservado (ativado após a aprovação do AdSense)", shortcuts:"Atalhos", sc_fullscreen:"tela cheia", sc_start:"iniciar/parar", sc_lap:"volta/repartição", sc_reset:"reiniciar", empty_saved:"Nada salvo ainda.", name_placeholder:"Dê um nome a este cronômetro…", add_step:"Adicionar etapa", step_name:"Nome da etapa", step_seconds:"Segundos", routine_name:"Nome da rotina…", countdown_units_s:"Segundos", countdown_units_m:"Minutos", countdown_units_h:"Horas", countdown_units_d:"Dias", countdown_units_w:"Semanas", countdown_units_mo:"Meses", countdown_units_y:"Anos", alarm_add:"Adicionar alarme", alarm_time:"Tempo", alarm_label:"Rótulo", alarm_sound:"Som", preview:"Visualização", test:"Teste", until_next:"Próximo alarme em", no_alarms:"Nenhum alarme definido.", chess_p1:"Jogador 1", chess_p2:"Jogador 2", chess_minutes:"Minutos por lado", chess_start:"Iniciar jogo", tap_to_switch:"Toque no seu lado após cada movimento", metronome_tap:"Toque no ritmo", bpm:"BPM", tally_reset:"Reiniciar", help_sw_title:"Como usar o cronômetro", help_sw_body:"Pressione Iniciar para começar a cronometrar. Grave uma volta a qualquer momento para registrar uma entrada — cada uma mostra sua própria duração e o total da corrida. Suas melhores e piores entradas são destacadas automaticamente. Use tela inteira para academias, salas de aula ou cronometragem de palco.", help_split_title:"Como usar o temporizador dividido", help_split_body:"Pressione Iniciar para começar a cronometrar. Grave uma divisão a qualquer momento para registrar uma entrada — cada uma mostra sua própria duração e o total acumulado. Suas melhores e piores entradas são destacadas automaticamente. Use tela inteira para academias, salas de aula ou cronometragem de palco.", help_cd_title:"Sobre o cronômetro de contagem regressiva", help_cd_body:"Defina qualquer duração de um único segundo a vários anos – escolha uma unidade, insira um número, pressione Definir e depois Iniciar. Salve contagens regressivas nomeadas para eventos ou prazos recorrentes; eles estarão aqui na próxima vez que você visitar.", help_iv_title:"Construa uma rotina", st_ready:"Pronto — pressione Iniciar", st_green:"Verde — continue", st_amber:"Âmbar — termine", st_red:"Vermelho — pare", st_target:"Tempo de fala (minutos)", st_warn:"Aviso âmbar (minutos antes do fim)", st_lamp_green:"Luz verde", st_lamp_amber:"Luz âmbar", st_lamp_red:"Luz vermelha", rt_ready:"Pressione Iniciar, então clique no painel assim que ele ficar verde.", rt_wait:"Espere pelo verde…", rt_go:"Clique!", rt_early:"Muito cedo — espere pelo verde.", rt_last:"Último", rt_best:"Melhor", rt_avg:"Média", rt_round:"Rodada", rt_done:"Definição concluída — pressione Iniciar para mais cinco.", rt_ms:"ms", wh_start:"Hora de início", wh_end:"Hora de término", wh_break:"Pausa não remunerada (minutos)", wh_rate:"Taxa por hora (opcional)", wh_total:"Tempo total", wh_decimal:"Horas decimais", wh_pay:"Pagamento estimado", wh_calc:"Calcular", wh_invalid:"Digite uma hora de início e uma hora de término.", dc_date:"Data alvo", dc_time:"Tempo (opcional)", dc_set:"Definir contagem regressiva", dc_clear:"Limpar", dc_days:"Dias", dc_hours:"Horas", dc_minutes:"Minutos", dc_seconds:"Segundos", dc_past:"Tempo desde o alvo", dc_none:"Escolha uma data para iniciar a contagem regressiva.", br_inhale:"Inspire", br_hold_in:"Manter", br_exhale:"Expire", br_hold_out:"Manter", br_cycle:"Ciclos concluídos", br_pace:"Duração da fase (segundos)", br_start:"Comece a respirar", br_in:"Inspire (s)", br_hi:"Manter pressionado (s)", br_out:"Expire (s)", br_ho:"Manter para fora (s)", blog_home_title:"Do blog", blog_home_1:"A regra de dois minutos para evitar iniciar o trabalho", blog_home_2:"Timeboxing do seu dia com um temporizador", blog_home_3:"Como conduzir uma reunião que termina no horário", blog_home_4:"Por que seu temporizador se atrasa e como cronometrar com precisão" },
  it:{ brand:"StopwatchPro", sponsor_tag:"Sponsorizzato", sponsor_title:"Ottieni spiegazioni video istantanee per qualsiasi domanda con Splain", sponsor_body:"Fai una domanda o incolla il tuo testo e spiegalo lo trasforma in un video esplicativo narrato con diapositive in pochi secondi. Funziona nel tuo browser, racconta in oltre 30 lingue e un account gratuito inizia con 10 minuti di video.", sponsor_cta:"Fai un video con la spiegazione", btn_close:"Chiudi", lbl_dark_mode:"Modalità scura", btn_toggle_dark:"Attiva/disattiva modalità scura", lbl_settings:"Impostazioni", lbl_colors_a11y:"Colori e accessibilità", lbl_countdown_unit:"Unità del conto alla rovescia", lbl_countdown_amount:"Quantità del conto alla rovescia", lbl_step_duration:"Durata del passaggio in secondi", lbl_alarm_sound:"Suono della sveglia", lbl_tempo_bpm:"Tempo, battiti al minuto", card_sw_sub:"Cronometraggio preciso al millisecondo con giri illimitati.", card_cd_sub:"Qualsiasi durata, da 1 secondo a più anni.", card_go:"Apri lo strumento →", card_open:"Apri {tool}", seo_big_title:"Pensato per gli schermi grandi", seo_big_body:"Ogni strumento ha una vera modalità a schermo intero con cifre giganti: perfetta per aule, palestre, sale riunioni e presentazioni sul palco.", seo_everywhere_title:"Funziona ovunque", seo_everywhere_body:"Funziona interamente nel browser su computer, tablet o telefono. Nessuna installazione, nessun account, caricamento rapido.", seo_saved_title:"I tuoi timer, salvati in locale", seo_saved_body:"Conti alla rovescia, routine a intervalli e sveglie vengono salvati automaticamente sul tuo dispositivo e sono pronti al tuo ritorno.", hero_eyebrow:"Gratuito · Nessuna registrazione · Funziona offline", hero_title:"Cronometro online gratuito, timer per il conto alla rovescia e timer a intervalli", hero_sub:"Tutti gli strumenti timer di cui hai bisogno, in un unico posto pulito: cronometro, conto alla rovescia, intervalli, sveglie e altro ancora: veloce, senza distrazioni e progettato per presentazioni, allenamenti, aule e riunioni.", quick_access:"Accesso rapido", start:"Inizio", stop:"Fermare", pause:"Pausa", resume:"Riprendere", reset:"Reset", lap:"Giro", split:"Diviso", fullscreen:"A schermo intero", exit_fullscreen:"Esci dallo schermo intero", copy:"Copia i risultati", save:"Salva", edit:"Modificare", delete:"Eliminare", load:"Carico", cancel:"Cancellare", ready:"pronto", running:"corsa", paused:"in pausa", settings_title:"Aspetto e accessibilità", lbl_bg:"Sfondo", lbl_text:"Testo del timer", lbl_accent:"Accento", lbl_largetext:"Modalità testo grande", lbl_contrast:"Modalità ad alto contrasto", btn_save:"Salva", ad_placeholder:"Pubblicità: segnaposto (si attiva dopo l'approvazione di AdSense)", shortcuts:"Scorciatoie", sc_fullscreen:"a schermo intero", sc_start:"avviare/interrompere", sc_lap:"giro/parziale", sc_reset:"reset", empty_saved:"Niente ancora salvato.", name_placeholder:"Assegna un nome a questo timer...", add_step:"Aggiungi passaggio", step_name:"Nome del passaggio", step_seconds:"Secondi", routine_name:"Nome della routine...", countdown_units_s:"Secondi", countdown_units_m:"Minuti", countdown_units_h:"Ore", countdown_units_d:"Giorni", countdown_units_w:"Settimane", countdown_units_mo:"Mesi", countdown_units_y:"Anni", alarm_add:"Aggiungi allarme", alarm_time:"Tempo", alarm_label:"Etichetta", alarm_sound:"Suono", preview:"Anteprima", test:"Test", until_next:"Prossimo allarme in arrivo", no_alarms:"Nessun allarme impostato.", chess_p1:"Giocatore 1", chess_p2:"Giocatore 2", chess_minutes:"Minuti per lato", chess_start:"Inizia il gioco", tap_to_switch:"Tocca il tuo fianco dopo ogni mossa", metronome_tap:"Tocca il tempo", bpm:"BPM", tally_reset:"Reset", help_sw_title:"Come utilizzare il cronometro", help_sw_body:"Premere Start per iniziare il cronometraggio. Registra un giro in qualsiasi momento per registrare una voce: ciascuno mostra la propria durata e il totale parziale. Le tue voci migliori e peggiori vengono evidenziate automaticamente. Utilizza lo schermo intero per palestre, aule o cronometraggio sul palco.", help_split_title:"Come utilizzare il timer diviso", help_split_body:"Premere Start per iniziare il cronometraggio. Registra un tempo parziale in qualsiasi momento per registrare una voce: ciascuno mostra la propria durata e il totale parziale. Le tue voci migliori e peggiori vengono evidenziate automaticamente. Utilizza lo schermo intero per palestre, aule o cronometraggio sul palco.", help_cd_title:"Informazioni sul timer per il conto alla rovescia", help_cd_body:"Imposta qualsiasi durata da un singolo secondo fino a più anni: scegli un'unità, inserisci un numero, premi Imposta, quindi Avvia. Salva i conti alla rovescia con nome per eventi o scadenze ricorrenti; saranno qui la prossima volta che visiterai.", help_iv_title:"Costruisci una routine", st_ready:"Pronto — premi Avvia", st_green:"Verde — continua", st_amber:"Ambra — concludi", st_red:"Rosso — fermati", st_target:"Tempo di parola (minuti)", st_warn:"Avviso ambrato (minuti prima della fine)", st_lamp_green:"Luce verde", st_lamp_amber:"Luce ambrata", st_lamp_red:"Luce rossa", rt_ready:"Premi Start, poi clicca il pannello appena diventa verde.", rt_wait:"Aspetta il verde…", rt_go:"Clicca!", rt_early:"Troppo presto — aspetta il verde.", rt_last:"Ultimo", rt_best:"Migliore", rt_avg:"Media", rt_round:"Giro", rt_done:"Impostazione completata — premi Start per altri cinque minuti.", rt_ms:"ms", wh_start:"Orario di inizio", wh_end:"Ora di fine", wh_break:"Pausa non retribuita (minuti)", wh_rate:"Tariffa oraria (opzionale)", wh_total:"Tempo totale", wh_decimal:"Ore decimali", wh_pay:"Retribuzione stimata", wh_calc:"Calcola", wh_invalid:"Inserisci un orario di inizio e un orario di fine.", dc_date:"Data obiettivo", dc_time:"Tempo (opzionale)", dc_set:"Imposta conto alla rovescia", dc_clear:"Cancella", dc_days:"Giorni", dc_hours:"Ore", dc_minutes:"Minuti", dc_seconds:"Secondi", dc_past:"Tempo trascorso dal target", dc_none:"Scegli una data per iniziare il conto alla rovescia.", br_inhale:"Inspira", br_hold_in:"Tieni premuto", br_exhale:"Espira", br_hold_out:"Tieni premuto", br_cycle:"Cicli completati", br_pace:"Lunghezza della fase (secondi)", br_start:"Inizia a respirare", br_in:"Inspira (s)", br_hi:"Tieni premuto in (s)", br_out:"Espira (s)", br_ho:"Tieni premuto fuori (s)", blog_home_title:"Dal blog", blog_home_1:"La regola dei due minuti per evitare il lavoro", blog_home_2:"Timeboxing della tua giornata con un timer", blog_home_3:"Come condurre una riunione che finisca in orario", blog_home_4:"Perché il tuo timer deriva e come cronometrarlo con precisione" },
  ja:{ brand:"StopwatchPro", sponsor_tag:"スポンサー付き", sponsor_title:"splain を使用すると、どんな質問でもすぐにビデオで説明できます", sponsor_body:"質問するか、独自のテキストを貼り付けると、splain はそれを数秒でスライド付きのナレーション付き説明ビデオに変換します。ブラウザで動作し、30 以上の言語でナレーションが行われ、無料アカウントでは 10 分間のビデオから始めることができます。", sponsor_cta:"splain でビデオを作成する", btn_close:"閉じる", lbl_dark_mode:"ダークモード", btn_toggle_dark:"ダークモードを切り替え", lbl_settings:"設定", lbl_colors_a11y:"色とアクセシビリティ", lbl_countdown_unit:"カウントダウンの単位", lbl_countdown_amount:"カウントダウンの数値", lbl_step_duration:"ステップの長さ（秒）", lbl_alarm_sound:"アラームの音", lbl_tempo_bpm:"テンポ（1分あたりの拍数）", card_sw_sub:"ミリ秒単位の正確な計測と無制限のラップ。", card_cd_sub:"1秒から数年にわたる任意の時間。", card_go:"ツールを開く →", card_open:"{tool}を開く", seo_big_title:"大画面向けに設計", seo_big_body:"どのツールにも特大の数字を表示する本格的な全画面モードがあります。教室、ジム、会議室、ステージでのプレゼンテーションに最適です。", seo_everywhere_title:"どこでも使えます", seo_everywhere_body:"デスクトップ、タブレット、スマートフォンのブラウザだけで動作します。インストールもアカウントも不要で、すぐに読み込めます。", seo_saved_title:"タイマーは端末に保存", seo_saved_body:"カウントダウン、インターバルのルーティン、アラームは自動的に端末に保存され、次に戻ってきたときにすぐ使えます。", hero_eyebrow:"無料・サインアップ不要・オフラインでも使用可能", hero_title:"無料オンラインストップウォッチ、カウントダウンタイマー＆インターバルタイマー", hero_sub:"必要なすべてのタイマーツールを、ここひとつにまとめました：ストップウォッチ、カウントダウン、インターバル、アラームなど — 迅速で、気が散らず、プレゼンテーション、トレーニング、教室、会議のために作られています。", quick_access:"クイックアクセス", start:"開始", stop:"停止", pause:"一時停止", resume:"再開", reset:"リセット", lap:"ラップ", split:"スプリット", fullscreen:"フルスクリーン", exit_fullscreen:"全画面を終了", copy:"結果をコピー", save:"保存", edit:"編集", delete:"削除", load:"ロード", cancel:"キャンセル", ready:"準備完了", running:"実行中", paused:"一時停止", settings_title:"外観とアクセシビリティ", lbl_bg:"背景", lbl_text:"タイマーテキスト", lbl_accent:"アクセント", lbl_largetext:"大きな文字モード", lbl_contrast:"高コントラストモード", btn_save:"保存", ad_placeholder:"広告 — プレースホルダー（AdSense承認後に有効化）", shortcuts:"ショートカット", sc_fullscreen:"全画面", sc_start:"開始/停止", sc_lap:"周回/分割", sc_reset:"リセット", empty_saved:"まだ何も保存されていません。", name_placeholder:"このタイマーに名前を付けます…", add_step:"ステップを追加", step_name:"ステップ名", step_seconds:"秒", routine_name:"ルーチン名…", countdown_units_s:"秒", countdown_units_m:"分", countdown_units_h:"時間", countdown_units_d:"日数", countdown_units_w:"週間", countdown_units_mo:"月", countdown_units_y:"年数", alarm_add:"アラームを追加", alarm_time:"時間", alarm_label:"ラベル", alarm_sound:"音", preview:"プレビュー", test:"テスト", until_next:"次のアラームまで", no_alarms:"アラームは設定されていません。", chess_p1:"プレイヤー1", chess_p2:"プレイヤー2", chess_minutes:"片面あたりの分数", chess_start:"ゲーム開始", tap_to_switch:"各動作の後に自分の側をタップしてください", metronome_tap:"タップテンポ", bpm:"BPM", tally_reset:"リセット", help_sw_title:"ストップウォッチの使い方", help_sw_body:"タイミングを開始するにはスタートを押します。エントリを記録するためにいつでもラップを記録できます — それぞれのラップは自身の所要時間と合計時間を表示します。最良と最悪のエントリは自動的にハイライトされます。ジム、教室、舞台でのタイミングには全画面表示を使用してください。", help_split_title:"スプリットタイマーの使い方", help_split_body:"タイミングを開始するにはスタートを押します。エントリを記録するためにいつでもスプリットを記録できます — それぞれのスプリットは自身の所要時間と合計時間を表示します。最良と最悪のエントリは自動的にハイライトされます。ジム、教室、舞台でのタイミングには全画面表示を使用してください。", help_cd_title:"カウントダウンタイマーについて", help_cd_body:"1秒から数年までの任意の期間を設定できます — 単位を選び、数字を入力して、設定を押し、その後スタートを押します。繰り返しのイベントや締め切りのために名前付きカウントダウンを保存できます；次回訪問時にもここに表示されます。", help_iv_title:"ルーティンを作成する", st_ready:"準備完了 — スタートを押す", st_green:"グリーン — 続けて", st_amber:"アンバー — まとめ", st_red:"赤 — 停止", st_target:"発話時間（分）", st_warn:"終了前の警告（残り数分）", st_lamp_green:"グリーンライト", st_lamp_amber:"アンバーライト", st_lamp_red:"赤いライト", rt_ready:"スタートを押し、パネルが緑に変わったらすぐにクリックしてください。", rt_wait:"緑を待ちます…", rt_go:"クリック！", rt_early:"早すぎます — 緑になるのを待ちましょう。", rt_last:"最後", rt_best:"最適", rt_avg:"平均", rt_round:"ラウンド", rt_done:"設定完了 — スタートを押してさらに5回行います。", rt_ms:"ミリ秒", wh_start:"開始時間", wh_end:"終了時間", wh_break:"未払いの休憩（分）", wh_rate:"時給（任意）", wh_total:"総時間", wh_decimal:"十進数の時間", wh_pay:"推定給与", wh_calc:"計算する", wh_invalid:"開始時間と終了時間を入力してください。", dc_date:"目標日", dc_time:"時間（任意）", dc_set:"カウントダウンを設定", dc_clear:"クリア", dc_days:"日数", dc_hours:"時間", dc_minutes:"分", dc_seconds:"秒", dc_past:"目標からの経過時間", dc_none:"カウントダウンを開始する日付を選択してください。", br_inhale:"息を吸い込め", br_hold_in:"保持", br_exhale:"息を吐く", br_hold_out:"保持", br_cycle:"完了したサイクル", br_pace:"フェーズの長さ（秒）", br_start:"呼吸を始める", br_in:"吸い込む(s)", br_hi:"保持（秒）", br_out:"息を吐く（秒数）", br_ho:"保持（外）（秒）", blog_home_title:"ブログから", blog_home_1:"2分間のスタートルールは作業を回避するものでした", blog_home_2:"タイマーを使った1日のタイムボクシング", blog_home_3:"時間通りに終わる会議の運営方法", blog_home_4:"なぜあなたのタイマーがずれるのか、そして正確に時間を計る方法" },
  ko:{ brand:"StopwatchPro", sponsor_tag:"후원", sponsor_title:"splain을 사용하여 모든 질문에 대한 즉각적인 비디오 설명을 받아보세요", sponsor_body:"질문을 하거나 텍스트를 붙여넣으면 splain이 몇 초 만에 슬라이드가 포함된 내레이션 설명 비디오로 변환됩니다. 브라우저에서 작동하고 30개 이상의 언어로 설명하며 무료 계정은 10분 분량의 비디오로 시작됩니다.", sponsor_cta:"스플레인으로 비디오 만들기", btn_close:"닫기", lbl_dark_mode:"다크 모드", btn_toggle_dark:"다크 모드 전환", lbl_settings:"설정", lbl_colors_a11y:"색상 및 접근성", lbl_countdown_unit:"카운트다운 단위", lbl_countdown_amount:"카운트다운 값", lbl_step_duration:"단계 길이(초)", lbl_alarm_sound:"알람 소리", lbl_tempo_bpm:"템포(분당 박자)", card_sw_sub:"밀리초 단위로 정확한 측정과 무제한 랩.", card_cd_sub:"1초부터 여러 해까지 원하는 시간.", card_go:"도구 열기 →", card_open:"{tool} 열기", seo_big_title:"큰 화면을 위해 제작", seo_big_body:"모든 도구에 큰 숫자를 보여주는 진짜 전체 화면 모드가 있습니다. 교실, 체육관, 회의실, 무대 발표에 적합합니다.", seo_everywhere_title:"어디서나 작동", seo_everywhere_body:"데스크톱, 태블릿, 모바일 브라우저에서 전부 실행됩니다. 설치도 계정도 필요 없고 빠르게 로드됩니다.", seo_saved_title:"타이머는 기기에 저장", seo_saved_body:"카운트다운, 인터벌 루틴, 알람은 기기에 자동으로 저장되어 다시 방문할 때 바로 사용할 수 있습니다.", hero_eyebrow:"무료 · 회원 가입 불필요 · 오프라인에서 작동", hero_title:"무료 온라인 스톱워치, 카운트다운 타이머 및 인터벌 타이머", hero_sub:"한 곳에서 필요한 모든 타이머 도구: 스톱워치, 카운트다운, 인터벌, 알람 등 — 빠르고, 방해받지 않으며, 프레젠테이션, 운동, 교실, 회의에 맞게 설계되었습니다.", quick_access:"빠른 접근", start:"시작", stop:"중지", pause:"일시정지", resume:"다시 시작", reset:"재설정", lap:"랩", split:"분할", fullscreen:"전체 화면", exit_fullscreen:"전체 화면 종료", copy:"결과 복사", save:"저장", edit:"편집", delete:"삭제", load:"로드", cancel:"취소", ready:"준비됨", running:"실행 중", paused:"일시정지됨", settings_title:"외관 및 접근성", lbl_bg:"배경", lbl_text:"타이머 텍스트", lbl_accent:"강조", lbl_largetext:"큰 글자 모드", lbl_contrast:"고대비 모드", btn_save:"저장", ad_placeholder:"광고 — 자리 표시자 (AdSense 승인 후 활성화)", shortcuts:"단축키", sc_fullscreen:"전체 화면", sc_start:"시작/중지", sc_lap:"랩/스플릿", sc_reset:"리셋", empty_saved:"아직 저장된 내용이 없습니다.", name_placeholder:"이 타이머의 이름을 지정하세요…", add_step:"단계 추가", step_name:"단계 이름", step_seconds:"초", routine_name:"루틴 이름…", countdown_units_s:"초", countdown_units_m:"분", countdown_units_h:"시간", countdown_units_d:"일수", countdown_units_w:"주간", countdown_units_mo:"개월", countdown_units_y:"연도", alarm_add:"알람 추가", alarm_time:"시간", alarm_label:"라벨", alarm_sound:"소리", preview:"미리보기", test:"테스트", until_next:"다음 알람까지", no_alarms:"설정된 알람 없음.", chess_p1:"플레이어 1", chess_p2:"플레이어 2", chess_minutes:"각 측당 분", chess_start:"게임 시작", tap_to_switch:"각 이동 후에 당신의 쪽을 탭하세요", metronome_tap:"템포 탭", bpm:"BPM", tally_reset:"재설정", help_sw_title:"스톱워치를 사용하는 방법", help_sw_body:"시작을 눌러 타이머를 시작하세요. 언제든 랩을 기록하여 항목을 로그로 남길 수 있습니다 — 각각의 항목은 개별 지속 시간과 누적 시간을 표시합니다. 최고의 항목과 최악의 항목이 자동으로 강조 표시됩니다. 체육관, 교실, 무대 타이밍에는 전체 화면을 사용하세요.", help_split_title:"스플릿 타이머를 사용하는 방법", help_split_body:"시작을 눌러 타이머를 시작하세요. 언제든 스플릿을 기록하여 항목을 로그로 남길 수 있습니다 — 각각의 항목은 개별 지속 시간과 누적 시간을 표시합니다. 최고의 항목과 최악의 항목이 자동으로 강조 표시됩니다. 체육관, 교실, 무대 타이밍에는 전체 화면을 사용하세요.", help_cd_title:"카운트다운 타이머에 대하여", help_cd_body:"1초부터 수년까지 원하는 기간을 설정할 수 있습니다 — 단위를 선택하고, 숫자를 입력한 후 설정(Set) 버튼을 누르고 시작(Start)하세요. 반복되는 이벤트나 마감일을 위해 이름을 붙인 카운트다운을 저장하면, 다음 방문 때 이곳에서 확인할 수 있습니다.", help_iv_title:"루틴 만들기", st_ready:"준비 — 시작 버튼 누르기", st_green:"초록 — 계속 진행", st_amber:"앰버 — 정리", st_red:"빨강 — 정지", st_target:"발화 시간(분)", st_warn:"종료 몇 분 전에 나타나는 황색 경고", st_lamp_green:"초록 불", st_lamp_amber:"앰버 라이트", st_lamp_red:"빨간 불", rt_ready:"시작 버튼을 누른 후 패널이 녹색으로 바뀌자마자 클릭하세요.", rt_wait:"녹색이 될 때까지 기다리세요…", rt_go:"클릭!", rt_early:"너무 이르다 — 초록색을 기다리세요.", rt_last:"마지막", rt_best:"최고", rt_avg:"평균", rt_round:"라운드", rt_done:"설정 완료 — 시작(Start)을 눌러 다섯 번 더 진행하세요.", rt_ms:"밀리초", wh_start:"시작 시간", wh_end:"종료 시간", wh_break:"무급 휴식(분)", wh_rate:"시간당 요금 (선택 사항)", wh_total:"총 시간", wh_decimal:"십진법 시간", wh_pay:"예상 급여", wh_calc:"계산하기", wh_invalid:"시작 시간과 종료 시간을 입력하세요.", dc_date:"목표 날짜", dc_time:"시간 (선택 사항)", dc_set:"카운트다운 설정", dc_clear:"지우기", dc_days:"일수", dc_hours:"시간", dc_minutes:"분", dc_seconds:"초", dc_past:"목표 이후의 시간", dc_none:"카운트다운을 시작할 날짜를 선택하세요.", br_inhale:"숨 들이마시기", br_hold_in:"홀드", br_exhale:"내쉬기", br_hold_out:"홀드", br_cycle:"완료된 사이클", br_pace:"단계 길이(초)", br_start:"호흡 시작", br_in:"숨 들이마시기 (초)", br_hi:"홀드 인 (초)", br_out:"내쉬기(s)", br_ho:"홀드 아웃 (초)", blog_home_title:"블로그에서", blog_home_1:"시작을 위해 일하지 않는 2분 규칙", blog_home_2:"타이머로 하루를 타임박싱하기", blog_home_3:"시간에 맞춰 회의를 진행하는 방법", blog_home_4:"타이머가 흔들리는 이유와 정확하게 시간을 측정하는 방법" },
  ar:{ brand:"StopwatchPro", sponsor_tag:"برعاية", sponsor_title:"احصل على تفسيرات فيديو فورية لأي سؤال مع سبلين", sponsor_body:"اطرح سؤالاً أو الصق النص الخاص بك، وسيقوم بتحويله إلى فيديو توضيحي مروي مع شرائح في ثوانٍ. إنه يعمل في متصفحك، ويروي بأكثر من 30 لغة، ويبدأ الحساب المجاني بـ 10 دقائق من الفيديو.", sponsor_cta:"اصنع فيديو مع سبلين", btn_close:"إغلاق", lbl_dark_mode:"الوضع الداكن", btn_toggle_dark:"تبديل الوضع الداكن", lbl_settings:"الإعدادات", lbl_colors_a11y:"الألوان وسهولة الوصول", lbl_countdown_unit:"وحدة العد التنازلي", lbl_countdown_amount:"مقدار العد التنازلي", lbl_step_duration:"مدة الخطوة بالثواني", lbl_alarm_sound:"صوت المنبه", lbl_tempo_bpm:"الإيقاع، نبضة في الدقيقة", card_sw_sub:"توقيت بدقة الميلي ثانية مع لفات غير محدودة.", card_cd_sub:"أي مدة من ثانية واحدة إلى عدة سنوات.", card_go:"افتح الأداة ←", card_open:"افتح {tool}", seo_big_title:"مصمم للشاشات الكبيرة", seo_big_body:"كل أداة تحتوي على وضع ملء شاشة حقيقي بأرقام كبيرة — مثالي للفصول الدراسية والصالات الرياضية وقاعات الاجتماعات والعروض على المسرح.", seo_everywhere_title:"يعمل في كل مكان", seo_everywhere_body:"يعمل بالكامل في متصفحك على الحاسوب أو الجهاز اللوحي أو الهاتف. بلا تثبيت وبلا حسابات وسريع التحميل.", seo_saved_title:"مؤقتاتك محفوظة محليًا", seo_saved_body:"تُحفظ العدادات التنازلية وروتين الفترات والمنبهات تلقائيًا على جهازك وتكون جاهزة عند عودتك.", hero_eyebrow:"مجاني · لا حاجة للتسجيل · يعمل دون اتصال", hero_title:"ساعة توقيت مجانية على الإنترنت، ومؤقت تنازلي ومؤقت فترات", hero_sub:"كل أداة توقيت تحتاجها، في مكان واحد منظم: ساعة توقيت، عد تنازلي، فترات، منبهات والمزيد — بسرعة، بدون تشويش، ومصممة للعروض التقديمية، التمارين، الفصول الدراسية والاجتماعات.", quick_access:"وصول سريع", start:"ابدأ", stop:"توقف", pause:"إيقاف مؤقت", resume:"استئناف", reset:"إعادة ضبط", lap:"لفة", split:"التقسيم", fullscreen:"ملء الشاشة", exit_fullscreen:"الخروج من الشاشة الكاملة", copy:"نسخ النتائج", save:"حفظ", edit:"تحرير", delete:"حذف", load:"تحميل", cancel:"إلغاء", ready:"جاهز", running:"تشغيل", paused:"موقوف مؤقتًا", settings_title:"المظهر وسهولة الوصول", lbl_bg:"الخلفية", lbl_text:"نص المؤقت", lbl_accent:"لهجة", lbl_largetext:"وضع النص الكبير", lbl_contrast:"وضع التباين العالي", btn_save:"حفظ", ad_placeholder:"إعلان — عنصر نائب (يتفعل بعد موافقة AdSense)", shortcuts:"الاختصارات", sc_fullscreen:"ملء الشاشة", sc_start:"ابدأ/توقف", sc_lap:"لفة/تقسيم", sc_reset:"إعادة تعيين", empty_saved:"لم يتم حفظ أي شيء بعد.", name_placeholder:"سمِّ هذا المؤقت…", add_step:"أضف خطوة", step_name:"اسم الخطوة", step_seconds:"ثوانٍ", routine_name:"اسم الروتين…", countdown_units_s:"ثوانٍ", countdown_units_m:"الدقائق", countdown_units_h:"الساعات", countdown_units_d:"أيام", countdown_units_w:"أسابيع", countdown_units_mo:"الأشهر", countdown_units_y:"سنوات", alarm_add:"أضف منبه", alarm_time:"الوقت", alarm_label:"الوسم", alarm_sound:"الصوت", preview:"معاينة", test:"اختبار", until_next:"المنبه التالي في", no_alarms:"لا توجد منبهات مضبوطة.", chess_p1:"اللاعب 1", chess_p2:"اللاعب 2", chess_minutes:"الدقائق لكل جانب", chess_start:"ابدأ اللعبة", tap_to_switch:"اضغط على جانبك بعد كل حركة", metronome_tap:"اضغط على الإيقاع", bpm:"BPM", tally_reset:"إعادة ضبط", help_sw_title:"كيفية استخدام ساعة الإيقاف", help_sw_body:"اضغط على ابدأ لبدء التوقيت. سجّل لفة في أي لحظة لتسجيل إدخال — كل واحد يظهر مدته الخاصة والإجمالي الجاري. يتم تسليط الضوء تلقائيًا على أفضل وأسوأ إدخالاتك. استخدم الشاشة الكاملة للصالات الرياضية أو الفصول الدراسية أو توقيت المسرح.", help_split_title:"كيفية استخدام المؤقت المقسم", help_split_body:"اضغط على ابدأ لبدء التوقيت. سجّل جزءاً في أي لحظة لتسجيل إدخال — كل واحد يظهر مدته الخاصة والإجمالي الجاري. يتم تسليط الضوء تلقائيًا على أفضل وأسوأ إدخالاتك. استخدم الشاشة الكاملة للصالات الرياضية أو الفصول الدراسية أو توقيت المسرح.", help_cd_title:"حول عداد العد التنازلي", help_cd_body:"اضبط أي مدة من ثانية واحدة حتى عدة سنوات — اختر وحدة زمنية، أدخل رقمًا، اضغط تعيين، ثم ابدأ. احفظ العدادات التنازلية المسماة للأحداث أو المواعيد المتكررة؛ ستكون هنا في المرة التالية التي تزور فيها.", help_iv_title:"بناء روتين", st_ready:"جاهز — اضغط بدء", st_green:"أخضر — استمر", st_amber:"عنبر — الخلاصة", st_red:"أحمر — توقف", st_target:"وقت الكلام (بالدقائق)", st_warn:"تحذير بالضوء الكهرماني (بالدقائق قبل النهاية)", st_lamp_green:"الضوء الأخضر", st_lamp_amber:"الضوء الكهرماني", st_lamp_red:"الضوء الأحمر", rt_ready:"اضغط على ابدأ، ثم انقر على اللوحة بمجرد أن تتحول إلى اللون الأخضر.", rt_wait:"انتظر حتى يصبح اللون أخضر...", rt_go:"انقر!", rt_early:"أسبق من اللازم — انتظر حتى يصبح اللون أخضر.", rt_last:"آخر", rt_best:"الأفضل", rt_avg:"المتوسط", rt_round:"جولة", rt_done:"تم التعيين — اضغط ابدأ لخمس مرات أخرى.", rt_ms:"مللي ثانية", wh_start:"ابدأ الوقت", wh_end:"وقت الانتهاء", wh_break:"استراحة غير مدفوعة (بالدقائق)", wh_rate:"الأجرة بالساعة (اختياري)", wh_total:"إجمالي الوقت", wh_decimal:"الساعات العشرية", wh_pay:"الأجر المقدر.", wh_calc:"حساب", wh_invalid:"أدخل وقت البدء ووقت الانتهاء.", dc_date:"تاريخ الهدف", dc_time:"الوقت (اختياري)", dc_set:"اضبط العد التنازلي", dc_clear:"مسح", dc_days:"أيام", dc_hours:"الساعات", dc_minutes:"الدقائق", dc_seconds:"ثوانٍ", dc_past:"الوقت منذ الهدف", dc_none:"اختر تاريخًا لبدء العد التنازلي.", br_inhale:"الشهيق", br_hold_in:"ثَبِّت", br_exhale:"ازفر", br_hold_out:"ثَبِّت", br_cycle:"الدورات المكتملة", br_pace:"طول المرحلة (بالثواني)", br_start:"ابدأ التنفس", br_in:"الشهيق (ثوانٍ)", br_hi:"الثبات في الداخل (ثوانٍ)", br_out:"ازفر (ث)", br_ho:"الثبات في الخارج (ثوانٍ)", blog_home_title:"من المدونة", blog_home_1:"قاعدة الدقيقتين لتجنب بدء العمل", blog_home_2:"تحديد وقت يومك باستخدام مؤقت", blog_home_3:"كيفية إدارة اجتماع ينتهي في الوقت المحدد", blog_home_4:"لماذا يتحرك مؤقتك، وكيفية القياس بدقة" }
  /* i18n:generated:end */
};

let LANG = localStorage.getItem('sp_lang') || 'en';
/* Strings resolve in this order: the tool dictionary for the language, then the
   shared chrome layer, then English. A value may use {name} placeholders, which
   the caller fills with values that change (a tool name, a count, a date). */
function t(key, vars){
  var text;
  /* Nav and menu labels belong to i18n-chrome.js — nav.js renders the header
     from it, so reading the same table here keeps tool pages and content pages
     worded identically. app.js keeps only the English source the builder reads. */
  var chromeDict = window.I18NC && I18NC.chrome && I18NC.chrome[LANG];
  if (/^(nav_|menu_)/.test(key) && chromeDict && chromeDict[key] != null) {
    text = chromeDict[key];
  } else if (I18N[LANG] && I18N[LANG][key] != null) text = I18N[LANG][key];
  else {
    if (chromeDict && chromeDict[key] != null) text = chromeDict[key];
    else text = I18N.en[key] != null ? I18N.en[key] : key;
  }
  if (vars) text = String(text).replace(/\{(\w+)\}/g,
    (match, name)=> vars[name] != null ? vars[name] : match);
  return text;
}

/* Attribute hooks: data-i18n-aria-label, data-i18n-aria-description,
   data-i18n-title, data-i18n-placeholder and data-i18n-alt hold a key, so a
   label is translated like visible text instead of being hardcoded. */
const I18N_ATTRS = [
  ['data-i18n-aria-label', 'aria-label'],
  ['data-i18n-aria-description', 'aria-description'],
  ['data-i18n-title', 'title'],
  ['data-i18n-placeholder', 'placeholder'],
  ['data-i18n-alt', 'alt'],
];
function applyI18nAttributes(){
  I18N_ATTRS.forEach(([hook, attr])=>{
    document.querySelectorAll('['+hook+']').forEach(el=>{
      el.setAttribute(attr, t(el.getAttribute(hook)));
    });
  });
}

function applyStaticI18n(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    /* Blocks marked data-static are kept as they are through page translation
       (see site-i18n.js). On English pages they already hold the page's own
       English wording, so leave them alone. */
    if (LANG === 'en' && el.closest('[data-static]')) return;
    const k = el.getAttribute('data-i18n');
    el.textContent = t(k);
  });
  applyI18nAttributes();
  document.querySelectorAll('.primary-card[data-tool]').forEach(card=>{
    card.setAttribute('aria-label',
      t('card_open', {tool: toolLabel(card.getAttribute('data-tool'))}));
  });
  const picker = document.getElementById('langSelect');
  if(picker) picker.value = LANG;
}

/* ---------------------------------------------------------
   2. TOOL REGISTRY (for nav + home grid)
--------------------------------------------------------- */
const TOOLS = [
  {id:'stopwatch', icon:'⏱️', color:'--accent-stopwatch', primary:true},
  {id:'countdown', icon:'⏳', color:'--accent-countdown', primary:true},
  {id:'splits',    icon:'🏁', color:'--accent-splits'},
  {id:'interval',  icon:'🔁', color:'--accent-interval'},
  {id:'clock',     icon:'🕒', color:'--accent-clock'},
  {id:'alarm',     icon:'⏰', color:'--accent-alarm'},
  {id:'metronome', icon:'🎵', color:'--accent-metronome'},
  {id:'chess',     icon:'♟️', color:'--accent-chess'},
    {id:'tally',    icon:'🔢', color:'--accent-tally'},
  {id:'speech',   icon:'🎤', color:'--accent-speech'},
  {id:'reaction', icon:'⚡', color:'--accent-reaction'},
  {id:'hours',    icon:'🧾', color:'--accent-hours'},
  {id:'datecount',icon:'📅', color:'--accent-datecount'},
  {id:'breathe',  icon:'🫁', color:'--accent-breathe'},
];

/* Standalone page slugs — maps each internal tool id to its real, crawlable
   page filename (e.g. 'countdown' -> countdown-timer.html). Used to build
   real links in the nav/home page, and to detect which tool a static page
   is for via the <body data-tool="..."> attribute set in that page's HTML. */
const PAGE_SLUGS = {
  stopwatch:'stopwatch', countdown:'countdown-timer', splits:'splits',
  interval:'interval-timer', clock:'clock', alarm:'alarm',
  metronome:'metronome', chess:'chess-clock', tally:'tally-counter',
  speech:'speech-timer', reaction:'reaction-time-test', hours:'work-hours-calculator',
  datecount:'date-countdown', breathe:'breathing-timer',
};
const SLUG_TO_ID = Object.fromEntries(Object.entries(PAGE_SLUGS).map(([id,slug])=>[slug,id]));
/* Extra landing pages that reuse an engine under a search-specific page. Not in nav. */
const VARIANT_SLUGS = { 'lap-timer':'stopwatch', 'exam-timer':'countdown', 'pomodoro-timer':'pomodoro' };
function toolHref(id){ return (PAGE_SLUGS[id]||id) + '.html'; }

function toolLabel(id){ return t('nav_'+id); }
function toolColor(id){
  const tool = TOOLS.find(x=>x.id===id);
  return tool ? getComputedStyle(document.documentElement).getPropertyValue(tool.color).trim() : '';
}

/* ---------------------------------------------------------
   3. THEME (colors, dark mode, accessibility)
--------------------------------------------------------- */
const root = document.documentElement;
function loadTheme(){
  const saved = JSON.parse(localStorage.getItem('sp_theme')||'{}');
  if(saved.dark) root.setAttribute('data-theme','dark');
  if(saved.bg) root.style.setProperty('--bg', saved.bg);
  if(saved.text) root.style.setProperty('--text', saved.text);
  if(saved.accent) root.style.setProperty('--accent-user', saved.accent);
  if(saved.largeText) root.setAttribute('data-largetext','1');
  if(saved.contrast) root.setAttribute('data-contrast','1');
  document.getElementById('themeToggleBtn').textContent = saved.dark ? '☀️' : '🌙';
}
function saveTheme(patch){
  const cur = JSON.parse(localStorage.getItem('sp_theme')||'{}');
  const next = Object.assign(cur, patch);
  localStorage.setItem('sp_theme', JSON.stringify(next));
}
document.getElementById('themeToggleBtn').addEventListener('click', ()=>{
  const isDark = root.getAttribute('data-theme')==='dark';
  if(isDark){ root.removeAttribute('data-theme'); saveTheme({dark:false}); document.getElementById('themeToggleBtn').textContent='🌙'; }
  else{ root.setAttribute('data-theme','dark'); saveTheme({dark:true}); document.getElementById('themeToggleBtn').textContent='☀️'; }
});

const PRESETS = [
  {bg:'#fafbfc', text:'#14181f', accent:'#2952e3'},
  {bg:'#0c0f14', text:'#eef1f5', accent:'#00d4ff'},
  {bg:'#101913', text:'#e8f5e9', accent:'#37b24d'},
  {bg:'#1a0f1a', text:'#f9e8ff', accent:'#c026d3'},
  {bg:'#fff8f0', text:'#3a2418', accent:'#c25238'},
];
function renderPresets(){
  const wrap = document.getElementById('themePresets');
  wrap.innerHTML = PRESETS.map(p=>`<button class="theme-preset" style="background:${p.bg};border-color:${p.accent}" data-bg="${p.bg}" data-text="${p.text}" data-accent="${p.accent}"></button>`).join('');
  wrap.querySelectorAll('.theme-preset').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById('colorBg').value = btn.dataset.bg;
      document.getElementById('colorText').value = btn.dataset.text;
      document.getElementById('colorAccent').value = btn.dataset.accent;
    });
  });
}

const settingsOverlay = document.getElementById('settingsOverlay');
document.getElementById('settingsBtn').addEventListener('click', ()=>{
  const saved = JSON.parse(localStorage.getItem('sp_theme')||'{}');
  document.getElementById('colorBg').value = saved.bg || '#fafbfc';
  document.getElementById('colorText').value = saved.text || '#14181f';
  document.getElementById('colorAccent').value = saved.accent || '#2952e3';
  document.getElementById('largeTextToggle').checked = !!saved.largeText;
  document.getElementById('contrastToggle').checked = !!saved.contrast;
  settingsOverlay.classList.remove('hidden');
});
document.getElementById('settingsClose').addEventListener('click', ()=>settingsOverlay.classList.add('hidden'));
settingsOverlay.addEventListener('click', e=>{ if(e.target===settingsOverlay) settingsOverlay.classList.add('hidden'); });
document.getElementById('settingsSave').addEventListener('click', ()=>{
  const bg = document.getElementById('colorBg').value;
  const text = document.getElementById('colorText').value;
  const accent = document.getElementById('colorAccent').value;
  const largeText = document.getElementById('largeTextToggle').checked;
  const contrast = document.getElementById('contrastToggle').checked;
  root.style.setProperty('--bg', bg);
  root.style.setProperty('--text', text);
  root.style.setProperty('--accent-user', accent);
  largeText ? root.setAttribute('data-largetext','1') : root.removeAttribute('data-largetext');
  contrast ? root.setAttribute('data-contrast','1') : root.removeAttribute('data-contrast');
  saveTheme({bg,text,accent,largeText,contrast});
  settingsOverlay.classList.add('hidden');
  render(); // re-apply accent to current tool
});

/* premium/Stripe section intentionally omitted */

/* ---------------------------------------------------------
   4. SOUND ENGINE (Web Audio — no external files needed)
--------------------------------------------------------- */
let actx = null;
function audioCtx(){ if(!actx) actx = new (window.AudioContext||window.webkitAudioContext)(); return actx; }
const SOUNDS = {
  beep:   ()=>playTone([880], 0.15, 'sine'),
  chime:  ()=>playTone([523.25,659.25,783.99], 0.18, 'sine', true),
  digital:()=>playTone([1200,1200], 0.08, 'square', true, 0.09),
  bell:   ()=>playTone([660,880,660], 0.22, 'triangle', true),
  click:  ()=>playTone([2000], 0.02, 'square'),
};
function playTone(freqs, dur, type, sequential, gap){
  const ctx = audioCtx();
  freqs.forEach((f,i)=>{
    const t0 = ctx.currentTime + (sequential ? i*(gap||dur*0.9) : 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type; osc.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.22, t0+0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0+dur+0.02);
  });
}

/* ---------------------------------------------------------
   5. HELPERS
--------------------------------------------------------- */
function pad(n,d=2){ return String(Math.trunc(n)).padStart(d,'0'); }
function fmtStopwatch(ms){
  const t = Math.floor(ms);
  const m = Math.floor(t/60000), s = Math.floor((t%60000)/1000), mil = t%1000;
  return {main:`${pad(m)}:${pad(s)}`, ms:'.'+pad(mil,3)};
}
function fmtCountdown(totalSec){
  totalSec = Math.max(0, Math.round(totalSec));
  const d = Math.floor(totalSec/86400);
  const h = Math.floor((totalSec%86400)/3600);
  const m = Math.floor((totalSec%3600)/60);
  const s = totalSec%60;
  if(d>0) return `${d}d ${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
function uid(){ return Math.random().toString(36).slice(2,10); }
function store(key, val){ if(val===undefined) return JSON.parse(localStorage.getItem(key)||'null'); localStorage.setItem(key, JSON.stringify(val)); }

function toggleFullscreen(container, exitBtnId){
  if(!document.fullscreenElement){
    container.classList.add('fs-mode');
    if(container.requestFullscreen) container.requestFullscreen().catch(()=>{});
  } else {
    document.exitFullscreen && document.exitFullscreen();
  }
}
document.addEventListener('fullscreenchange', ()=>{
  if(!document.fullscreenElement){
    document.querySelectorAll('.fs-mode').forEach(el=>el.classList.remove('fs-mode'));
  }
});

/* ---------------------------------------------------------
   6. ROUTER
--------------------------------------------------------- */
const app = document.getElementById('app');
let currentTeardown = null;
let currentToolApi = {}; // exposes start/stop/reset/lap/fullscreen for keyboard shortcuts



function setToolAccent(id){
  const tool = TOOLS.find(x=>x.id===id);
  const userAccent = getComputedStyle(root).getPropertyValue('--accent-user').trim();
  if(tool){
    root.style.setProperty('--accent', userAccent || `var(${tool.color})`);
  } else if(id==='pomodoro'){
    root.style.setProperty('--accent', userAccent || '#dc2f49');
  }
}

/* Per-page overrides declared on <body>: data-h1, data-hide-engine-info */
let TOOL_INTRO = null; // static <p id="toolIntro">; kept so it survives re-renders
function placeIntro(){
  if(!TOOL_INTRO) TOOL_INTRO = document.getElementById('toolIntro');
  const hdr = document.querySelector('.tool-shell > .tool-header');
  if(TOOL_INTRO && hdr) hdr.after(TOOL_INTRO);
}
function applyVariant(){
  placeIntro();
  const h1 = document.body.getAttribute('data-h1');
  if(h1 && LANG==='en'){
    const el = document.querySelector('.tool-title h1');
    if(el){ el.textContent = h1; el.removeAttribute('data-i18n'); }
  }
  if(document.body.hasAttribute('data-hide-engine-info')){
    const ib = document.querySelector('.tool-shell > .info-block');
    if(ib) ib.remove();
  }
}

function render(){
  if(typeof currentTeardown === 'function'){ currentTeardown(); currentTeardown=null; }
  const hash = location.hash.replace('#/','') || '';
  let route = hash.split('/')[0];

  // Standalone tool pages (stopwatch.html, countdown-timer.html, etc.) declare
  // their tool via <body data-tool="...">. A hash still takes priority if present
  // (keeps old links working), but with no hash we use the page's own tool
  // instead of falling through to the homepage.
  if(!route){
    const pageSlug = document.body.getAttribute('data-tool');
    if(pageSlug) route = SLUG_TO_ID[pageSlug] || VARIANT_SLUGS[pageSlug] || '';
  }

  currentToolApi = {};

  if(!route){ setToolAccent('stopwatch'); renderHome(); }
  else if(VIEWS[route]){ setToolAccent(route); VIEWS[route](); applyVariant(); }
  else { renderHome(); }

  // The header nav is built once by nav.js; highlight the current page here.
  if(window.SPNav) window.SPNav.setActive();

  applyStaticI18n();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', render);

/* ---------------------------------------------------------
   7. HOME VIEW
--------------------------------------------------------- */
function renderHome(){
  const primary = TOOLS.filter(t=>t.primary);
  const rest = TOOLS.filter(t=>!t.primary);
  app.innerHTML = `
  <section class="hero">
    <div class="hero-eyebrow" data-i18n="hero_eyebrow">Free · No sign-up · Works offline</div>
    <h1 data-i18n="hero_title">Free Online Stopwatch, Countdown Timer &amp; Interval Timer</h1>
    <p data-i18n="hero_sub">Stopwatch, countdown, intervals, alarms and more — fast, distraction-free, and built for presentations, workouts, classrooms and meetings.</p>

    <div class="primary-tools">
      ${primary.map(tl=>{
        const cardKey = tl.id==='stopwatch' ? 'card_sw_sub' : 'card_cd_sub';
        return `
        <a href="${toolHref(tl.id)}" class="primary-card" data-tool="${tl.id}" style="--card-color:var(${tl.color})"
           aria-label="${t('card_open', {tool: toolLabel(tl.id)})}">
          <span class="tool-icon">${tl.icon}</span>
          <h2 data-i18n="nav_${tl.id}">${toolLabel(tl.id)}</h2>
          <div class="preview"><bdi>${tl.id==='stopwatch' ? '00:00.000' : '01:00:00'}</bdi></div>
          <p data-i18n="${cardKey}">${t(cardKey)}</p>
          <span class="go" data-i18n="card_go">${t('card_go')}</span>
        </a>`;
      }).join('')}
    </div>

    <div class="quick-access-label" data-i18n="quick_access">Quick access</div>
    <div class="quick-grid">
      ${rest.map(tl=>`
        <a href="${toolHref(tl.id)}" class="quick-tile" style="--tile-color:var(${tl.color})">
          <span class="qi">${tl.icon}</span>
          <span class="qt" data-i18n="nav_${tl.id}">${toolLabel(tl.id)}</span>
        </a>`).join('')}
    </div>
  </section>

  <section class="seo-grid">
    <div class="seo-card"><h3 data-i18n="seo_big_title">Built for big screens</h3><p data-i18n="seo_big_body">Every tool has a true full-screen mode with oversized digits — perfect for classrooms, gyms, conference rooms and stage presentations.</p></div>
    <div class="seo-card"><h3 data-i18n="seo_everywhere_title">Works everywhere</h3><p data-i18n="seo_everywhere_body">Runs entirely in your browser on desktop, tablet or mobile. No installs, no accounts, fast to load.</p></div>
    <div class="seo-card"><h3 data-i18n="seo_saved_title">Your timers, saved locally</h3><p data-i18n="seo_saved_body">Countdowns, interval routines and alarms save to your device automatically, ready whenever you come back.</p></div>
  </section>

  <section class="seo-grid">
    <div class="seo-card">
      <h3 data-i18n="blog_home_title">From the blog</h3>
      <ul style="list-style:none;display:flex;flex-direction:column;gap:8px;margin-top:4px;">
        <li><a href="blog-two-minute-rule.html" data-i18n="blog_home_1">The two-minute rule for starting avoided work</a></li>
        <li><a href="blog-timeboxing-your-day.html" data-i18n="blog_home_2">Timeboxing your day with a timer</a></li>
        <li><a href="blog-meeting-that-ends-on-time.html" data-i18n="blog_home_3">How to run a meeting that ends on time</a></li>
        <li><a href="blog-why-timers-drift.html" data-i18n="blog_home_4">Why your timer drifts, and how to time accurately</a></li>
        <li><a href="blog.html" data-i18n="nav_blog">Blog</a></li>
      </ul>
    </div>
  </section>
  `;
  currentToolApi = { fullscreen: ()=>{} };
}

/* ---------------------------------------------------------
   8. STOPWATCH  (+ reused by Split Timer)
--------------------------------------------------------- */
function stopwatchView(mode){ // mode: 'stopwatch' | 'splits'
  const accentVar = mode==='splits' ? '--accent-splits' : '--accent-stopwatch';
  const titleKey = mode==='splits' ? 'nav_splits' : 'nav_stopwatch';
  const icon = mode==='splits' ? '🏁' : '⏱️';

  app.innerHTML = `
  <div class="tool-shell" id="swContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">${icon}</span><h1 data-i18n="${titleKey}">${toolLabel(mode)}</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="big-display" id="swTime" role="timer" aria-live="polite">00:00<small id="swMs">.000</small></div>
      <div class="status-label" id="swStatus" data-i18n="ready">ready</div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="start">Start</button>
        <button class="btn btn-ghost" id="btnLap" disabled>${mode==='splits' ? t('split') : t('lap')}</button>
        <button class="btn btn-ghost" id="btnReset" data-i18n="reset">Reset</button>
      </div>
      <p class="shortcuts-hint" data-i18n-html="1">
        <span data-i18n="shortcuts">Shortcuts</span>:
        <kbd>Space</kbd> ${t('sc_start')} · <kbd>L</kbd> ${t('sc_lap')} · <kbd>R</kbd> ${t('sc_reset')} · <kbd>F</kbd> ${t('sc_fullscreen')}
      </p>
      <div class="lap-panel">
        <div class="lap-head"><span>${t('lap')}</span><span>${t('split')}</span><span>Total</span></div>
        <ul class="lap-list" id="lapList"></ul>
        <div class="lap-tools">
          <button class="btn btn-ghost" id="btnCopy" data-i18n="copy">Copy results</button>
        </div>
      </div>
    </div>
    <div class="info-block">
      <h2 data-i18n="${mode==='splits'?'help_split_title':'help_sw_title'}">How to use the ${mode==='splits'?'split timer':'stopwatch'}</h2>
      <p data-i18n="${mode==='splits'?'help_split_body':'help_sw_body'}">Press Start to begin timing. Record a ${mode==='splits'?'split':'lap'} at any moment to log an entry — each shows its own duration and the running total. Your best and worst entries are highlighted automatically. Use full screen for gyms, classrooms or stage timing.</p>
    </div>
  </div>`;

  let startTime=0, elapsed=0, running=false, raf=null;
  const laps=[];
  const timeEl=document.getElementById('swTime'), msEl=document.getElementById('swMs'),
    statusEl=document.getElementById('swStatus'), lapList=document.getElementById('lapList'),
    btnStart=document.getElementById('btnStart'), btnLap=document.getElementById('btnLap'),
    btnReset=document.getElementById('btnReset'), container=document.getElementById('swContainer'),
    fsExit=document.getElementById('fsExit');

  function tick(){
    if(!running) return;
    elapsed = performance.now()-startTime;
    const f = fmtStopwatch(elapsed);
    timeEl.firstChild.textContent = f.main;
    msEl.textContent = f.ms;
    raf = requestAnimationFrame(tick);
  }
  function renderLaps(){
    if(!laps.length){ lapList.innerHTML=''; return; }
    const splits = laps.map(l=>l.split);
    const best=Math.min(...splits), worst=Math.max(...splits);
    lapList.innerHTML='';
    for(let i=laps.length-1;i>=0;i--){
      const lap=laps[i]; const li=document.createElement('li');
      const lf=fmtStopwatch(lap.split), tf=fmtStopwatch(lap.total);
      li.innerHTML = `<span class="lap-num">#${pad(i+1)}</span><span class="lap-t"><bdi>${lf.main}${lf.ms}</bdi></span><span><bdi>${tf.main}${tf.ms}</bdi></span>`;
      if(splits.length>1){ if(lap.split===best) li.classList.add('best'); if(lap.split===worst) li.classList.add('worst'); }
      lapList.appendChild(li);
    }
  }
  function doStart(){
    if(!running){
      startTime = performance.now()-elapsed; running=true;
      btnStart.textContent = t('stop'); btnStart.classList.add('btn-danger');
      btnLap.disabled=false; statusEl.textContent=t('running');
      raf = requestAnimationFrame(tick);
    } else {
      running=false; if(raf) cancelAnimationFrame(raf);
      btnStart.textContent = t('resume'); btnStart.classList.remove('btn-danger');
      btnLap.disabled=true; statusEl.textContent=t('paused');
    }
  }
  function doLap(){
    if(!running) return;
    const cur = performance.now()-startTime;
    const prevTotal = laps.length ? laps[laps.length-1].total : 0;
    laps.push({total:cur, split:cur-prevTotal});
    renderLaps();
  }
  function doReset(){
    running=false; if(raf) cancelAnimationFrame(raf); elapsed=0; laps.length=0;
    timeEl.firstChild.textContent='00:00'; msEl.textContent='.000';
    statusEl.textContent=t('ready'); btnStart.textContent=t('start'); btnStart.classList.remove('btn-danger');
    btnLap.disabled=true; lapList.innerHTML='';
  }
  btnStart.addEventListener('click', doStart);
  btnLap.addEventListener('click', doLap);
  btnReset.addEventListener('click', doReset);
  document.getElementById('btnCopy').addEventListener('click', ()=>{
    const text = laps.map((l,i)=>`Lap ${i+1}: ${fmtStopwatch(l.split).main}${fmtStopwatch(l.split).ms}  (total ${fmtStopwatch(l.total).main}${fmtStopwatch(l.total).ms})`).join('\n');
    navigator.clipboard && navigator.clipboard.writeText(text||'No laps recorded yet.');
  });
  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());

  currentToolApi = { start:doStart, lap:doLap, reset:doReset, fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = ()=>{ running=false; if(raf) cancelAnimationFrame(raf); };
}

/* ---------------------------------------------------------
   9. COUNTDOWN TIMER
--------------------------------------------------------- */
function countdownView(){
  const saved = store('sp_countdowns') || [];
  app.innerHTML = `
  <div class="tool-shell" id="cdContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">⏳</span><h1 data-i18n="nav_countdown">Countdown</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="big-display" id="cdTime" role="timer" aria-live="polite">01:00:00</div>
      <div class="status-label" id="cdStatus" data-i18n="ready">ready</div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="start">Start</button>
        <button class="btn btn-ghost" id="btnReset" data-i18n="reset">Reset</button>
      </div>

      <div class="dropdown-row">
        <select id="unitSelect" data-i18n-aria-label="lbl_countdown_unit" aria-label="Countdown unit">
          <option value="s">${t('countdown_units_s')}</option>
          <option value="m" selected>${t('countdown_units_m')}</option>
          <option value="h">${t('countdown_units_h')}</option>
          <option value="d">${t('countdown_units_d')}</option>
          <option value="w">${t('countdown_units_w')}</option>
          <option value="mo">${t('countdown_units_mo')}</option>
          <option value="y">${t('countdown_units_y')}</option>
        </select>
        <input class="text-input" style="max-width:100px;font-family:var(--mono);text-align:center;" id="unitAmount" type="number" min="1" value="1" data-i18n-aria-label="lbl_countdown_amount" aria-label="Countdown amount">
        <button class="btn btn-ghost" id="btnApply">Set</button>
      </div>
      <div class="field-row">
        <input class="text-input" style="max-width:220px;" id="cdName" placeholder="${t('name_placeholder')}">
        <button class="btn btn-ghost" id="btnSave" data-i18n="save">Save</button>
      </div>

      <div class="saved-list" id="savedList"></div>
    </div>
    <div class="info-block">
      <h2 data-i18n="help_cd_title">About the countdown timer</h2>
      <p data-i18n="help_cd_body">Set any duration from a single second up to multiple years — pick a unit, enter a number, hit Set, then Start. Save named countdowns for recurring events or deadlines; they'll be here next time you visit.</p>
    </div>
  </div>`;

  let totalSec = 3600, remaining = totalSec, running=false, iv=null;
  const timeEl=document.getElementById('cdTime'), statusEl=document.getElementById('cdStatus'),
    btnStart=document.getElementById('btnStart'), btnReset=document.getElementById('btnReset'),
    container=document.getElementById('cdContainer'), fsExit=document.getElementById('fsExit'),
    savedList=document.getElementById('savedList');

  function unitToSeconds(unit, amount){
    const map = {s:1,m:60,h:3600,d:86400,w:604800,mo:2592000,y:31536000};
    return amount * (map[unit]||1);
  }
  function draw(){ timeEl.textContent = fmtCountdown(remaining); }
  const WARN = (document.body.getAttribute('data-warnings')||'').split(',').map(Number).filter(Boolean);
  let endAt = 0;
  function tickDown(){
    const prev = remaining;
    remaining = Math.max(0, Math.ceil((endAt - Date.now())/1000));
    if(remaining>0 && WARN.some(w=>prev>w && remaining<=w && w<totalSec)) SOUNDS.digital();
    if(remaining<=0){ remaining=0; draw(); doStop(); playAlertLoop(); statusEl.textContent='0:00'; return; }
    draw();
  }
  function playAlertLoop(){ SOUNDS.chime(); }
  function doStart(){
    if(remaining<=0) return;
    running=true; btnStart.textContent=t('stop'); btnStart.classList.add('btn-danger'); statusEl.textContent=t('running');
    endAt = Date.now() + remaining*1000;
    iv = setInterval(tickDown, 250);
  }
  function doStop(){
    running=false; if(iv) clearInterval(iv); btnStart.textContent=t('resume'); btnStart.classList.remove('btn-danger'); statusEl.textContent=t('paused');
  }
  function doToggle(){ running ? doStop() : doStart(); }
  function doReset(){
    doStop(); remaining=totalSec; draw(); btnStart.textContent=t('start'); statusEl.textContent=t('ready');
  }
  document.getElementById('btnApply').addEventListener('click', ()=>{
    const unit = document.getElementById('unitSelect').value;
    const amt = parseFloat(document.getElementById('unitAmount').value)||1;
    totalSec = unitToSeconds(unit, amt); remaining = totalSec; doReset();
  });
  btnStart.addEventListener('click', doToggle);
  btnReset.addEventListener('click', doReset);

  function renderSaved(){
    const list = store('sp_countdowns')||[];
    if(!list.length){ savedList.innerHTML = `<div class="empty-note">${t('empty_saved')}</div>`; return; }
    savedList.innerHTML = list.map(c=>`
      <div class="saved-item" data-id="${c.id}">
        <div class="si-main"><span class="si-name">${c.name}</span><span class="si-sub">${fmtCountdown(c.seconds)}</span></div>
        <div class="si-actions">
          <button data-act="load" title="${t('load')}">▶</button>
          <button data-act="delete" title="${t('delete')}">🗑</button>
        </div>
      </div>`).join('');
    savedList.querySelectorAll('.saved-item').forEach(item=>{
      const id = item.dataset.id;
      item.querySelector('[data-act="load"]').addEventListener('click', ()=>{
        const c = (store('sp_countdowns')||[]).find(x=>x.id===id);
        if(c){ totalSec=c.seconds; remaining=c.seconds; draw(); doReset(); }
      });
      item.querySelector('[data-act="delete"]').addEventListener('click', ()=>{
        const list = (store('sp_countdowns')||[]).filter(x=>x.id!==id);
        store('sp_countdowns', list); renderSaved();
      });
    });
  }
  document.getElementById('btnSave').addEventListener('click', ()=>{
    const name = document.getElementById('cdName').value.trim() || 'Untitled countdown';
    const list = store('sp_countdowns')||[];
    list.push({id:uid(), name, seconds:totalSec});
    store('sp_countdowns', list);
    document.getElementById('cdName').value='';
    renderSaved();
  });

  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());

  const presetAttr = document.body.getAttribute('data-presets');
  if(presetAttr){
    const row = document.createElement('div');
    row.className = 'controls-row';
    row.style.flexWrap = 'wrap';
    presetAttr.split(',').map(Number).filter(Boolean).forEach(min=>{
      const b = document.createElement('button');
      b.className = 'btn btn-ghost';
      b.textContent = min<60 ? min+' min' : (min%60===0 ? (min/60)+' h' : (min/60)+' h');
      b.addEventListener('click', ()=>{ totalSec=min*60; remaining=totalSec; doReset(); });
      row.appendChild(b);
    });
    container.querySelector('.dropdown-row').before(row);
  }

  draw(); renderSaved();
  currentToolApi = { start:doToggle, reset:doReset, fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = ()=>{ if(iv) clearInterval(iv); };
}

/* ---------------------------------------------------------
   10. INTERVAL TIMER
--------------------------------------------------------- */
function intervalView(){
  app.innerHTML = `
  <div class="tool-shell" id="ivContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🔁</span><h1 data-i18n="nav_interval">Interval Timer</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="status-label" id="ivStepName">—</div>
      <div class="big-display" id="ivTime">00:00</div>
      <div class="status-label" id="ivStatus" data-i18n="ready">ready</div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="start">Start</button>
        <button class="btn btn-ghost" id="btnReset" data-i18n="reset">Reset</button>
      </div>

      <div class="info-block" style="margin-top:28px;">
        <h2 data-i18n="help_iv_title">Build a routine</h2>
        <div id="stepBuilder"></div>
        <button class="btn btn-ghost" id="btnAddStep" data-i18n="add_step">Add step</button>
        <div class="field-row" style="margin-top:14px;">
          <input class="text-input" style="max-width:220px;" id="routineName" placeholder="${t('routine_name')}">
          <button class="btn btn-ghost" id="btnSaveRoutine" data-i18n="save">Save</button>
        </div>
      </div>

      <div class="saved-list" id="routineList"></div>
    </div>
  </div>`;

  let steps = [{name:'Work', seconds:30},{name:'Rest', seconds:15}];
  let stepIdx=0, remaining=steps[0].seconds, running=false, iv=null;
  const timeEl=document.getElementById('ivTime'), statusEl=document.getElementById('ivStatus'),
    stepNameEl=document.getElementById('ivStepName'), btnStart=document.getElementById('btnStart'),
    btnReset=document.getElementById('btnReset'), container=document.getElementById('ivContainer'),
    fsExit=document.getElementById('fsExit'), builder=document.getElementById('stepBuilder'),
    routineList=document.getElementById('routineList');

  function drawBuilder(){
    builder.innerHTML = steps.map((s,i)=>`
      <div class="step-row" data-i="${i}">
        <input type="text" value="${s.name}" data-f="name" placeholder="${t('step_name')}">
        <input type="number" class="step-dur" value="${s.seconds}" min="1" data-f="seconds" data-i18n-aria-label="lbl_step_duration" aria-label="Step duration in seconds">
        <button data-act="rm" title="${t('delete')}">✕</button>
      </div>`).join('');
    builder.querySelectorAll('.step-row').forEach(row=>{
      const i = +row.dataset.i;
      row.querySelector('[data-f="name"]').addEventListener('input', e=>steps[i].name=e.target.value);
      row.querySelector('[data-f="seconds"]').addEventListener('input', e=>steps[i].seconds=Math.max(1,+e.target.value||1));
      row.querySelector('[data-act="rm"]').addEventListener('click', ()=>{ steps.splice(i,1); if(!steps.length) steps=[{name:'Work',seconds:30}]; drawBuilder(); doReset(); });
    });
  }
  document.getElementById('btnAddStep').addEventListener('click', ()=>{ steps.push({name:'Step '+(steps.length+1), seconds:30}); drawBuilder(); });

  function draw(){
    stepNameEl.textContent = steps[stepIdx] ? steps[stepIdx].name : '—';
    timeEl.textContent = fmtCountdown(remaining);
  }
  function tick(){
    remaining -= 1;
    if(remaining<=0){
      SOUNDS.digital();
      stepIdx++;
      if(stepIdx>=steps.length){ doStop(); stepIdx=0; remaining=steps[0]?steps[0].seconds:0; draw(); statusEl.textContent=t('ready'); return; }
      remaining = steps[stepIdx].seconds;
    }
    draw();
  }
  function doStart(){
    if(!steps.length) return;
    running=true; btnStart.textContent=t('stop'); btnStart.classList.add('btn-danger'); statusEl.textContent=t('running');
    iv = setInterval(tick,1000);
  }
  function doStop(){ running=false; if(iv) clearInterval(iv); btnStart.textContent=t('resume'); btnStart.classList.remove('btn-danger'); statusEl.textContent=t('paused'); }
  function doToggle(){ running?doStop():doStart(); }
  function doReset(){ doStop(); stepIdx=0; remaining = steps[0]?steps[0].seconds:0; draw(); btnStart.textContent=t('start'); statusEl.textContent=t('ready'); }

  btnStart.addEventListener('click', doToggle);
  btnReset.addEventListener('click', doReset);

  function renderRoutines(){
    const list = store('sp_routines')||[];
    if(!list.length){ routineList.innerHTML = `<div class="empty-note">${t('empty_saved')}</div>`; return; }
    routineList.innerHTML = list.map(r=>`
      <div class="saved-item" data-id="${r.id}">
        <div class="si-main"><span class="si-name">${r.name}</span><span class="si-sub">${r.steps.length} steps</span></div>
        <div class="si-actions">
          <button data-act="load" title="${t('load')}">▶</button>
          <button data-act="delete" title="${t('delete')}">🗑</button>
        </div>
      </div>`).join('');
    routineList.querySelectorAll('.saved-item').forEach(item=>{
      const id=item.dataset.id;
      item.querySelector('[data-act="load"]').addEventListener('click', ()=>{
        const r=(store('sp_routines')||[]).find(x=>x.id===id);
        if(r){ steps = JSON.parse(JSON.stringify(r.steps)); drawBuilder(); doReset(); }
      });
      item.querySelector('[data-act="delete"]').addEventListener('click', ()=>{
        store('sp_routines', (store('sp_routines')||[]).filter(x=>x.id!==id)); renderRoutines();
      });
    });
  }
  document.getElementById('btnSaveRoutine').addEventListener('click', ()=>{
    const name = document.getElementById('routineName').value.trim() || 'Untitled routine';
    const list = store('sp_routines')||[];
    list.push({id:uid(), name, steps:JSON.parse(JSON.stringify(steps))});
    store('sp_routines', list);
    document.getElementById('routineName').value='';
    renderRoutines();
  });

  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());

  drawBuilder(); draw(); renderRoutines();
  currentToolApi = { start:doToggle, reset:doReset, fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = ()=>{ if(iv) clearInterval(iv); };
}

/* ---------------------------------------------------------
   11. DIGITAL CLOCK
--------------------------------------------------------- */
function clockView(){
  app.innerHTML = `
  <div class="tool-shell" id="clContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🕒</span><h1 data-i18n="nav_clock">Digital Clock</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="big-display" id="clTime">00:00:00</div>
      <div class="status-label" id="clDate">—</div>
    </div>
  </div>`;
  const timeEl=document.getElementById('clTime'), dateEl=document.getElementById('clDate'),
    container=document.getElementById('clContainer'), fsExit=document.getElementById('fsExit');
  function draw(){
    const now = new Date();
    timeEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    dateEl.textContent = now.toLocaleDateString(LANG, {weekday:'long', year:'numeric', month:'long', day:'numeric'});
  }
  draw();
  const iv = setInterval(draw,1000);
  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());
  currentToolApi = { fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = ()=>clearInterval(iv);
}

/* ---------------------------------------------------------
   12. ALARM CLOCK
--------------------------------------------------------- */
function alarmView(){
  app.innerHTML = `
  <div class="tool-shell" id="alContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">⏰</span><h1 data-i18n="nav_alarm">Alarm Clock</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="status-label" data-i18n="until_next">Next alarm in</div>
      <div class="big-display" id="alNext">—</div>

      <div class="field-row" style="margin-top:26px;">
        <div class="field"><label for="alTime" data-i18n="alarm_time">Time</label><input type="time" id="alTime"></div>
      </div>
      <div class="field-row">
        <input class="text-input" style="max-width:220px;" id="alLabel" placeholder="${t('alarm_label')}">
        <select id="alSound" data-i18n-aria-label="lbl_alarm_sound" aria-label="Alarm sound">
          <option value="beep">Beep</option>
          <option value="chime">Chime</option>
          <option value="digital">Digital</option>
          <option value="bell">Bell</option>
        </select>
        <button class="btn btn-ghost" id="alPreview" data-i18n="preview">Preview</button>
      </div>
      <div class="controls-row">
        <button class="btn btn-primary" id="alAdd" data-i18n="alarm_add">Add alarm</button>
      </div>

      <div class="saved-list" id="alarmList"></div>
    </div>
  </div>`;
  const container=document.getElementById('alContainer'), fsExit=document.getElementById('fsExit'),
    nextEl=document.getElementById('alNext'), alarmList=document.getElementById('alarmList');

  document.getElementById('alPreview').addEventListener('click', ()=>{
    SOUNDS[document.getElementById('alSound').value]();
  });

  function renderAlarms(){
    const list = store('sp_alarms')||[];
    if(!list.length){ alarmList.innerHTML = `<div class="empty-note">${t('no_alarms')}</div>`; }
    else {
      alarmList.innerHTML = list.map(a=>`
        <div class="saved-item alarm-item" data-id="${a.id}">
          <div class="si-main"><span class="si-name">${a.time} — ${a.label||'Alarm'}</span><span class="si-sub">${a.sound}</span></div>
          <div class="si-actions">
            <button data-act="test" title="${t('test')}">🔊</button>
            <button data-act="delete" title="${t('delete')}">🗑</button>
          </div>
        </div>`).join('');
      alarmList.querySelectorAll('.saved-item').forEach(item=>{
        const id=item.dataset.id;
        item.querySelector('[data-act="test"]').addEventListener('click', ()=>{
          const a=(store('sp_alarms')||[]).find(x=>x.id===id); if(a) SOUNDS[a.sound]();
        });
        item.querySelector('[data-act="delete"]').addEventListener('click', ()=>{
          store('sp_alarms', (store('sp_alarms')||[]).filter(x=>x.id!==id)); renderAlarms();
        });
      });
    }
    updateNext();
  }
  document.getElementById('alAdd').addEventListener('click', ()=>{
    const time = document.getElementById('alTime').value; if(!time) return;
    const label = document.getElementById('alLabel').value.trim();
    const sound = document.getElementById('alSound').value;
    const list = store('sp_alarms')||[];
    list.push({id:uid(), time, label, sound, firedToday:false});
    store('sp_alarms', list);
    document.getElementById('alLabel').value='';
    renderAlarms();
  });

  let lastMinuteChecked = '';
  function secondsUntil(hhmm){
    const [h,m] = hhmm.split(':').map(Number);
    const now = new Date();
    const target = new Date(now.getFullYear(),now.getMonth(),now.getDate(),h,m,0,0);
    if(target <= now) target.setDate(target.getDate()+1);
    return Math.round((target-now)/1000);
  }
  function updateNext(){
    const list = store('sp_alarms')||[];
    if(!list.length){ nextEl.textContent='—'; return; }
    let soonest = null;
    list.forEach(a=>{ const s = secondsUntil(a.time); if(soonest===null || s<soonest) soonest=s; });
    nextEl.textContent = fmtCountdown(soonest);

    const nowStr = `${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`;
    if(nowStr !== lastMinuteChecked){
      lastMinuteChecked = nowStr;
      list.forEach(a=>{ if(a.time===nowStr){ SOUNDS[a.sound](); } });
    }
  }
  const iv = setInterval(updateNext, 1000);

  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());

  renderAlarms();
  currentToolApi = { fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = ()=>clearInterval(iv);
}

/* ---------------------------------------------------------
   13. METRONOME
--------------------------------------------------------- */
function metronomeView(){
  app.innerHTML = `
  <div class="tool-shell" id="mtContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🎵</span><h1 data-i18n="nav_metronome">Metronome</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="metro-visual" id="metroVisual"></div>
      <div class="metro-bpm" id="bpmDisplay">100 <small style="font-size:.4em;color:var(--muted);" data-i18n="bpm">BPM</small></div>
      <input type="range" class="metro-slider" id="bpmSlider" min="30" max="240" value="100" data-i18n-aria-label="lbl_tempo_bpm" aria-label="Tempo, beats per minute">
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="start">Start</button>
        <button class="btn btn-ghost" id="btnTap" data-i18n="metronome_tap">Tap tempo</button>
      </div>
    </div>
  </div>`;
  const container=document.getElementById('mtContainer'), fsExit=document.getElementById('fsExit'),
    visual=document.getElementById('metroVisual'), bpmDisplay=document.getElementById('bpmDisplay'),
    slider=document.getElementById('bpmSlider'), btnStart=document.getElementById('btnStart');

  let bpm=100, running=false, timer=null, tapTimes=[];

  function setBpmLabel(){ bpmDisplay.childNodes[0].textContent = bpm+' '; }
  function beat(){
    SOUNDS.click();
    visual.style.transform='scale(0.82)';
    setTimeout(()=>visual.style.transform='scale(1)', 90);
    schedule();
  }
  function schedule(){ if(running) timer=setTimeout(beat, 60000/bpm); }
  function doToggle(){
    running=!running;
    btnStart.textContent = running ? t('stop') : t('start');
    btnStart.classList.toggle('btn-danger', running);
    if(running) beat(); else clearTimeout(timer);
  }
  slider.addEventListener('input', ()=>{ bpm=+slider.value; setBpmLabel(); });
  document.getElementById('btnTap').addEventListener('click', ()=>{
    const now=performance.now();
    tapTimes.push(now); if(tapTimes.length>5) tapTimes.shift();
    if(tapTimes.length>1){
      const diffs=[]; for(let i=1;i<tapTimes.length;i++) diffs.push(tapTimes[i]-tapTimes[i-1]);
      const avg = diffs.reduce((a,b)=>a+b,0)/diffs.length;
      bpm = Math.min(240, Math.max(30, Math.round(60000/avg)));
      slider.value=bpm; setBpmLabel();
    }
  });
  btnStart.addEventListener('click', doToggle);
  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());

  setBpmLabel();
  currentToolApi = { start:doToggle, fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = ()=>{ running=false; clearTimeout(timer); };
}

/* ---------------------------------------------------------
   14. CHESS CLOCK
--------------------------------------------------------- */
function chessView(){
  app.innerHTML = `
  <div class="tool-shell" id="chContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">♟️</span><h1 data-i18n="nav_chess">Chess Clock</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="field-row">
        <div class="field"><label for="chMinutes" data-i18n="chess_minutes">Minutes per side</label><input type="number" id="chMinutes" value="5" min="1"></div>
      </div>
      <div class="controls-row" style="margin-top:14px;">
        <button class="btn btn-primary" id="chStart" data-i18n="chess_start">Start game</button>
        <button class="btn btn-ghost" id="chReset" data-i18n="reset">Reset</button>
      </div>
      <p class="shortcuts-hint" data-i18n="tap_to_switch">Tap your side after each move</p>
      <div class="chess-wrap" style="margin-top:22px;">
        <div class="chess-side" id="chSide1"><div class="cs-time" id="chTime1">05:00</div><div class="cs-label" data-i18n="chess_p1">Player 1</div></div>
        <div class="chess-side" id="chSide2"><div class="cs-time" id="chTime2">05:00</div><div class="cs-label" data-i18n="chess_p2">Player 2</div></div>
      </div>
    </div>
  </div>`;
  const container=document.getElementById('chContainer'), fsExit=document.getElementById('fsExit');
  const side1=document.getElementById('chSide1'), side2=document.getElementById('chSide2');
  const time1=document.getElementById('chTime1'), time2=document.getElementById('chTime2');

  let secs1=300, secs2=300, active=0, running=false, iv=null;

  function fmt(s){ s=Math.max(0,s); return `${pad(Math.floor(s/60))}:${pad(s%60)}`; }
  function draw(){
    time1.textContent=fmt(secs1); time2.textContent=fmt(secs2);
    side1.classList.toggle('active', active===1 && running);
    side2.classList.toggle('active', active===2 && running);
    side1.classList.toggle('low', secs1<=30);
    side2.classList.toggle('low', secs2<=30);
  }
  function tick(){
    if(active===1) secs1--; else if(active===2) secs2--;
    if(secs1<=0 || secs2<=0){ running=false; clearInterval(iv); }
    draw();
  }
  function switchTo(player){
    if(!running) return;
    active = player; // just switched — the OTHER player's clock now runs? No: tapping your own side after your move passes turn to opponent
  }
  side1.addEventListener('click', ()=>{ if(running && active===1){ active=2; draw(); } });
  side2.addEventListener('click', ()=>{ if(running && active===2){ active=1; draw(); } });

  document.getElementById('chStart').addEventListener('click', (e)=>{
    if(!running){
      const mins = Math.max(1, +document.getElementById('chMinutes').value||5);
      if(secs1===secs2 && (secs1===300 && !running) && document.getElementById('chMinutes')._touched!==true){
        // keep as-is unless changed
      }
      running=true; active = active||1;
      e.target.textContent = t('stop'); e.target.classList.add('btn-danger');
      iv = setInterval(tick,1000);
    } else {
      running=false; clearInterval(iv);
      e.target.textContent = t('chess_start'); e.target.classList.remove('btn-danger');
    }
    draw();
  });
  document.getElementById('chMinutes').addEventListener('input', (e)=>{
    e.target._touched=true;
    const mins = Math.max(1, +e.target.value||5);
    secs1=mins*60; secs2=mins*60; draw();
  });
  document.getElementById('chReset').addEventListener('click', ()=>{
    running=false; clearInterval(iv); active=0;
    const mins = Math.max(1, +document.getElementById('chMinutes').value||5);
    secs1=mins*60; secs2=mins*60;
    document.getElementById('chStart').textContent=t('chess_start');
    document.getElementById('chStart').classList.remove('btn-danger');
    draw();
  });

  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());

  draw();
  currentToolApi = { fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = ()=>{ running=false; if(iv) clearInterval(iv); };
}

/* ---------------------------------------------------------
   15. TALLY COUNTER
--------------------------------------------------------- */
function tallyView(){
  app.innerHTML = `
  <div class="tool-shell" id="tlContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🔢</span><h1 data-i18n="nav_tally">Tally Counter</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="tally-count" id="tlCount">0</div>
      <div class="tally-btns">
        <button class="tally-dec" id="tlDec">−</button>
        <button class="tally-inc" id="tlInc">+</button>
      </div>
      <div class="controls-row">
        <button class="btn btn-ghost" id="tlReset" data-i18n="tally_reset">Reset</button>
      </div>
      <p class="shortcuts-hint"><kbd>+</kbd> / <kbd>-</kbd> · <kbd>R</kbd> ${t('sc_reset')} · <kbd>F</kbd> ${t('sc_fullscreen')}</p>
    </div>
  </div>`;
  let count=0;
  const countEl=document.getElementById('tlCount'), container=document.getElementById('tlContainer'), fsExit=document.getElementById('fsExit');
  function draw(){ countEl.textContent=count; }
  function inc(){ count++; draw(); }
  function dec(){ count=Math.max(0,count-1); draw(); }
  function reset(){ count=0; draw(); }
  document.getElementById('tlInc').addEventListener('click', inc);
  document.getElementById('tlDec').addEventListener('click', dec);
  document.getElementById('tlReset').addEventListener('click', reset);
  document.getElementById('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());
  draw();
  currentToolApi = { inc, dec, reset, fullscreen:()=>document.getElementById('fsBtn').click() };
  currentTeardown = null;
}


/* ---------------------------------------------------------
   POMODORO TIMER  (focus / short break / long break cycle)
--------------------------------------------------------- */
function pomodoroView(){
  const cfg = Object.assign({focus:25, short:5, long:15, every:4}, store('sp_pomodoro')||{});
  const baseTitle = document.title;
  app.innerHTML = `
  <div class="tool-shell" id="pmContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🍅</span><h1>Pomodoro Timer</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="status-label" id="pmPhase">Focus</div>
      <div class="big-display" id="pmTime" role="timer" aria-live="polite">25:00</div>
      <div class="status-label" id="pmCycle"></div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="start">Start</button>
        <button class="btn btn-ghost" id="btnSkip">Skip</button>
        <button class="btn btn-ghost" id="btnReset" data-i18n="reset">Reset</button>
      </div>
      <div class="field-row" style="flex-wrap:wrap;gap:14px;justify-content:center;">
        <label class="si-sub">Focus (min)<br><input class="text-input" style="max-width:90px;text-align:center;" id="pmFocus" type="number" min="1" max="180" value="${cfg.focus}"></label>
        <label class="si-sub">Short break<br><input class="text-input" style="max-width:90px;text-align:center;" id="pmShort" type="number" min="1" max="60" value="${cfg.short}"></label>
        <label class="si-sub">Long break<br><input class="text-input" style="max-width:90px;text-align:center;" id="pmLong" type="number" min="1" max="90" value="${cfg.long}"></label>
        <label class="si-sub">Sessions per round<br><input class="text-input" style="max-width:90px;text-align:center;" id="pmEvery" type="number" min="1" max="12" value="${cfg.every}"></label>
      </div>
    </div>
  </div>`;

  const NAMES = {focus:'Focus', short:'Short break', long:'Long break'};
  const $ = id => document.getElementById(id);
  let phase='focus', done=0, running=false, iv=null, endAt=0;
  const secs = p => Math.max(1, cfg[p]||1) * 60;
  let remaining = secs('focus');
  const mmss = s => pad(Math.floor(s/60)) + ':' + pad(s%60);

  function draw(){
    $('pmTime').textContent = mmss(remaining);
    $('pmPhase').textContent = NAMES[phase];
    $('pmCycle').textContent = phase==='focus'
      ? 'Session ' + (done % cfg.every + 1) + ' of ' + cfg.every
      : done + ' focus session' + (done===1?'':'s') + ' done';
    document.title = running ? mmss(remaining) + ' · ' + NAMES[phase] + ' | StopwatchPro' : baseTitle;
  }
  function next(){
    if(phase==='focus'){ done++; phase = (done % cfg.every===0) ? 'long' : 'short'; SOUNDS.chime(); }
    else { phase='focus'; SOUNDS.digital(); }
    remaining = secs(phase);
    if(running) endAt = Date.now() + remaining*1000;
    draw();
  }
  function tick(){
    remaining = Math.max(0, Math.ceil((endAt-Date.now())/1000));
    if(remaining<=0) next(); else draw();
  }
  function start(){
    running=true; endAt = Date.now()+remaining*1000; iv=setInterval(tick,250);
    $('btnStart').textContent=t('stop'); $('btnStart').classList.add('btn-danger'); draw();
  }
  function stop(){
    running=false; if(iv) clearInterval(iv);
    $('btnStart').textContent=t('resume'); $('btnStart').classList.remove('btn-danger'); draw();
  }
  function toggle(){ running ? stop() : start(); }
  function reset(){
    stop(); phase='focus'; done=0; remaining=secs('focus');
    $('btnStart').textContent=t('start'); draw();
  }
  $('btnStart').addEventListener('click', toggle);
  $('btnSkip').addEventListener('click', next);
  $('btnReset').addEventListener('click', reset);
  [['pmFocus','focus',180],['pmShort','short',60],['pmLong','long',90],['pmEvery','every',12]].forEach(([id,key,max])=>{
    $(id).addEventListener('change', e=>{
      cfg[key] = Math.min(max, Math.max(1, Math.round(+e.target.value||1)));
      e.target.value = cfg[key];
      store('sp_pomodoro', cfg);
      if(!running && key!=='every') remaining = secs(phase);
      draw();
    });
  });
  $('fsBtn').addEventListener('click', ()=>{ toggleFullscreen($('pmContainer')); $('fsExit').style.display='block'; });
  $('fsExit').addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());

  draw();
  currentToolApi = { start:toggle, reset, fullscreen:()=>$('fsBtn').click() };
  currentTeardown = ()=>{ if(iv) clearInterval(iv); document.title = baseTitle; };
}

/* ---------------------------------------------------------
   SPEECH TIMER  (green / amber / red speaking lights + overtime)
--------------------------------------------------------- */
function speechView(){
  const cfg = Object.assign({target:5, warn:1}, store('sp_speech')||{});
  app.innerHTML = `
  <div class="tool-shell" id="stContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🎤</span><h1 data-i18n="nav_speech">Speech Timer</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="lamp-row">
        <span class="lamp lamp-green" id="lampGreen" role="img" aria-label="${t('st_lamp_green')}"></span>
        <span class="lamp lamp-amber" id="lampAmber" role="img" aria-label="${t('st_lamp_amber')}"></span>
        <span class="lamp lamp-red" id="lampRed" role="img" aria-label="${t('st_lamp_red')}"></span>
      </div>
      <div class="big-display" id="stTime" role="timer" aria-live="polite">05:00</div>
      <div class="status-label" id="stStatus" aria-live="polite">Ready — press Start</div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="start">Start</button>
        <button class="btn btn-ghost" id="btnReset" data-i18n="reset">Reset</button>
      </div>
      <div class="field-row">
        <label class="field"><span data-i18n="st_target">Speaking time (minutes)</span>
          <input id="stTarget" type="number" min="1" max="120" step="1" value="${cfg.target}"></label>
        <label class="field"><span data-i18n="st_warn">Amber warning (minutes before the end)</span>
          <input id="stWarn" type="number" min="0" max="30" step="1" value="${cfg.warn}"></label>
      </div>
    </div>
  </div>`;
  const $ = id => document.getElementById(id);
  const container = $('stContainer'), fsExit = $('fsExit');
  let running = false, endAt = 0, remaining = cfg.target*60, iv = null, over = 0;
  const mmss = s => pad(Math.floor(s/60)) + ':' + pad(s%60);

  function phase(){
    if(over > 0) return 'red';
    if(remaining <= Math.max(0, cfg.warn)*60) return 'amber';
    return 'green';
  }
  function draw(){
    $('stTime').textContent = over > 0 ? '+' + mmss(over) : mmss(remaining);
    const p = phase();
    $('lampGreen').classList.toggle('on', p==='green');
    $('lampAmber').classList.toggle('on', p==='amber');
    $('lampRed').classList.toggle('on', p==='red');
    $('stStatus').textContent = t(p==='green' ? 'st_green' : p==='amber' ? 'st_amber' : 'st_red');
    container.style.setProperty('--accent', p==='green' ? '#157a4c' : p==='amber' ? '#b57612' : '#c2263c');
  }
  function tick(){
    const left = endAt - Date.now();
    if(left > 0){ remaining = Math.ceil(left/1000); over = 0; }
    else { remaining = 0; over = Math.floor(-left/1000) + 1; }
    draw();
  }
  function start(){
    running = true;
    endAt = Date.now() + (over > 0 ? -over*1000 : remaining*1000);
    if(over > 0) endAt = Date.now() - over*1000;
    iv = setInterval(tick, 200);
    $('btnStart').textContent = t('pause'); $('btnStart').classList.add('btn-danger');
    draw();
  }
  function stop(){
    running = false; if(iv) clearInterval(iv); iv = null;
    $('btnStart').textContent = t('resume'); $('btnStart').classList.remove('btn-danger');
  }
  function toggle(){ running ? stop() : start(); }
  function reset(){
    stop(); remaining = Math.max(1, cfg.target)*60; over = 0;
    $('btnStart').textContent = t('start');
    container.style.removeProperty('--accent');
    draw();
  }
  function readCfg(){
    cfg.target = Math.min(120, Math.max(1, Math.round(+$('stTarget').value || 1)));
    cfg.warn = Math.min(30, Math.max(0, Math.round(+$('stWarn').value || 0)));
    $('stTarget').value = cfg.target; $('stWarn').value = cfg.warn;
    store('sp_speech', cfg);
    if(!running) reset(); else draw();
  }
  $('btnStart').addEventListener('click', toggle);
  $('btnReset').addEventListener('click', reset);
  $('stTarget').addEventListener('change', readCfg);
  $('stWarn').addEventListener('change', readCfg);
  $('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());
  draw();
  currentToolApi = { start:toggle, reset, fullscreen:()=>$('fsBtn').click() };
  currentTeardown = ()=>{ if(iv) clearInterval(iv); };
}

/* ---------------------------------------------------------
   REACTION TIME TEST  (five trials, best and average)
--------------------------------------------------------- */
function reactionView(){
  app.innerHTML = `
  <div class="tool-shell" id="rtContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">⚡</span><h1 data-i18n="nav_reaction">Reaction Test</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <button class="reaction-pad" id="rtPad" type="button">
        <span class="reaction-msg" id="rtMsg" aria-live="polite">Press Start, then click the panel as soon as it turns green.</span>
        <span class="reaction-ms" id="rtMs"></span>
      </button>
      <div class="rt-stats">
        <div class="rt-stat"><span class="rt-k" data-i18n="rt_last">Last</span><span class="rt-v" id="rtLast">—</span></div>
        <div class="rt-stat"><span class="rt-k" data-i18n="rt_best">Best</span><span class="rt-v" id="rtBest">—</span></div>
        <div class="rt-stat"><span class="rt-k" data-i18n="rt_avg">Average</span><span class="rt-v" id="rtAvg">—</span></div>
      </div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="start">Start</button>
        <button class="btn btn-ghost" id="btnReset" data-i18n="reset">Reset</button>
      </div>
    </div>
  </div>`;
  const $ = id => document.getElementById(id);
  const pad = $('rtPad'), msg = $('rtMsg'), ms = $('rtMs');
  const container = $('rtContainer'), fsExit = $('fsExit');
  let state = 'idle', timer = null, goAt = 0, rounds = [];

  function setPad(cls, key, value){
    pad.className = 'reaction-pad ' + cls;
    msg.textContent = key ? t(key) : '';
    msg.removeAttribute('data-i18n');
    ms.textContent = value || '';
  }
  function stats(){
    $('rtLast').textContent = rounds.length ? rounds[rounds.length-1] + ' ' + t('rt_ms') : '—';
    $('rtBest').textContent = rounds.length ? Math.min.apply(null, rounds) + ' ' + t('rt_ms') : '—';
    const avg = rounds.length ? Math.round(rounds.reduce((a,b)=>a+b,0)/rounds.length) : 0;
    $('rtAvg').textContent = rounds.length ? avg + ' ' + t('rt_ms') : '—';
  }
  function arm(){
    state = 'wait';
    setPad('wait', 'rt_wait', '');
    clearTimeout(timer);
    timer = setTimeout(()=>{ state = 'go'; goAt = performance.now(); setPad('go', 'rt_go', ''); }, 1500 + Math.random()*3000);
  }
  function finish(){
    state = 'done';
    clearTimeout(timer);
    setPad('idle', 'rt_done', '');
    $('btnStart').textContent = t('start');
  }
  function start(){
    rounds = []; stats();
    $('btnStart').textContent = t('pause');
    arm();
  }
  function reset(){
    clearTimeout(timer); state = 'idle'; rounds = [];
    setPad('idle', 'rt_ready', '');
    $('btnStart').textContent = t('start');
    stats();
  }
  pad.addEventListener('click', ()=>{
    if(state === 'wait'){
      clearTimeout(timer); state = 'early';
      setPad('early', 'rt_early', '');
      timer = setTimeout(()=>{ if(state === 'early') arm(); }, 1200);
      return;
    }
    if(state !== 'go') return;
    const value = Math.max(1, Math.round(performance.now() - goAt));
    rounds.push(value);
    stats();
    if(rounds.length >= 5) finish();
    else arm();
  });
  $('btnStart').addEventListener('click', ()=>{ if(state === 'wait' || state === 'go') reset(); start(); });
  $('btnReset').addEventListener('click', reset);
  $('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());
  reset();
  currentToolApi = { start, reset, fullscreen:()=>$('fsBtn').click() };
  currentTeardown = ()=>{ clearTimeout(timer); };
}

/* ---------------------------------------------------------
   WORK HOURS CALCULATOR  (shift length, decimal hours, pay)
--------------------------------------------------------- */
function hoursView(){
  const cfg = Object.assign({start:'09:00', end:'17:00', brk:30, rate:''}, store('sp_hours')||{});
  app.innerHTML = `
  <div class="tool-shell" id="whContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🧾</span><h1 data-i18n="nav_hours">Work Hours Calculator</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="field-row">
        <label class="field"><span data-i18n="wh_start">Start time</span><input id="whStart" type="time" value="${cfg.start}"></label>
        <label class="field"><span data-i18n="wh_end">End time</span><input id="whEnd" type="time" value="${cfg.end}"></label>
        <label class="field"><span data-i18n="wh_break">Unpaid break (minutes)</span><input id="whBreak" type="number" min="0" max="480" step="5" value="${cfg.brk}"></label>
        <label class="field"><span data-i18n="wh_rate">Hourly rate (optional)</span><input id="whRate" type="number" min="0" step="0.01" value="${cfg.rate}"></label>
      </div>
      <div class="controls-row"><button class="btn btn-primary" id="btnCalc" data-i18n="wh_calc">Calculate</button></div>
      <div class="wh-results" aria-live="polite">
        <div class="wh-result"><span class="wh-k" data-i18n="wh_total">Total time</span><span class="wh-v" id="whTotal">—</span></div>
        <div class="wh-result"><span class="wh-k" data-i18n="wh_decimal">Decimal hours</span><span class="wh-v" id="whDecimal">—</span></div>
        <div class="wh-result"><span class="wh-k" data-i18n="wh_pay">Estimated pay</span><span class="wh-v" id="whPay">—</span></div>
      </div>
      <p class="status-label" id="whNote" aria-live="polite"></p>
    </div>
  </div>`;
  const $ = id => document.getElementById(id);
  const container = $('whContainer'), fsExit = $('fsExit');
  function read(){
    cfg.start = $('whStart').value; cfg.end = $('whEnd').value;
    cfg.brk = Math.max(0, Math.min(480, Math.round(+$('whBreak').value || 0)));
    cfg.rate = $('whRate').value === '' ? '' : Math.max(0, +$('whRate').value || 0);
    $('whBreak').value = cfg.brk;
    store('sp_hours', cfg);
  }
  function calc(){
    read();
    const s = cfg.start, e = cfg.end;
    if(!s || !e){
      $('whTotal').textContent = '—'; $('whDecimal').textContent = '—'; $('whPay').textContent = '—';
      $('whNote').textContent = t('wh_invalid');
      return;
    }
    const sh = +s.split(':')[0], sm = +s.split(':')[1];
    const eh = +e.split(':')[0], em = +e.split(':')[1];
    let mins = (eh*60 + em) - (sh*60 + sm);
    const overnight = mins < 0;
    if(overnight) mins += 1440;
    mins = Math.max(0, mins - cfg.brk);
    const dec = mins/60;
    $('whTotal').textContent = Math.floor(mins/60) + 'h ' + pad(mins%60) + 'm';
    $('whDecimal').textContent = dec.toFixed(2);
    $('whPay').textContent = cfg.rate !== '' ? (dec * cfg.rate).toFixed(2) : '—';
    $('whNote').textContent = overnight ? '24h' : '';
  }
  $('btnCalc').addEventListener('click', calc);
  ['whStart','whEnd','whBreak','whRate'].forEach(id=>$(id).addEventListener('change', calc));
  $('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());
  calc();
  currentToolApi = { start:calc, reset:calc, fullscreen:()=>$('fsBtn').click() };
  currentTeardown = null;
}

/* ---------------------------------------------------------
   DATE COUNTDOWN  (days, hours, minutes and seconds to a date)
--------------------------------------------------------- */
function dateCountView(){
  const saved = store('sp_datecount') || {date:'', time:''};
  app.innerHTML = `
  <div class="tool-shell" id="dcContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">📅</span><h1 data-i18n="nav_datecount">Date Countdown</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="field-row">
        <label class="field"><span data-i18n="dc_date">Target date</span><input id="dcDate" type="date" value="${saved.date || ''}"></label>
        <label class="field"><span data-i18n="dc_time">Time (optional)</span><input id="dcTime" type="time" value="${saved.time || ''}"></label>
      </div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnSet" data-i18n="dc_set">Set countdown</button>
        <button class="btn btn-ghost" id="btnClear" data-i18n="dc_clear">Clear</button>
      </div>
      <div class="dc-grid" aria-live="polite">
        <div class="dc-cell"><span class="dc-num" id="dcDays">0</span><span class="dc-lab" data-i18n="dc_days">Days</span></div>
        <div class="dc-cell"><span class="dc-num" id="dcHours">0</span><span class="dc-lab" data-i18n="dc_hours">Hours</span></div>
        <div class="dc-cell"><span class="dc-num" id="dcMins">0</span><span class="dc-lab" data-i18n="dc_minutes">Minutes</span></div>
        <div class="dc-cell"><span class="dc-num" id="dcSecs">0</span><span class="dc-lab" data-i18n="dc_seconds">Seconds</span></div>
      </div>
      <p class="status-label" id="dcNote" aria-live="polite"></p>
    </div>
  </div>`;
  const $ = id => document.getElementById(id);
  const container = $('dcContainer'), fsExit = $('fsExit');
  let target = 0, iv = null;

  function setTarget(value, time){
    if(!value){ target = 0; draw(); return; }
    target = new Date(value + 'T' + (time || '00:00')).getTime();
    if(isNaN(target)) target = 0;
    draw();
  }
  function draw(){
    if(!target){
      $('dcDays').textContent = '0'; $('dcHours').textContent = '0';
      $('dcMins').textContent = '0'; $('dcSecs').textContent = '0';
      $('dcNote').textContent = t('dc_none');
      return;
    }
    const diff = Math.abs(target - Date.now());
    const total = Math.floor(diff/1000);
    $('dcDays').textContent = Math.floor(total/86400);
    $('dcHours').textContent = Math.floor(total%86400/3600);
    $('dcMins').textContent = Math.floor(total%3600/60);
    $('dcSecs').textContent = total%60;
    $('dcNote').textContent = target > Date.now() ? '' : t('dc_past');
  }
  function apply(){
    const value = $('dcDate').value, time = $('dcTime').value;
    store('sp_datecount', {date:value, time:time});
    setTarget(value, time);
  }
  $('btnSet').addEventListener('click', apply);
  $('dcDate').addEventListener('change', apply);
  $('dcTime').addEventListener('change', apply);
  $('btnClear').addEventListener('click', ()=>{
    $('dcDate').value = ''; $('dcTime').value = '';
    store('sp_datecount', {date:'', time:''});
    setTarget('');
  });
  $('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());
  iv = setInterval(draw, 1000);
  setTarget(saved.date || '', saved.time || '');
  currentToolApi = { start:apply, reset:draw, fullscreen:()=>$('fsBtn').click() };
  currentTeardown = ()=>{ if(iv) clearInterval(iv); };
}

/* ---------------------------------------------------------
   BREATHING TIMER  (guided breathing with adjustable phases)
--------------------------------------------------------- */
function breatheView(){
  const cfg = Object.assign({in:4, hi:4, out:4, ho:4}, store('sp_breathe')||{});
  app.innerHTML = `
  <div class="tool-shell" id="brContainer">
    <div class="tool-header">
      <div class="tool-title"><span class="ti">🫁</span><h1 data-i18n="nav_breathe">Breathing Timer</h1></div>
      <div class="tool-actions"><button id="fsBtn">⛶ <span data-i18n="fullscreen">Full screen</span></button></div>
    </div>
    <div class="tool-card">
      <button class="fs-exit" id="fsExit" style="display:none;">✕</button>
      <div class="breath-stage">
        <div class="breath-circle" id="brCircle"><span class="breath-phase" id="brPhase" aria-live="polite">Inhale</span><span class="breath-left" id="brLeft">4</span></div>
      </div>
      <div class="status-label"><span data-i18n="br_cycle">Cycles completed</span>: <span id="brCycles">0</span></div>
      <div class="controls-row">
        <button class="btn btn-primary" id="btnStart" data-i18n="br_start">Start breathing</button>
        <button class="btn btn-ghost" id="btnReset" data-i18n="reset">Reset</button>
      </div>
      <div class="field-row">
        <label class="field"><span data-i18n="br_in">Inhale (s)</span><input id="brIn" type="number" min="1" max="20" value="${cfg.in}"></label>
        <label class="field"><span data-i18n="br_hi">Hold in (s)</span><input id="brHi" type="number" min="0" max="20" value="${cfg.hi}"></label>
        <label class="field"><span data-i18n="br_out">Exhale (s)</span><input id="brOut" type="number" min="1" max="20" value="${cfg.out}"></label>
        <label class="field"><span data-i18n="br_ho">Hold out (s)</span><input id="brHo" type="number" min="0" max="20" value="${cfg.ho}"></label>
      </div>
    </div>
  </div>`;
  const $ = id => document.getElementById(id);
  const container = $('brContainer'), fsExit = $('fsExit'), circle = $('brCircle');
  const order = ['in','hi','out','ho'];
  const keys = {in:'br_inhale', hi:'br_hold_in', out:'br_exhale', ho:'br_hold_out'};
  let step = 0, left = cfg.in, running = false, iv = null, endAt = 0, cycles = 0;

  function phaseSeconds(key){ return Math.max(0, Math.round(cfg[key] || 0)); }
  function paint(){
    const key = order[step];
    const secs = phaseSeconds(key);
    $('brPhase').textContent = t(keys[key]);
    $('brLeft').textContent = Math.max(0, Math.ceil(left));
    circle.className = 'breath-circle ' + key;
    circle.style.transitionDuration = Math.max(0.2, secs) + 's';
    $('brCycles').textContent = cycles;
  }
  function nextPhase(){
    step = (step + 1) % 4;
    if(step === 0) cycles++;
    if(phaseSeconds(order[step]) === 0) return nextPhase();
    left = phaseSeconds(order[step]);
    endAt = Date.now() + left*1000;
    paint();
  }
  function tick(){
    left = (endAt - Date.now())/1000;
    if(left <= 0){ nextPhase(); return; }
    paint();
  }
  function start(){
    if(running) return;
    running = true;
    if(phaseSeconds(order[step]) === 0) step = 0;
    left = phaseSeconds(order[step]);
    endAt = Date.now() + left*1000;
    iv = setInterval(tick, 200);
    $('btnStart').textContent = t('pause'); $('btnStart').classList.add('btn-danger');
    paint();
  }
  function stop(){
    running = false; if(iv) clearInterval(iv); iv = null;
    $('btnStart').textContent = t('br_start'); $('btnStart').classList.remove('btn-danger');
  }
  function reset(){
    stop(); step = 0; cycles = 0; left = phaseSeconds('in');
    circle.className = 'breath-circle in'; circle.style.transitionDuration = '0.4s';
    paint();
  }
  function readCfg(){
    ['in','hi','out','ho'].forEach(key=>{
      const max = key === 'in' || key === 'out' ? 20 : 20;
      const min = key === 'in' || key === 'out' ? 1 : 0;
      cfg[key] = Math.min(max, Math.max(min, Math.round(+$('br' + key.charAt(0).toUpperCase() + key.slice(1)).value || min)));
      $('br' + key.charAt(0).toUpperCase() + key.slice(1)).value = cfg[key];
    });
    store('sp_breathe', cfg);
    if(!running) reset();
  }
  $('btnStart').addEventListener('click', ()=>{ running ? stop() : start(); });
  $('btnReset').addEventListener('click', reset);
  ['brIn','brHi','brOut','brHo'].forEach(id=>$(id).addEventListener('change', readCfg));
  $('fsBtn').addEventListener('click', ()=>{ toggleFullscreen(container); fsExit.style.display='block'; });
  fsExit.addEventListener('click', ()=>document.exitFullscreen && document.exitFullscreen());
  reset();
  currentToolApi = { start:()=>{ running ? stop() : start(); }, reset, fullscreen:()=>$('fsBtn').click() };
  currentTeardown = ()=>{ if(iv) clearInterval(iv); };
}

/* ---------------------------------------------------------
   16. VIEW MAP + GLOBAL KEYBOARD SHORTCUTS
--------------------------------------------------------- */
const VIEWS = {
  stopwatch:()=>stopwatchView('stopwatch'),
  splits:()=>stopwatchView('splits'),
  countdown:countdownView,
  interval:intervalView,
  clock:clockView,
  alarm:alarmView,
  metronome:metronomeView,
  chess:chessView,
  tally:tallyView,
  speech:speechView,
  reaction:reactionView,
  hours:hoursView,
  datecount:dateCountView,
  breathe:breatheView,
  pomodoro:pomodoroView,
};

document.addEventListener('keydown', (e)=>{
  const tag = document.activeElement.tagName;
  if(tag==='INPUT' || tag==='TEXTAREA' || tag==='SELECT' || tag==='BUTTON') return;
  if(e.code==='Space'){ e.preventDefault(); currentToolApi.start && currentToolApi.start(); }
  else if(e.key==='l' || e.key==='L'){ currentToolApi.lap && currentToolApi.lap(); }
  else if(e.key==='r' || e.key==='R'){ currentToolApi.reset && currentToolApi.reset(); }
  else if(e.key==='f' || e.key==='F'){ currentToolApi.fullscreen && currentToolApi.fullscreen(); }
  else if(e.key==='+' || e.key==='='){ currentToolApi.inc && currentToolApi.inc(); }
  else if(e.key==='-'){ currentToolApi.dec && currentToolApi.dec(); }
  else if(e.key==='Escape' && document.fullscreenElement){ document.exitFullscreen(); }
});

/* ---------------------------------------------------------
   17. LANGUAGE SWITCH (no reload)
--------------------------------------------------------- */
document.getElementById('langSelect').addEventListener('change', (e)=>{
  LANG = e.target.value;
  localStorage.setItem('sp_lang', LANG);
  render();
});

/* ---------------------------------------------------------
   18. INIT
--------------------------------------------------------- */
/* The footer year span exists on the home page but not on the standalone
   tool pages, so a missing node must not stop the app from rendering. */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
loadTheme();
renderPresets();
render();

})();
