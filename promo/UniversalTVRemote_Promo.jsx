/*
 * Universal TV Remote — After Effects Project Generator
 * Run: File > Scripts > Run Script File > select this .jsx
 * Builds complete 60s cinematic promo with all scenes & animations
 */

(function() {
    app.beginUndoGroup("Universal TV Remote Promo");

    // ============ CONFIG ============
    var W = 1920, H = 1080, FPS = 30, DUR = 60;
    var GOLD = [212/255, 168/255, 67/255];
    var GOLD_LIGHT = [240/255, 214/255, 138/255];
    var NAVY = [6/255, 11/255, 24/255];
    var WHITE = [240/255, 232/255, 216/255];
    var GRAY = [138/255, 147/255, 168/255];
    var GREEN = [34/255, 197/255, 94/255];
    var BLUE = [59/255, 130/255, 246/255];
    var RED = [239/255, 68/255, 68/255];

    var proj = app.project;

    // ============ FOLDERS ============
    var rootFolder = proj.items.addFolder("Universal TV Remote Promo");
    var precompFolder = rootFolder.items.addFolder("Pre-Comps");
    var assetsFolder = rootFolder.items.addFolder("Assets");

    // ============ HELPERS ============
    function addSolid(comp, name, color, w, h) {
        var s = proj.items.addSolid(color, name, w || W, h || H, 1);
        var layer = comp.layers.add(s);
        layer.name = name;
        return layer;
    }

    function addText(comp, txt, fontSize, color, pos, fontName) {
        var tl = comp.layers.addText(txt);
        var tp = tl.property("Source Text").value;
        tp.resetCharStyle();
        tp.fontSize = fontSize || 48;
        tp.fillColor = color || WHITE;
        tp.font = fontName || "Arial";
        tp.justification = ParagraphJustification.LEFT_JUSTIFY;
        tl.property("Source Text").setValue(tp);
        if (pos) tl.property("Position").setValue(pos);
        return tl;
    }

    function addShape(comp, name) {
        var sl = comp.layers.addShape();
        sl.name = name;
        return sl;
    }

    function addRect(shapeLayer, x, y, w, h, color, roundness) {
        var grp = shapeLayer.property("Contents").addProperty("ADBE Vector Group");
        var rect = grp.property("Contents").addProperty("ADBE Vector Shape - Rect");
        rect.property("Size").setValue([w, h]);
        rect.property("Position").setValue([x || 0, y || 0]);
        rect.property("Roundness").setValue(roundness || 0);
        var fill = grp.property("Contents").addProperty("ADBE Vector Graphic - Fill");
        fill.property("Color").setValue(color || NAVY);
        return grp;
    }

    function addEllipse(shapeLayer, x, y, w, h, color) {
        var grp = shapeLayer.property("Contents").addProperty("ADBE Vector Group");
        var ell = grp.property("Contents").addProperty("ADBE Vector Shape - Ellipse");
        ell.property("Size").setValue([w, h]);
        ell.property("Position").setValue([x || 0, y || 0]);
        var fill = grp.property("Contents").addProperty("ADBE Vector Graphic - Fill");
        fill.property("Color").setValue(color || GOLD);
        return grp;
    }

    function addStrokeEllipse(shapeLayer, x, y, w, h, color, strokeW) {
        var grp = shapeLayer.property("Contents").addProperty("ADBE Vector Group");
        var ell = grp.property("Contents").addProperty("ADBE Vector Shape - Ellipse");
        ell.property("Size").setValue([w, h]);
        ell.property("Position").setValue([x || 0, y || 0]);
        var stroke = grp.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
        stroke.property("Color").setValue(color || GOLD);
        stroke.property("Stroke Width").setValue(strokeW || 2);
        return grp;
    }

    function easeKF(prop, time, val) {
        var idx = prop.addKey(time);
        prop.setValueAtKey(idx, val);
        var easeIn = new KeyframeEase(0, 75);
        var easeOut = new KeyframeEase(0, 75);
        if (val instanceof Array) {
            var eArr = [];
            for (var i = 0; i < val.length; i++) eArr.push(easeIn);
            prop.setTemporalEaseAtKey(idx, eArr, eArr);
        } else {
            prop.setTemporalEaseAtKey(idx, [easeIn], [easeOut]);
        }
        return idx;
    }

    function fadeIn(layer, startTime, dur) {
        var op = layer.property("Opacity");
        easeKF(op, startTime, 0);
        easeKF(op, startTime + (dur || 0.8), 100);
    }

    function fadeOut(layer, startTime, dur) {
        var op = layer.property("Opacity");
        easeKF(op, startTime, 100);
        easeKF(op, startTime + (dur || 0.6), 0);
    }

    function slideUp(layer, startTime, dur, dist) {
        var pos = layer.property("Position");
        var p = pos.value;
        easeKF(pos, startTime, [p[0], p[1] + (dist || 80)]);
        easeKF(pos, startTime + (dur || 0.8), p);
    }

    // ============ PHONE SHAPE BUILDER ============
    function buildPhone(comp, name, x, y, scale, screenColor) {
        var phone = addShape(comp, name);
        phone.property("Position").setValue([x, y]);
        phone.property("Scale").setValue([scale || 100, scale || 100]);

        // Body
        addRect(phone, 0, 0, 260, 540, [30/255, 37/255, 64/255], 32);
        // Screen
        addRect(phone, 0, 0, 240, 510, screenColor || [8/255, 13/255, 24/255], 24);
        // Notch
        addRect(phone, 0, -242, 90, 22, [14/255, 21/255, 37/255], 10);
        // Gold border glow
        addStrokeEllipse(phone, 0, 0, 300, 600, GOLD, 1);

        return phone;
    }

    // ============ TV SHAPE BUILDER ============
    function buildTV(comp, name, x, y, scale) {
        var tv = addShape(comp, name);
        tv.property("Position").setValue([x, y]);
        tv.property("Scale").setValue([scale || 100, scale || 100]);

        // Frame
        addRect(tv, 0, 0, 560, 340, [14/255, 21/255, 37/255], 12);
        // Screen
        addRect(tv, 0, 0, 530, 310, [10/255, 14/255, 26/255], 8);
        // Stand
        addRect(tv, 0, 185, 60, 24, [30/255, 37/255, 64/255], 4);
        // Base
        addRect(tv, 0, 200, 120, 6, [30/255, 37/255, 64/255], 3);
        // Gold border
        addStrokeEllipse(tv, 0, 0, 570, 350, GOLD, 1.5);

        return tv;
    }

    // ===================================================
    // SCENE 0: HERO INTRO (0s - 10s)
    // ===================================================
    var scene0 = proj.items.addComp("Scene 0 - Hero Intro", W, H, 1, 10, FPS);
    scene0.parentFolder = precompFolder;

    // BG
    var bg0 = addSolid(scene0, "BG Navy", NAVY);
    bg0.property("Opacity").setValue(100);

    // Gold ambient glow
    var glow0 = addSolid(scene0, "Gold Glow", GOLD);
    glow0.property("Opacity").setValue(8);
    glow0.property("Scale").setValue([120, 120]);
    var glowMask = glow0.Masks.addProperty("Mask");
    glowMask.property("Mask Feather").setValue([300, 300]);

    // 3D Phone with rotation
    var heroPhone = buildPhone(scene0, "Hero Phone", 1100, 540, 100);
    heroPhone.threeDLayer = true;

    // Phone 3D rotation animation
    var rotY = heroPhone.property("Y Rotation");
    easeKF(rotY, 0, -180);
    easeKF(rotY, 1.5, -30);
    easeKF(rotY, 3, -8);

    var rotX = heroPhone.property("X Rotation");
    easeKF(rotX, 0, 20);
    easeKF(rotX, 3, 4);

    // Phone scale bounce
    var sc0 = heroPhone.property("Scale");
    easeKF(sc0, 0, [40, 40, 40]);
    easeKF(sc0, 1.5, [95, 95, 95]);
    easeKF(sc0, 3, [100, 100, 100]);

    fadeIn(heroPhone, 0, 1);

    // N5 Logo circle
    var logoShape = addShape(scene0, "N5 Logo");
    addEllipse(logoShape, 0, 0, 50, 50, GOLD);
    logoShape.property("Position").setValue([1100, 340]);
    fadeIn(logoShape, 2.5, 0.6);

    var logoText = addText(scene0, "N5", 18, NAVY, [1100, 346], "Arial");
    logoText.property("Anchor Point").setValue([12, -6]);
    fadeIn(logoText, 2.5, 0.6);

    // Screen UI text elements
    var screenTitle = addText(scene0, "Universal TV Remote", 11, WHITE, [1100, 380], "Arial");
    fadeIn(screenTitle, 2.8, 0.5);
    var screenSub = addText(scene0, "Find and connect to your Smart TV", 8, GRAY, [1100, 398], "Arial");
    fadeIn(screenSub, 3, 0.5);

    // Scan ring animation
    var scanRing = addShape(scene0, "Scan Ring");
    addStrokeEllipse(scanRing, 0, 0, 60, 60, GOLD, 1.5);
    scanRing.property("Position").setValue([1100, 450]);
    var scSc = scanRing.property("Scale");
    scSc.expression = "freq=1; amp=40; s=50+amp*Math.abs(Math.sin(time*Math.PI*freq)); [s,s]";
    var scOp = scanRing.property("Opacity");
    scOp.expression = "freq=1; 100*Math.abs(Math.cos(time*Math.PI*freq))";
    fadeIn(scanRing, 3, 0.5);

    // Hero text - left side
    var badge0 = addText(scene0, "NHÓM 5  •  UED  •  2026", 14, GOLD, [120, 320], "Arial");
    fadeIn(badge0, 1.5, 0.8);
    slideUp(badge0, 1.5, 0.8);

    var title1 = addText(scene0, "Universal", 80, WHITE, [120, 410], "Arial");
    fadeIn(title1, 2, 0.8);
    slideUp(title1, 2, 0.8);

    var title2 = addText(scene0, "TV Remote", 80, GOLD, [120, 500], "Arial");
    fadeIn(title2, 2.3, 0.8);
    slideUp(title2, 2.3, 0.8);

    var tagline0 = addText(scene0, "One App. Every TV. Total Control.", 20, GRAY, [120, 560], "Arial");
    fadeIn(tagline0, 3, 0.8);
    slideUp(tagline0, 3, 0.8);

    // Tech chips
    var chips = ["Android", "Kotlin", "Jetpack Compose", "14+ Brands"];
    for (var c = 0; c < chips.length; c++) {
        var chip = addText(scene0, chips[c], 13, c == 3 ? GOLD : GRAY, [120 + c * 140, 620], "Arial");
        fadeIn(chip, 3.5 + c * 0.2, 0.6);
        slideUp(chip, 3.5 + c * 0.2, 0.6);
    }

    // Transition out (zoom in + fade)
    var allLayers0 = scene0.layers;
    for (var i = 1; i <= allLayers0.length; i++) {
        fadeOut(allLayers0[i], 9, 0.8);
    }

    // ===================================================
    // SCENE 1: DEVICE DISCOVERY (0s - 10s)
    // ===================================================
    var scene1 = proj.items.addComp("Scene 1 - Discovery", W, H, 1, 10, FPS);
    scene1.parentFolder = precompFolder;

    var bg1 = addSolid(scene1, "BG Navy", NAVY);

    // TV in center
    var discTV = buildTV(scene1, "Smart TV", 960, 400, 85);
    fadeIn(discTV, 0.3, 1);
    slideUp(discTV, 0.3, 1);

    // TV screen text
    var tvMsg = addText(scene1, "Connected to Universal TV Remote", 16, GOLD, [960, 380], "Arial");
    fadeIn(tvMsg, 1.5, 0.8);
    var tvIP = addText(scene1, "IP: 10.0.2.16  •  Port: 8080", 11, GRAY, [960, 410], "Arial");
    fadeIn(tvIP, 1.8, 0.8);

    // Wi-Fi icon (simple shape)
    var wifiShape = addShape(scene1, "WiFi Icon");
    addStrokeEllipse(wifiShape, 0, -10, 40, 40, GOLD, 2);
    addStrokeEllipse(wifiShape, 0, -5, 25, 25, GOLD, 2);
    addEllipse(wifiShape, 0, 5, 6, 6, GOLD);
    wifiShape.property("Position").setValue([960, 330]);
    fadeIn(wifiShape, 1, 0.8);

    // Brand logos orbiting (8 brands in circle)
    var brands = ["Samsung", "LG", "Sony", "TCL", "Roku", "Android\nTV", "Vizio", "Hisense"];
    var orbitR = 320;
    for (var b = 0; b < brands.length; b++) {
        var angle = (b / brands.length) * 360;
        // Brand circle
        var brandShape = addShape(scene1, "Brand " + brands[b]);
        addEllipse(brandShape, 0, 0, 72, 72, [15/255, 22/255, 38/255]);
        addStrokeEllipse(brandShape, 0, 0, 72, 72, GOLD, 1);
        brandShape.property("Position").setValue([960, 400]);

        // Orbit expression
        var bPos = brandShape.property("Position");
        bPos.expression = "var cx=960, cy=400, r=" + orbitR + ", speed=20, offset=" + angle + ";\n" +
            "var a = degreesToRadians(offset + time*speed);\n" +
            "[cx + r*Math.cos(a), cy + r*Math.sin(a)]";
        fadeIn(brandShape, 0.5 + b * 0.15, 0.6);

        // Brand text
        var brandTxt = addText(scene1, brands[b], 9, GOLD, [960, 400], "Arial");
        var btPos = brandTxt.property("Position");
        btPos.expression = "var cx=960, cy=400, r=" + orbitR + ", speed=20, offset=" + angle + ";\n" +
            "var a = degreesToRadians(offset + time*speed);\n" +
            "[cx + r*Math.cos(a), cy + r*Math.sin(a)+4]";
        fadeIn(brandTxt, 0.5 + b * 0.15, 0.6);
    }

    // Orbit ring (dashed circle)
    var orbitRing = addShape(scene1, "Orbit Ring");
    addStrokeEllipse(orbitRing, 0, 0, orbitR * 2, orbitR * 2, [GOLD[0], GOLD[1], GOLD[2]], 1);
    orbitRing.property("Position").setValue([960, 400]);
    orbitRing.property("Opacity").setValue(15);

    // Scan pulse rings
    for (var sp = 0; sp < 3; sp++) {
        var pulse = addShape(scene1, "Scan Pulse " + sp);
        addStrokeEllipse(pulse, 0, 0, 80, 80, GOLD, 2);
        pulse.property("Position").setValue([960, 400]);
        var pSc = pulse.property("Scale");
        pSc.expression = "var delay=" + sp + "; var t=(time-delay)%3; var s=50+t*200; [s,s]";
        var pOp = pulse.property("Opacity");
        pOp.expression = "var delay=" + sp + "; var t=(time-delay)%3; Math.max(0, 80-t*30)";
    }

    // Mini phone bottom-left
    var miniPhone = buildPhone(scene1, "Mini Phone", 250, 650, 55);
    miniPhone.property("Rotation").setValue(-5);
    fadeIn(miniPhone, 0.8, 1);

    var scanTxt = addText(scene1, "Scanning...", 10, GOLD, [250, 600], "Arial");
    fadeIn(scanTxt, 1.2, 0.5);
    var foundTxt = addText(scene1, "Found: UNKNOWN TV ✓", 9, GREEN, [250, 625], "Arial");
    fadeIn(foundTxt, 2, 0.5);

    // Discovery text
    var dTag = addText(scene1, "01 — DEVICE DISCOVERY", 12, GOLD, [1500, 720], "Arial");
    fadeIn(dTag, 1.2, 0.8); slideUp(dTag, 1.2, 0.8);
    var dTitle1 = addText(scene1, "Auto-Discover", 44, WHITE, [1500, 770], "Arial");
    fadeIn(dTitle1, 1.5, 0.8); slideUp(dTitle1, 1.5, 0.8);
    var dTitle2 = addText(scene1, "Your Smart TVs", 44, GOLD, [1500, 820], "Arial");
    fadeIn(dTitle2, 1.8, 0.8); slideUp(dTitle2, 1.8, 0.8);
    var dDesc = addText(scene1, "Supporting 14+ brands including\nSamsung, LG, Sony, TCL, Roku.", 13, GRAY, [1500, 880], "Arial");
    fadeIn(dDesc, 2.2, 0.8); slideUp(dDesc, 2.2, 0.8);

    // Fade out
    for (var i = 1; i <= scene1.layers.length; i++) fadeOut(scene1.layers[i], 9, 0.8);

    // ===================================================
    // SCENE 2: REMOTE CONTROL (0s - 10s)
    // ===================================================
    var scene2 = proj.items.addComp("Scene 2 - Remote Control", W, H, 1, 10, FPS);
    scene2.parentFolder = precompFolder;

    var bg2 = addSolid(scene2, "BG Navy", NAVY);

    // Large phone as remote
    var remotePhone = buildPhone(scene2, "Remote Phone", 580, 520, 115);
    remotePhone.threeDLayer = true;
    var rRotY = remotePhone.property("Y Rotation");
    easeKF(rRotY, 0, 12);
    easeKF(rRotY, 4, 8);
    fadeIn(remotePhone, 0.3, 1);

    // D-Pad circle
    var dpad = addShape(scene2, "D-Pad");
    addEllipse(dpad, 0, 0, 120, 120, [21/255, 29/255, 48/255]);
    addStrokeEllipse(dpad, 0, 0, 120, 120, GOLD, 1);
    // OK button
    addEllipse(dpad, 0, 0, 48, 48, GOLD);
    dpad.property("Position").setValue([580, 430]);
    fadeIn(dpad, 0.8, 0.6);

    var okTxt = addText(scene2, "OK", 12, NAVY, [580, 435], "Arial");
    fadeIn(okTxt, 0.8, 0.6);

    // Direction arrows
    var arrows = [{t:"▲",x:580,y:375},{t:"▼",x:580,y:485},{t:"◀",x:525,y:430},{t:"▶",x:635,y:430}];
    for (var a = 0; a < arrows.length; a++) {
        var arr = addText(scene2, arrows[a].t, 10, GRAY, [arrows[a].x, arrows[a].y], "Arial");
        fadeIn(arr, 1 + a * 0.1, 0.4);
    }

    // Quick action buttons
    var qaLabels = ["⏻ Power", "⌂ Home", "← Back", "◉ Source", "≡ Menu"];
    for (var q = 0; q < qaLabels.length; q++) {
        var qa = addText(scene2, qaLabels[q], 9, BLUE, [440 + q * 60, 280], "Arial");
        fadeIn(qa, 1.2 + q * 0.1, 0.4);
    }

    // Color buttons
    var colors = [{c:RED,l:"A"},{c:GREEN,l:"B"},{c:[234/255, 179/255, 8/255],l:"C"},{c:BLUE,l:"D"}];
    for (var cl = 0; cl < colors.length; cl++) {
        var colBtn = addShape(scene2, "Color " + colors[cl].l);
        addEllipse(colBtn, 0, 0, 28, 28, colors[cl].c);
        colBtn.property("Position").setValue([505 + cl * 50, 530]);
        fadeIn(colBtn, 1.5, 0.4);
    }

    // Numpad grid
    var nums = ["1","2","3","4","5","6","7","8","9","","0","⌫"];
    for (var n = 0; n < nums.length; n++) {
        if (nums[n] === "") continue;
        var col = n % 3;
        var row = Math.floor(n / 3);
        var numT = addText(scene2, nums[n], 11, GOLD, [480 + col * 70, 590 + row * 35], "Arial");
        fadeIn(numT, 1.8 + n * 0.05, 0.3);
    }

    // Button press animation (pulse circles appearing)
    var pressTargets = [{t:3, x:580, y:375}, {t:4, x:635, y:430}, {t:5, x:580, y:435}, {t:6, x:580, y:485}];
    for (var pt = 0; pt < pressTargets.length; pt++) {
        var pressCircle = addShape(scene2, "Press " + pt);
        addStrokeEllipse(pressCircle, 0, 0, 30, 30, GOLD, 2);
        pressCircle.property("Position").setValue([pressTargets[pt].x, pressTargets[pt].y]);
        pressCircle.inPoint = pressTargets[pt].t;
        pressCircle.outPoint = pressTargets[pt].t + 0.5;
        var pcSc = pressCircle.property("Scale");
        easeKF(pcSc, pressTargets[pt].t, [80, 80]);
        easeKF(pcSc, pressTargets[pt].t + 0.4, [250, 250]);
        var pcOp = pressCircle.property("Opacity");
        easeKF(pcOp, pressTargets[pt].t, 100);
        easeKF(pcOp, pressTargets[pt].t + 0.4, 0);
    }

    // Remote text - right side
    var rTag = addText(scene2, "02 — REMOTE CONTROL", 12, GOLD, [1050, 300], "Arial");
    fadeIn(rTag, 0.6, 0.8); slideUp(rTag, 0.6, 0.8);
    var rT1 = addText(scene2, "Full D-Pad", 48, WHITE, [1050, 370], "Arial");
    fadeIn(rT1, 0.9, 0.8); slideUp(rT1, 0.9, 0.8);
    var rT2 = addText(scene2, "Remote Control", 48, GOLD, [1050, 430], "Arial");
    fadeIn(rT2, 1.2, 0.8); slideUp(rT2, 1.2, 0.8);
    var rDesc = addText(scene2, "Volume, channel, power, numpad\n& touchpad in one premium interface.", 14, GRAY, [1050, 500], "Arial");
    fadeIn(rDesc, 1.6, 0.8); slideUp(rDesc, 1.6, 0.8);

    // Stats
    var stats = [{v:"20+",l:"ACTIONS"},{v:"<5ms",l:"LATENCY"},{v:"Haptic",l:"FEEDBACK"}];
    for (var st = 0; st < stats.length; st++) {
        var stV = addText(scene2, stats[st].v, 28, GOLD, [1050 + st * 150, 600], "Arial");
        fadeIn(stV, 2 + st * 0.2, 0.6); slideUp(stV, 2 + st * 0.2, 0.6);
        var stL = addText(scene2, stats[st].l, 10, GRAY, [1050 + st * 150, 630], "Arial");
        fadeIn(stL, 2.1 + st * 0.2, 0.6);
    }

    for (var i = 1; i <= scene2.layers.length; i++) fadeOut(scene2.layers[i], 9, 0.8);

    // ===================================================
    // SCENE 3: MEDIA CAST (0s - 10s)
    // ===================================================
    var scene3 = proj.items.addComp("Scene 3 - Media Cast", W, H, 1, 10, FPS);
    scene3.parentFolder = precompFolder;

    var bg3 = addSolid(scene3, "BG Navy", NAVY);

    var castPhone = buildPhone(scene3, "Cast Phone", 380, 500, 100);
    castPhone.threeDLayer = true;
    easeKF(castPhone.property("Y Rotation"), 0, -8);
    fadeIn(castPhone, 0.3, 1);

    // Cast UI text
    var castTitle = addText(scene3, "Media Cast", 14, GOLD, [380, 330], "Arial");
    fadeIn(castTitle, 0.8, 0.5);
    var castOpt1 = addText(scene3, "🖼 Image", 10, GOLD, [340, 400], "Arial");
    fadeIn(castOpt1, 1.2, 0.5);
    var castOpt2 = addText(scene3, "🎬 Video", 10, GRAY, [430, 400], "Arial");
    fadeIn(castOpt2, 1.3, 0.5);
    var castBtn0 = addText(scene3, "📡 Cast to TV", 11, GRAY, [380, 470], "Arial");
    fadeIn(castBtn0, 1.5, 0.5);

    // Cast button becomes active
    easeKF(castBtn0.property("Source Text"), 4, castBtn0.property("Source Text").value);
    // Can't change text dynamically easily, so we use opacity swap
    var castActive = addText(scene3, "✓ Casting to TV...", 11, GOLD, [380, 470], "Arial");
    castActive.property("Opacity").setValue(0);
    easeKF(castActive.property("Opacity"), 4, 0);
    easeKF(castActive.property("Opacity"), 4.3, 100);
    easeKF(castBtn0.property("Opacity"), 4, 100);
    easeKF(castBtn0.property("Opacity"), 4.3, 0);

    // TV receiving
    var castTV = buildTV(scene3, "Cast TV", 1100, 420, 75);
    fadeIn(castTV, 0.6, 1);

    var castStatus = addText(scene3, "Casting to TV...", 16, GOLD, [1100, 430], "Arial");
    fadeIn(castStatus, 4.5, 0.8);

    // Media flying particles
    for (var mp = 0; mp < 3; mp++) {
        var particle = addText(scene3, ["🖼", "🎬", "📷"][mp], 24, WHITE, [500, 400 + mp * 40], "Arial");
        particle.inPoint = 4.5 + mp * 0.5;
        var pPos = particle.property("Position");
        easeKF(pPos, 4.5 + mp * 0.5, [500, 400 + mp * 40]);
        easeKF(pPos, 5.5 + mp * 0.5, [1050, 420]);
        fadeIn(particle, 4.5 + mp * 0.5, 0.3);
        fadeOut(particle, 5.3 + mp * 0.5, 0.3);
    }

    // Text
    var cTag = addText(scene3, "03 — MEDIA CAST", 12, GOLD, [1050, 650], "Arial");
    fadeIn(cTag, 0.9, 0.8); slideUp(cTag, 0.9, 0.8);
    var cT1 = addText(scene3, "Cast Media", 44, GOLD, [1050, 710], "Arial");
    fadeIn(cT1, 1.2, 0.8); slideUp(cT1, 1.2, 0.8);
    var cT2 = addText(scene3, "To Your TV", 44, WHITE, [1050, 760], "Arial");
    fadeIn(cT2, 1.5, 0.8); slideUp(cT2, 1.5, 0.8);

    for (var i = 1; i <= scene3.layers.length; i++) fadeOut(scene3.layers[i], 9, 0.8);

    // ===================================================
    // SCENE 4: SCREEN MIRROR (0s - 10s)
    // ===================================================
    var scene4 = proj.items.addComp("Scene 4 - Screen Mirror", W, H, 1, 10, FPS);
    scene4.parentFolder = precompFolder;

    var bg4 = addSolid(scene4, "BG Navy", NAVY);

    var mirrorPhone = buildPhone(scene4, "Mirror Phone", 350, 500, 100);
    fadeIn(mirrorPhone, 0.3, 1);

    var mirrorTitle = addText(scene4, "Screen Mirror", 14, GOLD, [350, 330], "Arial");
    fadeIn(mirrorTitle, 0.8, 0.5);
    var mirrorBtn = addText(scene4, "🖥 Start Mirroring", 11, NAVY, [350, 450], "Arial");
    fadeIn(mirrorBtn, 1, 0.5);

    // Mirror beam lines
    for (var ml = 0; ml < 3; ml++) {
        var beam = addShape(scene4, "Beam " + ml);
        addRect(beam, 0, 0, 200, 2, GOLD, 1);
        beam.property("Position").setValue([700, 420 + ml * 20]);
        beam.property("Opacity").setValue(0);
        var bOp = beam.property("Opacity");
        bOp.expression = "var d=" + ml * 0.3 + "; 30+30*Math.sin((time-d)*Math.PI*2)";
        fadeIn(beam, 1.5 + ml * 0.2, 0.5);
    }

    // TV showing mirror
    var mirrorTV = buildTV(scene4, "Mirror TV", 1100, 420, 75);
    fadeIn(mirrorTV, 0.5, 1);
    var mirrorActive = addText(scene4, "Screen Mirroring Active", 14, GREEN, [1100, 380], "Arial");
    fadeIn(mirrorActive, 2, 0.8);
    var liveBadge = addText(scene4, "LIVE • 720p • ~15fps", 10, GREEN, [1100, 470], "Arial");
    fadeIn(liveBadge, 2.5, 0.8);

    // Spec pills
    var specs = [{v:"720×1280",l:"RESOLUTION"},{v:"~15 fps",l:"FRAME RATE"},{v:"MJPEG",l:"FORMAT"},{v:"8889",l:"PORT"}];
    for (var sp = 0; sp < specs.length; sp++) {
        var col2 = sp % 2;
        var row2 = Math.floor(sp / 2);
        var spV = addText(scene4, specs[sp].v, 20, GOLD, [1000 + col2 * 200, 600 + row2 * 70], "Arial");
        fadeIn(spV, 1.5 + sp * 0.2, 0.6); slideUp(spV, 1.5 + sp * 0.2, 0.6);
        var spL = addText(scene4, specs[sp].l, 9, GRAY, [1000 + col2 * 200, 625 + row2 * 70], "Arial");
        fadeIn(spL, 1.6 + sp * 0.2, 0.6);
    }

    var mTag = addText(scene4, "04 — SCREEN MIRROR", 12, GOLD, [1000, 530], "Arial");
    fadeIn(mTag, 1, 0.8); slideUp(mTag, 1, 0.8);
    var mT1 = addText(scene4, "Mirror Your Screen", 44, GOLD, [1000, 570], "Arial");
    fadeIn(mT1, 1.3, 0.8); slideUp(mT1, 1.3, 0.8);

    for (var i = 1; i <= scene4.layers.length; i++) fadeOut(scene4.layers[i], 9, 0.8);

    // ===================================================
    // SCENE 5: FINALE (0s - 10s)
    // ===================================================
    var scene5 = proj.items.addComp("Scene 5 - Finale", W, H, 1, 10, FPS);
    scene5.parentFolder = precompFolder;

    var bg5 = addSolid(scene5, "BG Navy", NAVY);

    // Three phone fan
    var fanPhones = [
        {x: 660, y: 360, rot: 12, sc: 70},
        {x: 960, y: 320, rot: 0, sc: 85},
        {x: 1260, y: 360, rot: -12, sc: 70}
    ];
    for (var fp = 0; fp < fanPhones.length; fp++) {
        var fpPhone = buildPhone(scene5, "Fan Phone " + fp, fanPhones[fp].x, fanPhones[fp].y, fanPhones[fp].sc);
        fpPhone.property("Rotation").setValue(fanPhones[fp].rot);
        fadeIn(fpPhone, 0.3 + fp * 0.2, 0.8);
        slideUp(fpPhone, 0.3 + fp * 0.2, 0.8, 50);
    }

    // N5 Logo big
    var bigLogo = addShape(scene5, "N5 Logo Big");
    addEllipse(bigLogo, 0, 0, 90, 90, GOLD);
    bigLogo.property("Position").setValue([960, 570]);
    fadeIn(bigLogo, 1, 0.8);
    // Glow pulse
    var blSc = bigLogo.property("Scale");
    blSc.expression = "var s=100+5*Math.sin(time*Math.PI); [s,s]";

    var n5Big = addText(scene5, "N5", 32, NAVY, [960, 578], "Arial");
    fadeIn(n5Big, 1, 0.8);

    var finTitle = addText(scene5, "Universal TV Remote", 56, GOLD, [960, 660], "Arial");
    var ftTp = finTitle.property("Source Text").value;
    ftTp.justification = ParagraphJustification.CENTER_JUSTIFY;
    finTitle.property("Source Text").setValue(ftTp);
    fadeIn(finTitle, 1.3, 0.8); slideUp(finTitle, 1.3, 0.8);

    var finTag = addText(scene5, "One App. Every TV. Total Control.", 18, GRAY, [960, 720], "Arial");
    var ftTp2 = finTag.property("Source Text").value;
    ftTp2.justification = ParagraphJustification.CENTER_JUSTIFY;
    finTag.property("Source Text").setValue(ftTp2);
    fadeIn(finTag, 1.8, 0.8); slideUp(finTag, 1.8, 0.8);

    var finBadge = addText(scene5, "Nhóm 5 • UED • 2026", 12, GRAY, [960, 760], "Arial");
    fadeIn(finBadge, 2.2, 0.8);

    // Download button shape
    var dlBtn = addShape(scene5, "Download Btn");
    addRect(dlBtn, 0, 0, 320, 56, GOLD, 28);
    dlBtn.property("Position").setValue([960, 820]);
    fadeIn(dlBtn, 2.5, 0.8); slideUp(dlBtn, 2.5, 0.8);
    var dlSc = dlBtn.property("Scale");
    dlSc.expression = "var s=100+2*Math.sin(time*Math.PI*0.8); [s,s]";

    var dlText = addText(scene5, "▶  Download on Google Play", 15, NAVY, [960, 826], "Arial");
    fadeIn(dlText, 2.5, 0.8); slideUp(dlText, 2.5, 0.8);

    // Architecture pills
    var archPills = ["Kotlin", "Compose", "MVVM", "Factory", "Coroutines", "OkHttp"];
    for (var ap = 0; ap < archPills.length; ap++) {
        var pill = addText(scene5, archPills[ap], 11, GRAY, [700 + ap * 90, 890], "Arial");
        fadeIn(pill, 3 + ap * 0.15, 0.5);
    }

    // ===================================================
    // MAIN COMP - Assemble all scenes
    // ===================================================
    var mainComp = proj.items.addComp("MAIN - Universal TV Remote Promo", W, H, 1, DUR, FPS);
    mainComp.parentFolder = rootFolder;

    // BG
    var mainBG = addSolid(mainComp, "BG", NAVY);

    // Place scenes sequentially with 10s each
    var sceneComps = [scene0, scene1, scene2, scene3, scene4, scene5];
    var sceneTimes = [0, 10, 20, 30, 40, 50];

    for (var sc = 0; sc < sceneComps.length; sc++) {
        var scLayer = mainComp.layers.add(sceneComps[sc]);
        scLayer.startTime = sceneTimes[sc];
        scLayer.inPoint = sceneTimes[sc];
        scLayer.outPoint = sceneTimes[sc] + 10;
    }

    // Add zoom transition between scenes
    for (var tr = 0; tr < sceneComps.length; tr++) {
        var trLayer = mainComp.layer(sceneComps.length - tr);
        var tStart = sceneTimes[tr];

        // Scale zoom entrance
        var trSc = trLayer.property("Scale");
        if (tr > 0) {
            easeKF(trSc, tStart, [85, 85]);
            easeKF(trSc, tStart + 1, [100, 100]);
        }

        // Fade between scenes
        if (tr > 0) fadeIn(trLayer, tStart, 0.8);
    }

    mainComp.openInViewer();

    app.endUndoGroup();
    alert("✅ Universal TV Remote Promo project created!\n\n" +
          "Main comp: 'MAIN - Universal TV Remote Promo' (60s)\n" +
          "6 scene pre-comps in 'Pre-Comps' folder\n\n" +
          "💡 Tips:\n" +
          "- Replace 'Arial' with 'Outfit' or 'Inter' for premium look\n" +
          "- Add Motion Blur (Ctrl+Shift+M) to all layers\n" +
          "- Add Gaussian Blur effect on transition frames\n" +
          "- Add Glow effect on gold elements\n" +
          "- Add your app screenshots as replacements for phone screens\n" +
          "- Save as .aep via File > Save As");
})();
