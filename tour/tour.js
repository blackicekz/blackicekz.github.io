/* ===================================================================
 * Black Ice — 3D tour
 *
 * Every viewpoint (LOCATIONS) can have several lighting variants:
 * variant 0 is shot with the ceiling light on, the rest without it.
 * All yaw values below are given in the frame of variant 0; `dy` says
 * how much a variant's panorama is rotated relative to it
 * (yaw_in_variant = yaw_in_variant0 + dy), because the camera was not
 * always pointed the same way between shots.
 *
 * Open the page with ?debug to see yaw/pitch of any clicked point
 * (in the variant-0 frame) and adjust hotspots.
 * ------------------------------------------------------------------- */

(function () {
    "use strict";

    const ROOMS = [
        { id: "gostinaya",   title: "Гостиная",   entry: "gostinaya" },
        { id: "kuhnya",      title: "Кухня",      entry: "kuhnya" },
        { id: "masterskaya", title: "Мастерская", entry: "masterskaya" },
        { id: "dnd",         title: "ДнД-шная",   entry: "dnd" },
        { id: "retro",       title: "Ретромузей", entry: "retro_main" },
        { id: "meetup",      title: "Митапная",   entry: "meetup_main" }
    ];

    const LOCATIONS = {
        gostinaya: {
            room: "gostinaya", yaw: -30,
            variants: [{ img: "gostinaya.jpg", label: "Верхний свет" }],
            links: [
                { to: "kuhnya",      yaw: -79, pitch: -4 },
                { to: "masterskaya", yaw: 136, pitch: -4 }
            ],
            info: [
                { yaw: 62,   pitch: -2,  text: "Вход в спейс" },
                { yaw: -140, pitch: -14, text: "Диваны — место, где все знакомятся" }
            ]
        },
        kuhnya: {
            room: "kuhnya", yaw: 60,
            variants: [{ img: "kuhnya.jpg", label: "Верхний свет" }],
            links: [
                { to: "gostinaya",   yaw: -106, pitch: -4 },
                { to: "meetup_vhod", yaw: -28,  pitch: -4 },
                { to: "retro_vhod",  yaw: -162, pitch: -4 }
            ],
            info: [
                { yaw: 75, pitch: -6, text: "Чай, кофе, кулер — общие" }
            ]
        },
        masterskaya: {
            room: "masterskaya", yaw: 0,
            variants: [{ img: "masterskaya.jpg", label: "Верхний свет" }],
            links: [
                { to: "gostinaya", yaw: -62, pitch: -5 },
                { to: "dnd",       yaw: 83,  pitch: -5 }
            ],
            info: [
                { yaw: 12,   pitch: -14, text: "Гитары" },
                { yaw: -110, pitch: -14, text: "Рабочие столы" }
            ]
        },
        dnd: {
            room: "dnd", yaw: -20,
            variants: [
                { img: "dnd-light.jpg", label: "Верхний свет" },
                { img: "dnd-pink.jpg",  label: "Розовая подсветка", dy: 0 }
            ],
            links: [
                { to: "masterskaya", yaw: 90, pitch: -5 }
            ],
            info: [
                { yaw: -20, pitch: -20, text: "Стол для настолок и D&D" }
            ]
        },
        retro_vhod: {
            room: "retro", yaw: 60, label: "вход",
            variants: [{ img: "retro-vhod.jpg", label: "Верхний свет" }],
            links: [
                { to: "kuhnya",       yaw: -20, pitch: -4 },
                { to: "retro_center", yaw: 120, pitch: -15 },
                { to: "retro_main",   yaw: 88,  pitch: -4 }
            ],
            info: [
                { yaw: 150, pitch: -5, text: "Ламповые телевизоры и консоли" }
            ]
        },
        retro_center: {
            room: "retro", yaw: 60, label: "у стендов",
            variants: [{ img: "retro-center.jpg", label: "Верхний свет" }],
            links: [
                { to: "retro_vhod", yaw: -165, pitch: -8 },
                { to: "retro_main", yaw: -45,  pitch: -10 }
            ],
            info: [
                { yaw: 75, pitch: -10, text: "Коллекция ретро-компьютеров" }
            ]
        },
        retro_main: {
            room: "retro", yaw: 0, label: "у верстака",
            variants: [
                { img: "retro-light.jpg",  label: "Верхний свет" },
                { img: "retro-orange.jpg", label: "Оранжевая подсветка", dy: 0 }
            ],
            links: [
                { to: "retro_vhod",   yaw: -100, pitch: -5 },
                { to: "retro_center", yaw: -78,  pitch: -14 }
            ],
            info: [
                { yaw: -3,  pitch: -8, text: "3D-принтер" },
                { yaw: 30,  pitch: 6,  text: "Маркерная доска" },
                { yaw: 145, pitch: -4, text: "Ретро-компьютер в работе" }
            ]
        },
        meetup_vhod: {
            room: "meetup", yaw: -150, label: "вход",
            variants: [{ img: "meetup-vhod.jpg", label: "Верхний свет" }],
            links: [
                { to: "kuhnya",      yaw: -90, pitch: -4 },
                { to: "meetup_main", yaw: 175, pitch: -12 }
            ],
            info: [
                { yaw: 90, pitch: 0, text: "Доска объявлений" }
            ]
        },
        meetup_main: {
            room: "meetup", yaw: -60, label: "зал",
            variants: [
                { img: "meetup-light.jpg",         label: "Верхний свет" },
                { img: "meetup-yellow.jpg",        label: "Тёплая подсветка",        dy: 89 },
                { img: "meetup-yellow-corner.jpg", label: "Подсветка + лампа в углу", dy: 89 }
            ],
            links: [
                { to: "meetup_vhod", yaw: 3, pitch: -8 }
            ],
            info: [
                { yaw: -88, pitch: 2, text: "Экран и проектор для митапов" },
                { yaw: 95,  pitch: 0, text: "Полки с проектами резидентов" }
            ]
        }
    };

    const IMG_DIR = "img/";
    const DEBUG = /[?&]debug\b/.test(location.search);

    /* state */
    let lightsOn = true;
    const darkChoice = {};          // location id -> index of chosen dark variant
    let current = { loc: "gostinaya", variant: 0 };

    const sceneId = (loc, v) => loc + "__" + v;
    const parseScene = (id) => { const [loc, v] = id.split("__"); return { loc, variant: +v }; };
    const dyOf = (loc, v) => LOCATIONS[loc].variants[v].dy || 0;
    const roomOf = (loc) => ROOMS.find(r => r.id === LOCATIONS[loc].room);
    const normYaw = (y) => ((y + 540) % 360) - 180;

    function locTitle(locId) {
        const loc = LOCATIONS[locId], room = roomOf(locId);
        return loc.label ? room.title + " — " + loc.label : room.title;
    }

    // label for a hotspot that leads to another spot in the same room
    function spotLabel(locId) {
        const l = LOCATIONS[locId].label || "";
        return l.charAt(0).toUpperCase() + l.slice(1);
    }

    function variantFor(locId) {
        const n = LOCATIONS[locId].variants.length;
        if (lightsOn || n === 1) return 0;
        return darkChoice[locId] || 1;
    }

    /* hotspot markup */
    function renderHotspot(div, args) {
        div.classList.add("hs", "hs--" + args.kind);
        const label = document.createElement("span");
        label.className = "hs__label";
        label.textContent = args.text;
        div.appendChild(label);
        if (args.kind === "door") {
            div.setAttribute("role", "button");
            div.setAttribute("tabindex", "0");
            div.setAttribute("aria-label", args.text);
            div.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(args.to); }
            });
        }
    }

    function buildScenes() {
        const scenes = {};
        Object.keys(LOCATIONS).forEach((locId) => {
            const loc = LOCATIONS[locId];
            loc.variants.forEach((variant, v) => {
                const dy = variant.dy || 0;
                const hotSpots = [];
                loc.links.forEach((link) => {
                    const sameRoom = LOCATIONS[link.to].room === loc.room;
                    hotSpots.push({
                        pitch: link.pitch,
                        yaw: normYaw(link.yaw + dy),
                        cssClass: "hs-base",
                        createTooltipFunc: renderHotspot,
                        createTooltipArgs: {
                            kind: "door",
                            to: link.to,
                            text: sameRoom ? spotLabel(link.to) : locTitle(link.to)
                        },
                        clickHandlerFunc: () => goTo(link.to)
                    });
                });
                (loc.info || []).forEach((info) => {
                    hotSpots.push({
                        pitch: info.pitch,
                        yaw: normYaw(info.yaw + dy),
                        cssClass: "hs-base",
                        createTooltipFunc: renderHotspot,
                        createTooltipArgs: { kind: "info", text: info.text }
                    });
                });
                scenes[sceneId(locId, v)] = {
                    type: "equirectangular",
                    panorama: IMG_DIR + variant.img,
                    yaw: normYaw(loc.yaw + dy),
                    hotSpots: hotSpots
                };
            });
        });
        return scenes;
    }

    /* viewer */
    const viewer = pannellum.viewer("panorama", {
        default: {
            firstScene: sceneId("gostinaya", 0),
            sceneFadeDuration: 700,
            autoLoad: true,
            hfov: 105,
            minHfov: 40,
            maxHfov: 120,
            showFullscreenCtrl: true,
            keyboardZoom: true,
            strings: {
                loadingLabel: "Загрузка…",
                loadButtonLabel: "Нажмите, чтобы<br>загрузить панораму",
                bylineLabel: "",
                noPanoramaError: "Панорама не найдена.",
                fileAccessError: "Не удалось открыть файл %s.",
                malformedURLError: "Неверный адрес панорамы.",
                iOS8WebGLError: "Браузер не поддерживает WebGL.",
                genericWebGLError: "Браузер не поддерживает WebGL.",
                textureSizeError: "Панорама слишком большая для этого устройства (%s px, максимум %s px).",
                unknownError: "Неизвестная ошибка. Проверьте консоль браузера."
            }
        },
        scenes: buildScenes()
    });

    function goTo(locId) {
        const v = variantFor(locId);
        viewer.loadScene(sceneId(locId, v));
    }

    function setVariant(v) {
        const loc = current.loc;
        if (v === current.variant) return;
        // keep looking at the same spot of the room
        const yaw0 = viewer.getYaw() - dyOf(loc, current.variant);
        viewer.loadScene(sceneId(loc, v), viewer.getPitch(), normYaw(yaw0 + dyOf(loc, v)), viewer.getHfov());
    }

    /* UI */
    const $title = document.getElementById("room-title");
    const $switch = document.getElementById("light-switch");
    const $hint = document.getElementById("light-hint");
    const $modes = document.getElementById("light-modes");
    const $roomList = document.getElementById("room-list");

    ROOMS.forEach((room) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.room = room.id;
        btn.textContent = room.title;
        const hasDark = Object.values(LOCATIONS).some(l => l.room === room.id && l.variants.length > 1);
        if (hasDark) {
            const dot = document.createElement("span");
            dot.className = "room-nav__dark";
            dot.title = "Здесь можно выключить свет";
            dot.textContent = "💡";
            btn.appendChild(dot);
        }
        btn.addEventListener("click", () => goTo(room.entry));
        li.appendChild(btn);
        $roomList.appendChild(li);
    });

    function updateUi() {
        const loc = LOCATIONS[current.loc];
        $title.textContent = locTitle(current.loc);
        document.title = locTitle(current.loc) + " — 3D-тур, Черный лёд";

        const canSwitch = loc.variants.length > 1;
        const on = current.variant === 0;
        $switch.setAttribute("aria-checked", String(on));
        $switch.classList.toggle("is-off", !on);
        $switch.disabled = !canSwitch;
        const darkSpotInRoom = Object.keys(LOCATIONS).some(id =>
            id !== current.loc && LOCATIONS[id].room === loc.room && LOCATIONS[id].variants.length > 1);
        $hint.textContent = canSwitch
            ? (on ? "Выключите свет и посмотрите, как здесь вечером" : loc.variants[current.variant].label)
            : darkSpotInRoom
                ? "Подойдите ближе (красная кнопка) — там можно выключить свет"
                : "Здесь снимали только при верхнем свете";

        $modes.innerHTML = "";
        if (canSwitch && !on && loc.variants.length > 2) {
            loc.variants.forEach((variant, v) => {
                if (v === 0) return;
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = variant.label;
                b.classList.toggle("is-active", v === current.variant);
                b.addEventListener("click", () => { darkChoice[current.loc] = v; setVariant(v); });
                $modes.appendChild(b);
            });
        }

        $roomList.querySelectorAll("button").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.room === loc.room);
        });

        // warm up the other lighting variants of this spot
        loc.variants.forEach((variant, v) => {
            if (v !== current.variant) { const im = new Image(); im.src = IMG_DIR + variant.img; }
        });
    }

    $switch.addEventListener("click", () => {
        const loc = LOCATIONS[current.loc];
        if (loc.variants.length < 2) return;
        lightsOn = current.variant !== 0;   // flip: off -> on, on -> off
        setVariant(lightsOn ? 0 : (darkChoice[current.loc] || 1));
    });

    viewer.on("scenechange", (id) => {
        current = parseScene(id);
        if (LOCATIONS[current.loc].variants.length > 1) lightsOn = current.variant === 0;
        updateUi();
    });
    viewer.on("error", () => document.body.classList.add("has-error"));

    /* debug: click to read yaw/pitch in the variant-0 frame */
    if (DEBUG) {
        const $debug = document.getElementById("debug");
        $debug.hidden = false;
        window.tourViewer = viewer;     // for poking around in the console
        $debug.textContent = "debug: кликните по панораме";
        viewer.on("mouseup", (e) => {
            const [pitch, yaw] = viewer.mouseEventToCoords(e);
            const yaw0 = normYaw(yaw - dyOf(current.loc, current.variant));
            const msg = current.loc + ": { yaw: " + yaw0.toFixed(0) + ", pitch: " + pitch.toFixed(0) + " }";
            $debug.textContent = msg;
            console.log(msg);
        });
    }

    updateUi();
})();
