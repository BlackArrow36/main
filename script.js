/*
 * Team Randomizer – application logic.
 *
 *   1. Storage            – safe wrappers around localStorage
 *   2. Data model         – Item / Folder classes behind the "Frequently used" panel
 *   3. State              – current players, rolled teams, saved players, settings
 *   4. Player list        – add, rename, remove, paste and import names
 *   5. Rolling teams      – validation, shuffling, splitting, rendering
 *   6. Frequently used    – folder tree rendering and actions
 *   7. Drag & drop        – moving saved players between folders / players between teams
 *   8. Language & theme
 *   9. UI helpers and start-up
 *
 * Depends on i18n.js (window.I18n), which must be loaded first.
 * See README.md for a description of the features and the stored data format.
 */
(function () {
    'use strict';

    const t = (key, params) => window.I18n.t(key, params);
    const $ = (id) => document.getElementById(id);

    // -------------------------------------------------------------------------
    // 1. Storage
    // -------------------------------------------------------------------------

    const STORAGE_KEYS = Object.freeze({
        frequent: 'frequent', // unprefixed for compatibility with data saved by earlier versions
        players: 'teamRandomizer.players',
        teamCount: 'teamRandomizer.teamCount',
        language: 'teamRandomizer.language',
        theme: 'teamRandomizer.theme', // also read by the inline script in index.html
    });

    let storageWorks = true;
    let storageWarningShown = false;

    function storageGet(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (error) {
            storageWorks = false;
            return null;
        }
    }

    function storageSet(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (error) {
            storageWorks = false;
        }
        warnIfStorageBroken();
    }

    function readJSON(key) {
        const raw = storageGet(key);
        if (raw === null) return null;
        try {
            return JSON.parse(raw);
        } catch (error) {
            console.warn(`Ignoring unreadable data in localStorage["${key}"]`, error);
            return null;
        }
    }

    function warnIfStorageBroken() {
        if (!storageWorks && !storageWarningShown) {
            storageWarningShown = true;
            showToast(t('storageUnavailable'));
        }
    }

    // -------------------------------------------------------------------------
    // 2. Data model
    // -------------------------------------------------------------------------

    /** Internal (untranslated) names. They are stored in localStorage, so never translate them. */
    const ROOT_FOLDER = 'Root Folder';
    const GENERAL_FOLDER = 'General';

    let collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
    const compareNames = (a, b) => collator.compare(a, b);

    /** A saved player. */
    class Item {
        constructor(name) {
            this.name = name;
            this.parent = null;
        }

        toJSON() {
            return { type: 'Item', name: this.name };
        }

        static fromJSON(json) {
            const name = json && typeof json.name === 'string' ? normalizeName(json.name) : '';
            return name ? new Item(name) : null;
        }
    }

    /**
     * A folder of saved players. Folders form a tree under one root.
     * Player names are unique across the whole tree; so are folder names.
     */
    class Folder {
        constructor(fname) {
            this.fname = fname;
            this.parent = null;
            this.items = [];
            this.folders = [];
        }

        get isRoot() {
            return this.parent === null;
        }

        get isGeneral() {
            return !this.isRoot && this.fname === GENERAL_FOLDER;
        }

        getRoot() {
            let folder = this;
            while (folder.parent) folder = folder.parent;
            return folder;
        }

        /** This folder followed by all of its descendants. */
        getSubtree() {
            return this.folders.reduce((all, folder) => all.concat(folder.getSubtree()), [this]);
        }

        /** Every folder in the tree except the root. */
        getAllFolders() {
            return this.getRoot().getSubtree().slice(1);
        }

        /** Items stored in this folder and all of its subfolders. */
        getItemsDeep() {
            return this.getSubtree().reduce((all, folder) => all.concat(folder.items), []);
        }

        findItem(name) {
            return this.getRoot().getItemsDeep().find(item => item.name === name) || null;
        }

        findFolder(fname) {
            return this.getAllFolders().find(folder => folder.fname === fname) || null;
        }

        isFolderNameTaken(fname, except) {
            return this.getAllFolders().some(folder => folder !== except && folder.fname === fname);
        }

        /** Adds a new item. Returns false if a player with that name is already saved anywhere in the tree. */
        addItem(item) {
            if (this.findItem(item.name)) return false;
            item.parent = this;
            this.items.push(item);
            this.sort();
            return true;
        }

        /** Adds a new subfolder. Returns false if the name is already used in the tree. */
        addFolder(folder) {
            if (this.isFolderNameTaken(folder.fname)) return false;
            folder.parent = this;
            this.folders.push(folder);
            this.sort();
            return true;
        }

        removeItem(item) {
            const index = this.items.indexOf(item);
            if (index > -1) {
                this.items.splice(index, 1);
                item.parent = null;
            }
        }

        removeFolder(folder) {
            const index = this.folders.indexOf(folder);
            if (index > -1) {
                this.folders.splice(index, 1);
                folder.parent = null;
            }
        }

        /** Moves an item that already belongs to this tree into this folder. */
        moveItemHere(item) {
            if (!item.parent || item.parent === this || item.parent.getRoot() !== this.getRoot()) return false;
            item.parent.removeItem(item);
            item.parent = this;
            this.items.push(item);
            this.sort();
            return true;
        }

        clear() {
            this.items = [];
            this.folders = [];
        }

        /** Players alphabetically; folders alphabetically with "General" always first. */
        sort() {
            this.items.sort((a, b) => compareNames(a.name, b.name));
            this.folders.sort((a, b) => (b.isGeneral - a.isGeneral) || compareNames(a.fname, b.fname));
        }

        sortDeep() {
            this.getSubtree().forEach(folder => folder.sort());
        }

        /** Drops duplicate player names and renames duplicate folders (protects against bad stored data). */
        repair() {
            const seenItems = new Set();
            const seenFolders = new Set();
            this.getSubtree().forEach((folder, index) => {
                folder.items = folder.items.filter(item => {
                    if (seenItems.has(item.name)) return false;
                    seenItems.add(item.name);
                    return true;
                });
                if (index === 0) return; // the root's name is never shown or compared
                let name = folder.fname;
                for (let n = 2; seenFolders.has(name); n++) name = `${folder.fname} (${n})`;
                folder.fname = name;
                seenFolders.add(name);
            });
        }

        toJSON() {
            return {
                type: 'Folder',
                fname: this.fname,
                items: this.items.map(item => item.toJSON()),
                folders: this.folders.map(folder => folder.toJSON()),
            };
        }

        static fromJSON(json) {
            if (!json || typeof json !== 'object') return null;
            const name = typeof json.fname === 'string' ? normalizeName(json.fname) : '';
            const folder = new Folder(name || 'Folder');
            (Array.isArray(json.items) ? json.items : []).forEach(itemJSON => {
                const item = Item.fromJSON(itemJSON);
                if (item) {
                    item.parent = folder;
                    folder.items.push(item);
                }
            });
            (Array.isArray(json.folders) ? json.folders : []).forEach(folderJSON => {
                const child = Folder.fromJSON(folderJSON);
                if (child) {
                    child.parent = folder;
                    folder.folders.push(child);
                }
            });
            return folder;
        }
    }

    // -------------------------------------------------------------------------
    // 3. State
    // -------------------------------------------------------------------------

    let players = [];    // names on the current list, in the order they were added
    let teams = [];      // last rolled teams: an array of arrays of names
    let frequent = null; // root Folder of the "Frequently used" panel

    function loadFrequent() {
        const root = Folder.fromJSON(readJSON(STORAGE_KEYS.frequent)) || new Folder(ROOT_FOLDER);
        root.repair();
        if (!root.findFolder(GENERAL_FOLDER)) root.addFolder(new Folder(GENERAL_FOLDER));
        root.sortDeep();
        return root;
    }

    function saveFrequent() {
        storageSet(STORAGE_KEYS.frequent, JSON.stringify(frequent));
        renderPanel();
    }

    function loadPlayers() {
        const saved = readJSON(STORAGE_KEYS.players);
        if (!Array.isArray(saved)) return [];
        return uniqueNames(saved.filter(name => typeof name === 'string').map(normalizeName));
    }

    function savePlayers() {
        storageSet(STORAGE_KEYS.players, JSON.stringify(players));
    }

    // -------------------------------------------------------------------------
    // 4. Player list
    // -------------------------------------------------------------------------

    /** Trims, collapses inner whitespace and strips byte-order marks. */
    function normalizeName(value) {
        return String(value).replace(/﻿/g, '').replace(/\s+/g, ' ').trim();
    }

    /** Removes empty names and duplicates, keeping the first occurrence. */
    function uniqueNames(names) {
        const result = [];
        names.forEach(name => {
            if (name && !result.includes(name)) result.push(name);
        });
        return result;
    }

    const LIST_MARKER = /^(?:\d+\s*[.)]|[-*•–—])\s*/; // "1." "2)" "-" "*" "•" at the start of a line
    const SURROUNDING_QUOTES = /^(["'])(.*)\1$/;     // "Anna" or 'Anna' (as exported by spreadsheets)

    /**
     * Turns free text into a list of unique names. Names may be separated by
     * new lines, commas, semicolons or tabs; list numbering, bullets and
     * surrounding quotes are removed.
     */
    function parseNames(text) {
        return uniqueNames(String(text).split(/[\r\n,;\t]+/).map(part => {
            let name = normalizeName(part).replace(LIST_MARKER, '');
            const quoted = name.match(SURROUNDING_QUOTES);
            if (quoted) name = quoted[2];
            return normalizeName(name);
        }));
    }

    /** Adds several names to the current list and reports how many were added or skipped as duplicates. */
    function addPlayers(names, options) {
        const replace = Boolean(options && options.replace);
        if (replace) players = [];
        let added = 0;
        let skipped = 0;
        uniqueNames(names.map(normalizeName)).forEach(name => {
            if (players.includes(name)) {
                skipped++;
            } else {
                players.push(name);
                added++;
            }
        });
        savePlayers();
        renderPlayers();
        return { added, skipped };
    }

    /** Adds one name. Shows a message and returns false if it is empty or already on the list. */
    function addSinglePlayer(rawName) {
        const name = normalizeName(rawName);
        if (!name) return false;
        if (players.includes(name)) {
            showToast(t('errDuplicate', { name }));
            return false;
        }
        players.push(name);
        savePlayers();
        renderPlayers();
        return true;
    }

    function renamePlayer(oldName, newRawName) {
        const newName = normalizeName(newRawName);
        if (!newName || newName === oldName) return oldName;
        if (players.includes(newName)) {
            showToast(t('errDuplicate', { name: newName }));
            return oldName;
        }
        players[players.indexOf(oldName)] = newName;
        savePlayers();
        return newName;
    }

    function removePlayer(name) {
        const index = players.indexOf(name);
        if (index === -1) return;
        const hadFocus = document.activeElement && document.activeElement.closest('#elements');
        players.splice(index, 1);
        savePlayers();
        renderPlayers();
        if (hadFocus) {
            // Keep keyboard users in the list instead of dropping focus to <body>.
            const buttons = $('elements').querySelectorAll('.remove-player');
            const next = buttons[Math.min(index, buttons.length - 1)];
            if (next) next.focus();
        }
    }

    function clearPlayers() {
        if (players.length === 0) return;
        if (!window.confirm(t('confirmClearList', { count: players.length }))) return;
        players = [];
        savePlayers();
        renderPlayers();
    }

    /** Adds whatever is typed in the "add player" box (used before rolling so nothing is forgotten). */
    function flushPendingInput() {
        const input = $('playerInput');
        const name = normalizeName(input.value);
        if (name && !players.includes(name)) addSinglePlayer(name);
        input.value = '';
    }

    function renderPlayers() {
        const list = $('elements');
        list.replaceChildren();
        players.forEach(name => {
            let current = name; // updated on rename so the remove button always removes the right entry
            const row = createEl('div', 'element player-row', list);

            const input = createEl('input', 'player-name', row);
            input.type = 'text';
            input.value = current;
            input.setAttribute('aria-label', t('playerName'));
            input.addEventListener('change', () => {
                current = renamePlayer(current, input.value);
                input.value = current;
                removeButton.title = t('removePlayer', { name: current });
                removeButton.setAttribute('aria-label', removeButton.title);
            });

            const removeButton = iconButton(row, '×', t('removePlayer', { name: current }),
                () => removePlayer(current), 'danger remove-player');
        });
        $('playerCount').textContent = t('playerCount', { count: players.length });
        $('emptyHint').hidden = players.length > 0;
        $('clearPlayers').disabled = players.length === 0;
    }

    /** Pasting several names into the "add player" box adds them all at once. */
    function handlePaste(event) {
        const text = event.clipboardData ? event.clipboardData.getData('text') : '';
        if (!/[\r\n,;\t]/.test(text)) return; // a single name – let the browser paste it normally
        const names = parseNames(text);
        if (names.length < 2) return;
        event.preventDefault();
        showToast(t('addedSummary', addPlayers(names)));
    }

    // --- Import dialog ---

    function openImportDialog() {
        const dialog = $('importDialog');
        if (dialog.open) return;
        $('importText').value = '';
        $('importFile').value = '';
        $('importReplace').checked = false;
        updateImportStatus();
        dialog.showModal();
    }

    /** Shows how many names were recognised, or an error message. */
    function updateImportStatus(errorMessage) {
        const status = $('importStatus');
        status.textContent = errorMessage || t('importFound', { count: parseNames($('importText').value).length });
        status.classList.toggle('error', Boolean(errorMessage));
    }

    function confirmImport() {
        const names = parseNames($('importText').value);
        if (names.length === 0) {
            updateImportStatus(t('errImportEmpty'));
            $('importText').focus();
            return;
        }
        const result = addPlayers(names, { replace: $('importReplace').checked });
        $('importDialog').close();
        showToast(t('addedSummary', result));
    }

    /** Appends the contents of a text/CSV file to the import box. */
    function readImportFile(file) {
        const reader = new FileReader();
        reader.onload = () => {
            const textarea = $('importText');
            const existing = textarea.value.trim();
            textarea.value = existing ? `${existing}\n${reader.result}` : String(reader.result);
            updateImportStatus();
        };
        reader.onerror = () => updateImportStatus(t('errFileRead'));
        reader.readAsText(file);
    }

    // -------------------------------------------------------------------------
    // 5. Rolling teams
    // -------------------------------------------------------------------------

    /** Fisher–Yates shuffle (in place). */
    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    /**
     * Shuffles the names and deals them into `teamCount` teams whose sizes
     * differ by at most one (e.g. 8 players / 3 teams → 3, 3, 2).
     */
    function splitIntoTeams(names, teamCount) {
        const shuffled = shuffle(names.slice());
        const baseSize = Math.floor(shuffled.length / teamCount);
        const extra = shuffled.length % teamCount;
        const result = [];
        let start = 0;
        for (let i = 0; i < teamCount; i++) {
            const size = baseSize + (i < extra ? 1 : 0);
            result.push(shuffled.slice(start, start + size).sort(compareNames));
            start += size;
        }
        return result;
    }

    /** Returns the number of teams, or null if the input is not a whole number ≥ 2. */
    function readTeamCount() {
        const value = Number($('teamCount').value);
        return Number.isInteger(value) && value >= 2 ? value : null;
    }

    function roll() {
        flushPendingInput();
        const teamCount = readTeamCount();
        if (teamCount === null) {
            showToast(t('errTeamCount'));
            return;
        }
        if (players.length === 0) {
            showToast(t('errEmptyList'));
            return;
        }
        if (players.length < teamCount) {
            showToast(t('errNotEnoughPlayers', { players: players.length, teams: teamCount }));
            return;
        }
        if (players.length % teamCount !== 0 && !window.confirm(t('confirmUnequal'))) return;

        teams = splitIntoTeams(players, teamCount);
        rememberPlayers(players);
        renderTeams();
    }

    /** Saves every rolled player that is not saved yet into the "General" folder. */
    function rememberPlayers(names) {
        const general = frequent.findFolder(GENERAL_FOLDER) || frequent;
        let changed = false;
        names.forEach(name => {
            if (general.addItem(new Item(name))) changed = true;
        });
        if (changed) saveFrequent();
    }

    function moveTeamMember(name, from, to) {
        if (from === to || !teams[from] || !teams[to]) return;
        teams[from] = teams[from].filter(member => member !== name);
        teams[to].push(name);
        teams[to].sort(compareNames);
        renderTeams();
    }

    function renderTeams() {
        const container = $('teams');
        container.replaceChildren();
        if (teams.length === 0) return;

        const heading = createEl('h2', 'element circular teams-heading', container);
        heading.textContent = t('rolledTeams');

        const grid = createEl('div', 'team_folder', container);
        teams.forEach((members, index) => {
            const card = createEl('section', 'team', grid);
            const title = createEl('h3', 'team-title circular', card);
            title.textContent = `${t('teamName', { n: index + 1 })} (${members.length})`;

            const list = createEl('ul', 'team-members', card);
            members.forEach(name => {
                const member = createEl('li', null, list);
                member.textContent = name;
                member.draggable = true;
                member.addEventListener('dragstart', event =>
                    startDrag(event, member, { kind: 'team', name, from: index }));
            });

            makeDropTarget(card, info => info.kind === 'team', info => moveTeamMember(info.name, info.from, index));
        });

        const hint = createEl('p', 'hint', container);
        hint.textContent = t('dragHint');
    }

    // -------------------------------------------------------------------------
    // 6. Frequently used panel
    // -------------------------------------------------------------------------

    let folderToFocus = null; // a freshly created folder whose name field should get focus

    function renderPanel() {
        $('frequent').replaceChildren(renderFolder(frequent));
    }

    function renderFolder(folder) {
        const element = createEl('div', folder.isRoot ? 'folder root-folder' : 'folder');
        const header = createEl('div', 'folderinfo', element);

        if (folder.isRoot) {
            const label = createEl('div', 'folder_name_text', header);
            label.textContent = t('rootFolder');
            iconButton(header, '+', t('addFolder'), createFolder);
        } else {
            if (folder.isGeneral) {
                const label = createEl('div', 'folder_name_text', header);
                label.textContent = t('generalFolder');
            } else {
                const input = createEl('input', 'folder_name_text', header);
                input.type = 'text';
                input.value = folder.fname;
                input.setAttribute('aria-label', t('folderName'));
                input.addEventListener('change', () => renameFolder(folder, input));
                if (folder === folderToFocus) {
                    folderToFocus = null;
                    requestAnimationFrame(() => {
                        input.focus();
                        input.select();
                    });
                }
            }
            const isEmpty = folder.getItemsDeep().length === 0;
            const loadButton = iconButton(header, '«', t('loadFolder'), () => loadFolder(folder), 'success');
            loadButton.disabled = isEmpty;
            if (folder.isGeneral) {
                const clearButton = iconButton(header, '×', t('clearFolder'), () => clearFolder(folder), 'danger');
                clearButton.disabled = isEmpty && folder.folders.length === 0;
            } else {
                iconButton(header, '×', t('deleteFolder'), () => deleteFolder(folder), 'danger');
            }
        }

        if (!folder.isRoot && folder.items.length === 0 && folder.folders.length === 0) {
            createEl('div', 'hint empty-folder', element).textContent = t('emptyFolder');
        }

        folder.items.forEach(item => element.appendChild(renderSavedPlayer(item)));
        folder.folders.forEach(child => element.appendChild(renderFolder(child)));

        makeDropTarget(element, info => info.kind === 'saved', info => {
            if (folder.moveItemHere(info.item)) saveFrequent();
        });
        return element;
    }

    function renderSavedPlayer(item) {
        const row = createEl('div', 'file');
        row.draggable = true;
        createEl('span', 'item-name', row).textContent = item.name;
        iconButton(row, '«', t('loadPlayer', { name: item.name }), () => addSinglePlayer(item.name), 'success');
        iconButton(row, '×', t('deleteSaved', { name: item.name }), () => {
            if (!window.confirm(t('confirmDeleteSaved', { name: item.name }))) return;
            item.parent.removeItem(item);
            saveFrequent();
        }, 'danger');
        row.addEventListener('dragstart', event => startDrag(event, row, { kind: 'saved', item, name: item.name }));
        return row;
    }

    function createFolder() {
        const base = t('newFolder');
        let name = base;
        for (let n = 2; frequent.isFolderNameTaken(name); n++) name = `${base} ${n}`;
        const folder = new Folder(name);
        frequent.addFolder(folder);
        folderToFocus = folder;
        saveFrequent();
    }

    function renameFolder(folder, input) {
        const name = normalizeName(input.value);
        if (name === folder.fname) {
            input.value = folder.fname;
            return;
        }
        if (!name || frequent.isFolderNameTaken(name, folder)) {
            showToast(t('errFolderName'));
            input.value = folder.fname;
            return;
        }
        folder.fname = name;
        folder.parent.sort();
        saveFrequent();
    }

    function loadFolder(folder) {
        const names = folder.getItemsDeep().map(item => item.name).sort(compareNames);
        showToast(t('addedSummary', addPlayers(names)));
    }

    function clearFolder(folder) {
        if (!window.confirm(t('confirmClearFolder', { name: t('generalFolder') }))) return;
        folder.clear();
        saveFrequent();
    }

    function deleteFolder(folder) {
        const count = folder.getItemsDeep().length;
        if (!window.confirm(t('confirmDeleteFolder', { name: folder.fname, count }))) return;
        folder.parent.removeFolder(folder);
        saveFrequent();
    }

    // -------------------------------------------------------------------------
    // 7. Drag & drop
    // -------------------------------------------------------------------------

    /** What is being dragged: { kind: 'saved', item } or { kind: 'team', name, from }. */
    let dragInfo = null;
    let highlighted = null;

    function startDrag(event, element, info) {
        dragInfo = info;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', info.name); // Firefox only starts a drag when data is set
        element.classList.add('dragging');
        element.addEventListener('dragend', () => {
            element.classList.remove('dragging');
            finishDrag();
        }, { once: true });
    }

    function finishDrag() {
        dragInfo = null;
        highlight(null);
    }

    function highlight(element) {
        if (highlighted === element) return;
        if (highlighted) highlighted.classList.remove('drop-target');
        highlighted = element;
        if (element) element.classList.add('drop-target');
    }

    /**
     * Lets `element` receive drops for which `accepts(dragInfo)` is true.
     * Saved players can only be dropped on folders and team members only on
     * teams, so the two never get mixed up.
     */
    function makeDropTarget(element, accepts, onDrop) {
        element.addEventListener('dragover', event => {
            if (!dragInfo || !accepts(dragInfo)) return;
            event.preventDefault();
            event.stopPropagation(); // the innermost folder wins
            event.dataTransfer.dropEffect = 'move';
            highlight(element);
        });
        element.addEventListener('drop', event => {
            if (!dragInfo || !accepts(dragInfo)) return;
            event.preventDefault();
            event.stopPropagation();
            const info = dragInfo;
            finishDrag();
            onDrop(info);
        });
    }

    function isFileDrag(event) {
        return Boolean(event.dataTransfer) && Array.from(event.dataTransfer.types || []).includes('Files');
    }

    /** Page-wide handlers: clear stale highlights, and accept text/CSV files dropped anywhere. */
    function setUpPageDrop() {
        document.addEventListener('dragover', event => {
            if (dragInfo) {
                highlight(null); // dragging a player over something that is not a drop target
            } else if (isFileDrag(event)) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'copy';
            }
        });
        document.addEventListener('drop', event => {
            if (!isFileDrag(event)) return;
            event.preventDefault(); // stop the browser from navigating away to the file
            const file = event.dataTransfer.files[0];
            if (!file) return;
            openImportDialog();
            readImportFile(file);
        });
    }

    // -------------------------------------------------------------------------
    // 8. Language & theme
    // -------------------------------------------------------------------------

    /** Keep in sync with the [data-theme] blocks in styles.css and the inline script in index.html. */
    const THEMES = ['system', 'dark', 'light', 'ocean', 'forest', 'sepia'];
    const DEFAULT_THEME = 'dark';
    const prefersLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
    let themeChoice = DEFAULT_THEME;

    function themeLabel(theme) {
        return t('theme' + theme.charAt(0).toUpperCase() + theme.slice(1));
    }

    function applyTheme(choice) {
        themeChoice = THEMES.includes(choice) ? choice : DEFAULT_THEME;
        const resolved = themeChoice === 'system'
            ? (prefersLight && prefersLight.matches ? 'light' : 'dark')
            : themeChoice;
        document.documentElement.setAttribute('data-theme', resolved);
        $('themeSelect').value = themeChoice;
    }

    function populateThemeSelect() {
        const select = $('themeSelect');
        select.replaceChildren(...THEMES.map(theme => new Option(themeLabel(theme), theme)));
        select.value = themeChoice;
    }

    function setLanguage(code) {
        window.I18n.setLanguage(code);
        collator = new Intl.Collator(window.I18n.language, { sensitivity: 'base', numeric: true });
        $('languageSelect').value = window.I18n.language;
        populateThemeSelect();
        frequent.sortDeep();
        teams.forEach(team => team.sort(compareNames));
        renderAll();
    }

    // -------------------------------------------------------------------------
    // 9. UI helpers and start-up
    // -------------------------------------------------------------------------

    function createEl(tag, className, parent) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (parent) parent.appendChild(element);
        return element;
    }

    function iconButton(parent, text, label, onClick, extraClass) {
        const button = createEl('button', extraClass ? `icon-button ${extraClass}` : 'icon-button', parent);
        button.type = 'button';
        button.textContent = text;
        button.title = label;
        button.setAttribute('aria-label', label);
        button.addEventListener('click', onClick);
        return button;
    }

    let toastTimer = null;

    /** Shows a short, non-blocking message at the bottom of the page. */
    function showToast(message) {
        const toast = $('toast');
        toast.textContent = message;
        toast.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('visible'), 4000);
    }

    function togglePanel() {
        const isOpen = $('sidePanel').classList.toggle('open');
        document.body.classList.toggle('panel-open', isOpen);
        const button = $('toggleButton');
        button.textContent = isOpen ? '▶' : '◀';
        button.setAttribute('aria-expanded', String(isOpen));
    }

    function renderAll() {
        renderPlayers();
        renderPanel();
        renderTeams();
    }

    function init() {
        frequent = loadFrequent();
        players = loadPlayers();

        const savedCount = Number(storageGet(STORAGE_KEYS.teamCount));
        if (Number.isInteger(savedCount) && savedCount >= 2) $('teamCount').value = savedCount;

        // Settings
        const languageSelect = $('languageSelect');
        window.I18n.languages.forEach(({ code, name }) => languageSelect.add(new Option(name, code)));
        languageSelect.addEventListener('change', () => {
            setLanguage(languageSelect.value);
            storageSet(STORAGE_KEYS.language, window.I18n.language);
        });

        themeChoice = THEMES.includes(storageGet(STORAGE_KEYS.theme)) ? storageGet(STORAGE_KEYS.theme) : DEFAULT_THEME;
        $('themeSelect').addEventListener('change', event => {
            applyTheme(event.target.value);
            storageSet(STORAGE_KEYS.theme, themeChoice);
        });
        if (prefersLight && prefersLight.addEventListener) {
            prefersLight.addEventListener('change', () => {
                if (themeChoice === 'system') applyTheme('system');
            });
        }

        setLanguage(window.I18n.detect(storageGet(STORAGE_KEYS.language))); // also renders everything
        applyTheme(themeChoice);

        // Player list
        $('addForm').addEventListener('submit', event => {
            event.preventDefault();
            const input = $('playerInput');
            if (addSinglePlayer(input.value) || !normalizeName(input.value)) input.value = '';
        });
        $('playerInput').addEventListener('paste', handlePaste);
        $('clearPlayers').addEventListener('click', clearPlayers);
        $('teamCount').addEventListener('change', () => {
            const count = readTeamCount();
            if (count !== null) storageSet(STORAGE_KEYS.teamCount, String(count));
        });
        $('rollButton').addEventListener('click', roll);
        $('toggleButton').addEventListener('click', togglePanel);

        // Import dialog
        $('importButton').addEventListener('click', openImportDialog);
        $('importText').addEventListener('input', () => updateImportStatus());
        $('importText').addEventListener('keydown', event => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) confirmImport();
        });
        $('importFile').addEventListener('change', event => {
            const file = event.target.files[0];
            if (file) readImportFile(file);
        });
        $('importCancel').addEventListener('click', () => $('importDialog').close());
        $('importConfirm').addEventListener('click', confirmImport);

        setUpPageDrop();
        warnIfStorageBroken();
    }

    init();
})();
