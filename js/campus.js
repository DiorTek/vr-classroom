
// =====================================================
// VR CAMPUS
// Environment, Character, Movement and Interactions
// =====================================================

const scene = document.querySelector("a-scene");

let started = false;

scene.addEventListener("loaded", init, { once: true });

if (scene.hasLoaded) {
    init();
}

function init() {

    if (started) return;
    started = true;

    const world = document.querySelector("#world");
    const player = document.querySelector("#player");
    const view = document.querySelector("#view");
    const body = document.querySelector("#body");
    const hint = document.querySelector("#hint");

    const solids = [];
    const keys = new Set();

    // =================================================
    // 1. REUSABLE OBJECT GENERATORS
    // =================================================

    function entity(parent, tag, attrs) {

        const element = document.createElement(tag);

        for (const [key, value] of Object.entries(attrs)) {
            element.setAttribute(key, value);
        }

        parent.appendChild(element);

        return element;
    }

    function box(parent, x, y, z, w, h, d, color, solid = false) {

        const element = entity(parent, "a-box", {
            position: `${x} ${y} ${z}`,
            width: w,
            height: h,
            depth: d,
            color: color
        });

        if (solid) {
            solids.push({
                x,
                z,
                w,
                d,
                active: true
            });
        }

        return element;
    }

    function label(x, y, z, value, width = 3) {

        return entity(world, "a-text", {
            position: `${x} ${y} ${z}`,
            value,
            width,
            align: "center",
            color: "#172b42"
        });
    }

    function interactive(element, name, action) {

        element.classList.add("interactive");

        element.addEventListener("mouseenter", () => {
            hint.textContent = name + " - E or Click";
        });

        element.addEventListener("mouseleave", () => {
            hint.textContent = "Explore the campus";
        });

        element.addEventListener("click", action);

        return element;
    }

    function wall(x, z, w, d) {

        box(
            world,
            x, 1.5, z,
            w, 3, d,
            "#e8e5da",
            true
        );
    }

    // =================================================
    // 2. CAMPUS FLOOR AND WALLS
    // =================================================

    // Classroom floor
    box(world, 0, -0.06, -4, 8, 0.12, 8, "#b99b79");

    // Computer laboratory floor
    box(world, 11, -0.06, -4, 8, 0.12, 8, "#9eafbb");

    // Connecting hallway
    box(world, 5.5, -0.06, -4, 3, 0.12, 8, "#d5c8ad");

    // Ceiling
    box(world, 5.5, 3.08, -4, 19, 0.16, 8, "#f5f5ed");

    // Exterior walls
    wall(5.5, -8, 19, 0.12);
    wall(5.5, 0, 19, 0.12);
    wall(-4, -4, 0.12, 8);
    wall(15, -4, 0.12, 8);

    // Interior walls with door openings
    for (const x of [4, 7]) {

        wall(x, -5.5, 0.12, 5);
        wall(x, -0.8, 0.12, 1.6);

        box(
            world,
            x, 2.65, -2.3,
            0.12, 0.7, 1.4,
            "#e8e5da"
        );
    }

    // =================================================
    // 3. INTERACTIVE DOORS
    // =================================================

    function door(x) {

        const pivot = entity(world, "a-entity", {
            position: `${x} 0 -3`
        });

        const panel = box(
            pivot,
            0, 1.1, 0.7,
            0.12, 2.2, 1.4,
            "#865d40"
        );

        // Door handle
        box(
            pivot,
            -0.09, 1.05, 1.2,
            0.08, 0.08, 0.08,
            "#d6b66a"
        );

        const barrier = {
            x,
            z: -2.3,
            w: 0.12,
            d: 1.4,
            active: true
        };

        solids.push(barrier);

        let open = false;

        interactive(panel, "Open / Close Door", () => {

            const position = player.object3D.position;

            // Prevent closing while standing near doorway
            if (
                open &&
                Math.hypot(
                    position.x - x,
                    position.z + 2.3
                ) < 1.1
            ) {
                return;
            }

            open = !open;

            barrier.active = !open;

            pivot.setAttribute(
                "rotation",
                `0 ${open ? 90 : 0} 0`
            );

            tone(150, 0.12);
        });
    }

    door(4);
    door(7);

    // =================================================
    // 4. ROOM LABELS
    // =================================================

    label(
        0, 2.6, -7.85,
        "EMERGING TECHNOLOGIES",
        5
    );

    label(
        11, 2.6, -7.85,
        "COMPUTER LABORATORY",
        5
    );

    label(
        5.5, 2.35, -7.85,
        "CAMPUS HALL",
        2.4
    );

    // =================================================
    // 5. STUDENT DESKS AND CHAIRS
    // =================================================

    function desk(x, z, computer = false) {

        // Desktop
        box(
            world,
            x, 0.77, z,
            1.35, 0.12, 0.7,
            "#a77c53",
            true
        );

        // Desk legs
        for (const dx of [-0.55, 0.55]) {

            for (const dz of [-0.25, 0.25]) {

                box(
                    world,
                    x + dx, 0.36, z + dz,
                    0.07, 0.72, 0.07,
                    "#45576a"
                );
            }
        }

        // Chair seat
        box(
            world,
            x, 0.44, z + 0.75,
            0.48, 0.1, 0.48,
            "#375a72",
            true
        );

        // Chair backrest
        box(
            world,
            x, 0.74, z + 0.95,
            0.48, 0.52, 0.08,
            "#375a72"
        );

        // Chair legs
        for (const dx of [-0.18, 0.18]) {

            for (const dz of [0.57, 0.91]) {

                box(
                    world,
                    x + dx, 0.2, z + dz,
                    0.05, 0.4, 0.05,
                    "#45576a"
                );
            }
        }

        // Computer workstation
        if (computer) {

            // Monitor stand
            box(
                world,
                x, 0.91, z - 0.15,
                0.35, 0.15, 0.24,
                "#303d4d"
            );

            // Monitor screen
            const monitor = box(
                world,
                x, 1.16, z - 0.22,
                0.65, 0.42, 0.08,
                "#182435"
            );

            let on = false;

            interactive(monitor, "Computer Monitor", () => {

                on = !on;

                monitor.setAttribute(
                    "color",
                    on ? "#63bde7" : "#182435"
                );

                tone(440, 0.08);
            });

            // Keyboard
            box(
                world,
                x, 0.85, z + 0.12,
                0.5, 0.035, 0.18,
                "#344454"
            );

        } else {

            // Student notebook
            box(
                world,
                x - 0.3, 0.86, z,
                0.28, 0.06, 0.22,
                "#3767a3"
            );
        }
    }

    // Classroom furniture
    for (const z of [-3.7, -5.2]) {

        for (const x of [-1.6, 1.6]) {
            desk(x, z);
        }
    }

    // Computer laboratory furniture
    for (const z of [-3.7, -5.2]) {

        for (const x of [9.4, 12.6]) {
            desk(x, z, true);
        }
    }

    // =================================================
    // 6. TEACHER'S TABLE
    // =================================================

    box(
        world,
        0, 0.8, -6.6,
        2, 0.15, 0.75,
        "#936943",
        true
    );

    for (const x of [-0.85, 0.85]) {

        box(
            world,
            x, 0.36, -6.6,
            0.12, 0.72, 0.6,
            "#45576a"
        );
    }

    // =================================================
    // 7. WHITEBOARD
    // =================================================

    box(
        world,
        -0.8, 1.85, -7.86,
        3.3, 1.3, 0.08,
        "#ffffff"
    );

    label(
        -0.8, 1.85, -7.79,
        "Welcome to VR",
        3
    );

    // =================================================
    // 8. INTERACTIVE PROJECTOR
    // =================================================

    const screen = box(
        world,
        2.6, 1.85, -7.85,
        1.9, 1.25, 0.08,
        "#26384d"
    );

    const slide = label(
        2.6, 1.85, -7.79,
        "",
        1.8
    );

    let slideIndex = 0;

    const slides = [
        "",
        "Virtual Reality",
        "Augmented Reality",
        "Thank you!"
    ];

    interactive(screen, "Projector: Next Slide", () => {

        slideIndex = (slideIndex + 1) % slides.length;

        screen.setAttribute(
            "color",
            slideIndex ? "#e6f3ff" : "#26384d"
        );

        slide.setAttribute(
            "value",
            slides[slideIndex]
        );

        tone(520, 0.08);
    });

    // =================================================
    // 9. INTERACTIVE LIGHTING
    // =================================================

    for (const x of [0, 11, 5.5]) {

        const lamp = box(
            world,
            x, 2.94, -4,
            1.1, 0.08, 2,
            "#ffffff"
        );

        const light = entity(world, "a-light", {
            type: "point",
            position: `${x} 2.7 -4`,
            intensity: 0.55,
            distance: 7
        });

        const lightSwitch = box(
            world,
            x + 1, 1.3, -0.13,
            0.18, 0.25, 0.06,
            "#67798c"
        );

        let on = true;

        interactive(lightSwitch, "Light Switch", () => {

            on = !on;

            light.setAttribute(
                "intensity",
                on ? 0.55 : 0
            );

            lamp.setAttribute(
                "color",
                on ? "#ffffff" : "#777777"
            );

            tone(220, 0.06);
        });
    }

    // =================================================
    // 10. CLASSROOM WINDOWS
    // =================================================

    for (const z of [-6, -4]) {

        // Window glass
        box(
            world,
            -3.9, 1.8, z,
            0.08, 1.25, 1.6,
            "#7eb9dc"
        );

        // Horizontal window frame
        box(
            world,
            -3.83, 1.8, z,
            0.06, 0.05, 1.6,
            "#ffffff"
        );

        // Vertical window frame
        box(
            world,
            -3.83, 1.8, z,
            0.06, 1.25, 0.05,
            "#ffffff"
        );
    }

    // =================================================
    // 11. HALLWAY LOCKERS AND BENCH
    // =================================================

    for (const z of [-6.8, -6, -5.2]) {

        box(
            world,
            6.6, 0.95, z,
            0.55, 1.9, 0.7,
            "#648399",
            true
        );

        // Locker handles
        box(
            world,
            6.29, 1, z,
            0.04, 0.07, 0.12,
            "#d7e0e5"
        );
    }

    // Hallway bench
    box(
        world,
        5.5, 0.45, -0.65,
        1.8, 0.14, 0.5,
        "#936943",
        true
    );

    // =================================================
    // 12. INTERACTIVE ROTATING CUBE
    // =================================================

    const cube = box(
        world,
        1.6, 1.04, -3.7,
        0.35, 0.35, 0.35,
        "#2563eb"
    );

    cube.setAttribute(
        "animation",
        "property: rotation; " +
        "to: 0 360 0; " +
        "loop: true; " +
        "dur: 5000; " +
        "easing: linear"
    );

    let changed = false;

    interactive(cube, "Change Cube Color", () => {

        changed = !changed;

        cube.setAttribute(
            "color",
            changed ? "#f97316" : "#2563eb"
        );

        tone(600, 0.08);
    });

    // =================================================
    // 13. FIRST-PERSON CHARACTER MODEL
    // =================================================

    // Shirt / upper body
    box(
        body,
        0, 1.22, 0.09,
        0.42, 0.48, 0.25,
        "#315a85"
    );

    // Waist
    box(
        body,
        0, 0.92, 0.08,
        0.39, 0.18, 0.23,
        "#27384e"
    );

    const legs = [];
    const arms = [];

    for (const side of [-1, 1]) {

        // Leg pivot
        const leg = entity(body, "a-entity", {
            position: `${side * 0.12} 0.88 0.08`
        });

        // Upper pants
        box(
            leg,
            0, -0.22, 0,
            0.17, 0.44, 0.19,
            "#34465d"
        );

        // Lower pants
        box(
            leg,
            0, -0.64, 0,
            0.15, 0.4, 0.17,
            "#34465d"
        );

        // Shoes
        box(
            leg,
            0, -0.82, -0.07,
            0.19, 0.13, 0.32,
            "#f1f1ed"
        );

        legs.push(leg);

        // Arm pivot
        const arm = entity(body, "a-entity", {
            position: `${side * 0.27} 1.43 0.08`
        });

        // Upper sleeve
        box(
            arm,
            0, -0.16, 0,
            0.15, 0.32, 0.17,
            "#315a85"
        );

        // Lower sleeve
        box(
            arm,
            0, -0.38, 0,
            0.12, 0.2, 0.13,
            "#315a85"
        );

        // Hand
        box(
            arm,
            0, -0.51, 0,
            0.12, 0.12, 0.13,
            "#b98462"
        );

        arms.push(arm);
    }

    // =================================================
    // 14. AUDIO SYSTEM
    // =================================================

    let audio;

    function unlock() {

        try {

            audio ??= new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

            if (audio.state === "suspended") {
                audio.resume();
            }

        } catch (error) {
            console.warn("Audio unavailable", error);
        }
    }

    // Object interaction sound
    function tone(frequency, duration) {

        if (!audio || audio.state !== "running") {
            return;
        }

        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const time = audio.currentTime;

        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.035, time);

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            time + duration
        );

        oscillator
            .connect(gain)
            .connect(audio.destination);

        oscillator.start();
        oscillator.stop(time + duration);
    }

    // Generated footstep sound
    function footstep() {

        if (!audio || audio.state !== "running") {
            return;
        }

        const length = Math.floor(
            audio.sampleRate * 0.11
        );

        const buffer = audio.createBuffer(
            1,
            length,
            audio.sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let i = 0; i < length; i++) {

            data[i] =
                (Math.random() * 2 - 1) *
                Math.pow(1 - i / length, 3);
        }

        const source = audio.createBufferSource();
        const filter = audio.createBiquadFilter();
        const gain = audio.createGain();

        source.buffer = buffer;

        filter.type = "lowpass";
        filter.frequency.value = 500;

        gain.gain.value = 0.13;

        source
            .connect(filter)
            .connect(gain)
            .connect(audio.destination);

        source.start();
    }

    // =================================================
    // 15. KEYBOARD INPUT
    // =================================================

    window.addEventListener("pointerdown", unlock);

    window.addEventListener("keydown", event => {

        unlock();

        keys.add(event.code);

        // Press E to interact
        if (event.code === "KeyE" && !event.repeat) {

            const cursor = view.querySelector("a-cursor");

            const target =
                cursor.components.raycaster
                    ?.intersectedEls?.[0];

            target?.emit("click");
        }
    });

    window.addEventListener("keyup", event => {

        keys.delete(event.code);
    });

    window.addEventListener("blur", () => {

        keys.clear();
    });

    // =================================================
    // 16. COLLISION DETECTION
    // =================================================

    function blocked(x, z) {

        // Exterior boundaries
        if (
            x < -3.78 ||
            x > 14.78 ||
            z < -7.78 ||
            z > -0.22
        ) {
            return true;
        }

        // Furniture, walls and closed doors
        return solids.some(solid =>

            solid.active &&

            Math.abs(x - solid.x) <
                solid.w / 2 + 0.19 &&

            Math.abs(z - solid.z) <
                solid.d / 2 + 0.19
        );
    }

    // =================================================
    // 17. PLAYER MOVEMENT AND WALKING ANIMATION
    // =================================================

    let last = performance.now();
    let phase = 0;
    let step = 0;

    function frame(now) {

        const deltaTime = Math.min(
            (now - last) / 1000,
            0.05
        );

        last = now;

        const yaw = view.object3D.rotation.y;

        // Rotate body according to camera direction
        body.object3D.rotation.y = yaw;

        let x =
            Number(keys.has("KeyD")) -
            Number(keys.has("KeyA"));

        let z =
            Number(keys.has("KeyS")) -
            Number(keys.has("KeyW"));

        const length = Math.hypot(x, z);

        const position = player.object3D.position;

        let moved = false;

        if (length) {

            // Normalize diagonal movement
            x /= length;
            z /= length;

            const speed = 2;

            const dx = (
                x * Math.cos(yaw) +
                z * Math.sin(yaw)
            ) * speed * deltaTime;

            const dz = (
                -x * Math.sin(yaw) +
                z * Math.cos(yaw)
            ) * speed * deltaTime;

            const oldX = position.x;
            const oldZ = position.z;

            // Horizontal movement
            if (!blocked(position.x + dx, position.z)) {
                position.x += dx;
            }

            // Forward and backward movement
            if (!blocked(position.x, position.z + dz)) {
                position.z += dz;
            }

            moved = Math.hypot(
                position.x - oldX,
                position.z - oldZ
            ) > 0.001;
        }

        // Walking animation and sound
        if (moved) {

            phase += deltaTime * 8;
            step += deltaTime;

            if (step > 0.39) {

                footstep();
                step = 0;
            }

        } else {

            phase = 0;
            step = 0.39;
        }

        const swing = moved
            ? Math.sin(phase) * 0.42
            : 0;

        // Animate legs
        legs[0].object3D.rotation.x = swing;
        legs[1].object3D.rotation.x = -swing;

        // Animate arms
        arms[0].object3D.rotation.x = -swing * 0.65;
        arms[1].object3D.rotation.x = swing * 0.65;

        // Subtle camera movement while walking
        view.object3D.position.y = 1.65 + (
            moved
                ? Math.sin(phase * 2) * 0.012
                : 0
        );

        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
}
