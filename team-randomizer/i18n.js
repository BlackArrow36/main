/*
 * Team Randomizer – translations and the tiny i18n helper.
 *
 * To add a language, copy the `en` block, change its key to the language's
 * ISO 639-1 code (e.g. `fr`), set `_name` to the language's own name and
 * translate every string. Placeholders like {name} or {count} must be kept.
 * Missing keys fall back to English (and are reported in the console).
 * See README.md → "Adding a language".
 */
(function () {
    'use strict';

    const TRANSLATIONS = {
        en: {
            _name: 'English',
            appTitle: 'Team Randomizer',
            allProjects: 'All projects',
            language: 'Language',
            theme: 'Theme',
            themeSystem: 'System default',
            themeDark: 'Dark',
            themeLight: 'Light',
            themeOcean: 'Ocean',
            themeForest: 'Forest',
            themeSepia: 'Sepia',

            teamCount: 'Number of teams',
            playerCount: 'Players: {count}',
            clearList: 'Clear',
            clearListTitle: 'Remove all players from the list',
            confirmClearList: 'Remove all players from the list ({count})?',
            emptyListHint: 'No players yet. Type a name below (or paste a whole list into the box), use "Import list…", or add saved players from the side panel.',
            playerName: 'Player name',
            addPlaceholder: 'Name or a list',
            add: 'Add',
            removePlayer: 'Remove {name}',
            importList: 'Import list…',
            roll: 'Roll teams',

            rolledTeams: 'Rolled teams',
            teamName: 'Team {n}',
            dragHint: 'Tip: drag players between teams to adjust them.',

            errDuplicate: '"{name}" is already on the list.',
            errTeamCount: 'The number of teams must be a whole number of at least 2.',
            errEmptyList: 'The player list is empty.',
            errNotEnoughPlayers: 'Not enough players for that many teams (players: {players}, teams: {teams}).',
            confirmUnequal: 'The players can\'t be split evenly – some teams will have one more player. Continue?',
            addedSummary: 'Added: {added}. Skipped (already on the list): {skipped}.',

            panelTitle: 'Frequently used',
            panelHint: 'Everyone you roll with is saved here automatically. Drag players into folders to organise them.',
            togglePanel: 'Show or hide frequently used players',
            rootFolder: 'Folders',
            generalFolder: 'General',
            newFolder: 'New folder',
            addFolder: 'Create a new folder',
            folderName: 'Folder name',
            emptyFolder: '(empty)',
            loadFolder: 'Add everyone from this folder to the list',
            loadPlayer: 'Add {name} to the list',
            deleteFolder: 'Delete this folder',
            confirmDeleteFolder: 'Delete folder "{name}"? Players saved in it will be removed too ({count}).',
            clearFolder: 'Clear this folder',
            confirmClearFolder: 'Remove all players and subfolders from "{name}"?',
            deleteSaved: 'Remove {name} from saved players',
            confirmDeleteSaved: 'Remove "{name}" from saved players?',
            errFolderName: 'Folder names must be unique and can\'t be empty.',

            importTitle: 'Import players',
            importHelp: 'Paste names separated by new lines, commas or semicolons – for example a list copied from a group chat or a spreadsheet column. Numbering ("1.", "2)") and bullets ("-", "•") are removed automatically.',
            importPlaceholder: '1. Alice\n2. Bob\n3. Charlie',
            importFile: '…or load a .txt / .csv file (you can also drop a file anywhere on the page):',
            importReplace: 'Replace the current list',
            importFound: 'Names found: {count}',
            cancel: 'Cancel',
            import: 'Import',
            errFileRead: 'Could not read the file.',
            errImportEmpty: 'No names found – paste or load a list first.',

            storageUnavailable: 'Your browser blocks local storage, so lists and settings won\'t be remembered after you close the page.',
            footerCredit: 'Made with love and care by',
        },

        pl: {
            _name: 'Polski',
            appTitle: 'Losowanie drużyn',
            allProjects: 'Wszystkie projekty',
            language: 'Język',
            theme: 'Motyw',
            themeSystem: 'Systemowy',
            themeDark: 'Ciemny',
            themeLight: 'Jasny',
            themeOcean: 'Ocean',
            themeForest: 'Las',
            themeSepia: 'Sepia',

            teamCount: 'Liczba drużyn',
            playerCount: 'Gracze: {count}',
            clearList: 'Wyczyść',
            clearListTitle: 'Usuń wszystkich graczy z listy',
            confirmClearList: 'Usunąć wszystkich graczy z listy ({count})?',
            emptyListHint: 'Brak graczy. Wpisz imię poniżej (albo wklej do pola całą listę), użyj „Importuj listę…” lub dodaj zapisanych graczy z panelu bocznego.',
            playerName: 'Imię gracza',
            addPlaceholder: 'Imię lub lista',
            add: 'Dodaj',
            removePlayer: 'Usuń: {name}',
            importList: 'Importuj listę…',
            roll: 'Losuj',

            rolledTeams: 'Wylosowane drużyny',
            teamName: 'Drużyna {n}',
            dragHint: 'Wskazówka: przeciągaj graczy między drużynami, aby je poprawić.',

            errDuplicate: '„{name}” jest już na liście.',
            errTeamCount: 'Liczba drużyn musi być liczbą całkowitą nie mniejszą niż 2.',
            errEmptyList: 'Lista graczy jest pusta.',
            errNotEnoughPlayers: 'Za mało graczy na tyle drużyn (gracze: {players}, drużyny: {teams}).',
            confirmUnequal: 'Nie da się podzielić graczy po równo – niektóre drużyny będą miały o jednego gracza więcej. Kontynuować?',
            addedSummary: 'Dodano: {added}. Pominięto (już na liście): {skipped}.',

            panelTitle: 'Często używane',
            panelHint: 'Wszyscy, z którymi losujesz, zapisują się tu automatycznie. Przeciągaj graczy do folderów, aby je uporządkować.',
            togglePanel: 'Pokaż lub ukryj często używanych graczy',
            rootFolder: 'Foldery',
            generalFolder: 'Ogólne',
            newFolder: 'Nowy folder',
            addFolder: 'Utwórz nowy folder',
            folderName: 'Nazwa folderu',
            emptyFolder: '(pusty)',
            loadFolder: 'Dodaj wszystkich z tego folderu do listy',
            loadPlayer: 'Dodaj do listy: {name}',
            deleteFolder: 'Usuń ten folder',
            confirmDeleteFolder: 'Usunąć folder „{name}”? Zapisani w nim gracze też zostaną usunięci ({count}).',
            clearFolder: 'Wyczyść ten folder',
            confirmClearFolder: 'Usunąć wszystkich graczy i podfoldery z „{name}”?',
            deleteSaved: 'Usuń z zapisanych: {name}',
            confirmDeleteSaved: 'Usunąć „{name}” z zapisanych graczy?',
            errFolderName: 'Nazwa folderu musi być unikalna i nie może być pusta.',

            importTitle: 'Importuj graczy',
            importHelp: 'Wklej imiona oddzielone nowymi liniami, przecinkami lub średnikami – np. listę skopiowaną z czatu grupowego albo kolumnę z arkusza. Numeracja („1.”, „2)”) i punktory („-”, „•”) są usuwane automatycznie.',
            importPlaceholder: '1. Anna\n2. Bartek\n3. Celina',
            importFile: '…albo wczytaj plik .txt / .csv (plik możesz też upuścić w dowolnym miejscu strony):',
            importReplace: 'Zastąp obecną listę',
            importFound: 'Znalezione imiona: {count}',
            cancel: 'Anuluj',
            import: 'Importuj',
            errFileRead: 'Nie udało się odczytać pliku.',
            errImportEmpty: 'Nie znaleziono imion – najpierw wklej lub wczytaj listę.',

            storageUnavailable: 'Przeglądarka blokuje pamięć lokalną, więc listy i ustawienia nie zostaną zapamiętane po zamknięciu strony.',
            footerCredit: 'Stworzone z miłością i troską przez',
        },

        de: {
            _name: 'Deutsch',
            appTitle: 'Team-Zufallsgenerator',
            allProjects: 'Alle Projekte',
            language: 'Sprache',
            theme: 'Farbschema',
            themeSystem: 'Systemstandard',
            themeDark: 'Dunkel',
            themeLight: 'Hell',
            themeOcean: 'Ozean',
            themeForest: 'Wald',
            themeSepia: 'Sepia',

            teamCount: 'Anzahl der Teams',
            playerCount: 'Spieler: {count}',
            clearList: 'Leeren',
            clearListTitle: 'Alle Spieler von der Liste entfernen',
            confirmClearList: 'Alle Spieler von der Liste entfernen ({count})?',
            emptyListHint: 'Noch keine Spieler. Gib unten einen Namen ein (oder füge eine ganze Liste in das Feld ein), nutze „Liste importieren…“ oder füge gespeicherte Spieler aus dem Seitenbereich hinzu.',
            playerName: 'Spielername',
            addPlaceholder: 'Name oder Liste',
            add: 'Hinzufügen',
            removePlayer: '{name} entfernen',
            importList: 'Liste importieren…',
            roll: 'Teams auslosen',

            rolledTeams: 'Ausgeloste Teams',
            teamName: 'Team {n}',
            dragHint: 'Tipp: Ziehe Spieler zwischen Teams, um sie anzupassen.',

            errDuplicate: '„{name}“ steht bereits auf der Liste.',
            errTeamCount: 'Die Anzahl der Teams muss eine ganze Zahl von mindestens 2 sein.',
            errEmptyList: 'Die Spielerliste ist leer.',
            errNotEnoughPlayers: 'Zu wenige Spieler für so viele Teams (Spieler: {players}, Teams: {teams}).',
            confirmUnequal: 'Die Spieler lassen sich nicht gleichmäßig aufteilen – einige Teams bekommen einen Spieler mehr. Fortfahren?',
            addedSummary: 'Hinzugefügt: {added}. Übersprungen (bereits auf der Liste): {skipped}.',

            panelTitle: 'Häufig verwendet',
            panelHint: 'Alle, mit denen du auslost, werden hier automatisch gespeichert. Ziehe Spieler in Ordner, um sie zu sortieren.',
            togglePanel: 'Häufig verwendete Spieler ein- oder ausblenden',
            rootFolder: 'Ordner',
            generalFolder: 'Allgemein',
            newFolder: 'Neuer Ordner',
            addFolder: 'Neuen Ordner erstellen',
            folderName: 'Ordnername',
            emptyFolder: '(leer)',
            loadFolder: 'Alle aus diesem Ordner zur Liste hinzufügen',
            loadPlayer: '{name} zur Liste hinzufügen',
            deleteFolder: 'Diesen Ordner löschen',
            confirmDeleteFolder: 'Ordner „{name}“ löschen? Darin gespeicherte Spieler werden ebenfalls entfernt ({count}).',
            clearFolder: 'Diesen Ordner leeren',
            confirmClearFolder: 'Alle Spieler und Unterordner aus „{name}“ entfernen?',
            deleteSaved: '{name} aus den gespeicherten Spielern entfernen',
            confirmDeleteSaved: '„{name}“ aus den gespeicherten Spielern entfernen?',
            errFolderName: 'Ordnernamen müssen eindeutig sein und dürfen nicht leer sein.',

            importTitle: 'Spieler importieren',
            importHelp: 'Füge Namen ein, getrennt durch Zeilenumbrüche, Kommas oder Semikolons – z. B. eine Liste aus einem Gruppenchat oder eine Tabellenspalte. Nummerierungen („1.“, „2)“) und Aufzählungszeichen („-“, „•“) werden automatisch entfernt.',
            importPlaceholder: '1. Anna\n2. Ben\n3. Clara',
            importFile: '…oder lade eine .txt-/.csv-Datei (du kannst eine Datei auch irgendwo auf die Seite ziehen):',
            importReplace: 'Aktuelle Liste ersetzen',
            importFound: 'Gefundene Namen: {count}',
            cancel: 'Abbrechen',
            import: 'Importieren',
            errFileRead: 'Die Datei konnte nicht gelesen werden.',
            errImportEmpty: 'Keine Namen gefunden – füge zuerst eine Liste ein oder lade eine.',

            storageUnavailable: 'Dein Browser blockiert den lokalen Speicher – Listen und Einstellungen werden nach dem Schließen der Seite nicht gespeichert.',
            footerCredit: 'Mit Liebe und Sorgfalt gemacht von',
        },
    };

    const FALLBACK = 'en';
    let current = FALLBACK;
    const reportedMissing = new Set();

    /**
     * Returns the translation of `key` in the current language, replacing
     * {placeholders} with values from `params`.
     */
    function t(key, params) {
        let text = TRANSLATIONS[current][key];
        if (text === undefined) {
            text = TRANSLATIONS[FALLBACK][key];
            const id = current + ':' + key;
            if (!reportedMissing.has(id)) {
                reportedMissing.add(id);
                console.warn(`[i18n] Missing translation for "${key}" in "${current}"`);
            }
        }
        if (text === undefined) return key;
        if (!params) return text;
        return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
    }

    /** Picks the saved language if valid, otherwise the browser's preferred one, otherwise English. */
    function detect(saved) {
        if (saved && TRANSLATIONS[saved]) return saved;
        const preferred = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
        for (const tag of preferred) {
            const code = String(tag || '').toLowerCase().split('-')[0];
            if (TRANSLATIONS[code]) return code;
        }
        return FALLBACK;
    }

    /** Translates every element in `root` that carries a data-i18n* attribute. */
    function apply(root) {
        const scope = root || document;
        scope.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
        scope.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
        scope.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
        scope.querySelectorAll('[data-i18n-aria-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel)); });
        document.title = t('appTitle');
    }

    function setLanguage(code) {
        current = TRANSLATIONS[code] ? code : FALLBACK;
        document.documentElement.lang = current;
        apply();
    }

    window.I18n = {
        t,
        detect,
        apply,
        setLanguage,
        get language() { return current; },
        languages: Object.keys(TRANSLATIONS).map(code => ({ code, name: TRANSLATIONS[code]._name })),
    };
})();
