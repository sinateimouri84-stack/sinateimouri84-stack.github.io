// Draw and run the self-contained canvas trip to the Hour of Code lesson.
(function () {
  "use strict";

  var canvas = document.getElementById("road-game");
  if (!canvas) return;

  var context = canvas.getContext("2d");
  var stage = canvas.parentElement;
  var screen = document.getElementById("game-screen");
  var screenTitle = document.getElementById("game-screen-title");
  var screenMessage = document.getElementById("game-screen-message");
  var startButton = document.getElementById("game-start");
  var distanceDisplay = document.getElementById("game-distance");
  var scoreDisplay = document.getElementById("game-score");
  var progressTrack = document.querySelector(".route-track");
  var progressFill = document.getElementById("route-progress-fill");
  var routeCar = document.getElementById("route-car");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = "ready";
  var width = 0;
  var height = 0;
  var pixelRatio = 1;
  var player = { x: 0, y: 0, width: 0, height: 0 };
  var traffic = [];
  var tokens = [];
  var particles = [];
  var held = {};
  var score = 0;
  var distance = 1000;
  var roadOffset = 0;
  var cityOffset = 0;
  var lampOffset = 0;
  var trafficTimer = 0;
  var tokenTimer = 0;
  var lastFrame = 0;
  var hudTimer = 0;
  var animationFrame = 0;
  var introStartedAt = 0;
  var finishStartedAt = 0;
  var crashStartedAt = 0;
  var tick = 0;

  function roadWidth() {
    return Math.max(175, Math.min(width * 0.62, 480));
  }

  function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }

  function roundRect(x, y, rectWidth, rectHeight, radius) {
    context.beginPath();
    context.roundRect(x, y, rectWidth, rectHeight, radius);
    context.fill();
  }

  function resizeCanvas() {
    var bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    width = bounds.width;
    height = bounds.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    player.width = Math.max(23, Math.min(width * 0.052, 38));
    player.height = player.width * 1.55;
    player.x = clamp(player.x || width / 2, (width - roadWidth()) / 2 + player.width, (width + roadWidth()) / 2 - player.width);
    player.y = clamp(player.y || height * 0.76, height * 0.48, height - player.height * 0.4);
    drawScene(performance.now());
  }

  function drawCity() {
    var road = roadWidth();
    var roadLeft = (width - road) / 2;
    var roadRight = roadLeft + road;
    var rowHeight = 76;
    var offset = cityOffset % rowHeight;

    var skylineGradient = context.createLinearGradient(0, 0, 0, height * 0.5);
    skylineGradient.addColorStop(0, "#10201a");
    skylineGradient.addColorStop(1, "#0a110e");
    context.fillStyle = skylineGradient;
    context.fillRect(0, 0, width, height * 0.48);

    context.fillStyle = "rgba(102,233,255,.07)";
    for (var skylineIndex = 0; skylineIndex < 7; skylineIndex++) {
      var skylineWidth = 34 + (skylineIndex * 19) % 42;
      var skylineHeight = 30 + (skylineIndex * 27) % 68;
      var skylineX = (skylineIndex * 113 + 12) % Math.max(1, width - skylineWidth);
      if (skylineX > roadLeft - 7 && skylineX < roadRight + 7) continue;
      context.fillRect(skylineX, height * 0.43 - skylineHeight, skylineWidth, skylineHeight);
      context.fillStyle = "rgba(57,255,136,.12)";
      for (var windowY = height * 0.43 - skylineHeight + 8; windowY < height * 0.43 - 4; windowY += 12) {
        context.fillRect(skylineX + 6, windowY, 3, 3);
        context.fillRect(skylineX + skylineWidth - 10, windowY, 3, 3);
      }
      context.fillStyle = "rgba(102,233,255,.07)";
    }

    for (var row = -1; row < Math.ceil(height / rowHeight) + 1; row++) {
      var y = row * rowHeight + offset;
      var pattern = (row + 80) % 4;
      var buildingHeight = 38 + pattern * 7;
      var buildingWidth = Math.max(22, (roadLeft - 10) * (0.44 + (pattern % 2) * 0.12));
      drawBuilding(0, y, buildingWidth, buildingHeight, pattern);
      drawBuilding(roadRight + (roadRight < width ? 8 : 0), y - 18, Math.max(18, width - roadRight), buildingHeight + 12, (pattern + 2) % 4);
    }
  }

  function drawBuilding(x, y, buildingWidth, buildingHeight, variation) {
    if (buildingWidth < 15 || y + buildingHeight < 0 || y > height) return;
    context.fillStyle = variation % 2 ? "#111e18" : "#14221b";
    context.fillRect(x, y, buildingWidth, buildingHeight);
    context.fillStyle = variation % 2 ? "rgba(57,255,136,.19)" : "rgba(102,233,255,.16)";
    context.fillRect(x, y, buildingWidth, 2);

    var columns = Math.max(1, Math.floor(buildingWidth / 18));
    var rows = Math.max(1, Math.floor(buildingHeight / 15));
    context.fillStyle = variation % 2 ? "rgba(57,255,136,.22)" : "rgba(102,233,255,.2)";
    for (var column = 0; column < columns; column++) {
      for (var row = 0; row < rows; row++) {
        context.fillRect(x + 5 + column * 15, y + 8 + row * 13, 4, 5);
      }
    }
  }

  function drawStreetLamps() {
    var road = roadWidth();
    var roadLeft = (width - road) / 2;
    var roadRight = roadLeft + road;
    for (var y = -70 + lampOffset; y < height + 40; y += 132) {
      [-1, 1].forEach(function (side, index) {
        var x = side < 0 ? roadLeft - 9 : roadRight + 9;
        var lampY = y + index * 64;
        context.strokeStyle = "rgba(102,233,255,.55)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(x, lampY + 28);
        context.lineTo(x, lampY + 4);
        context.lineTo(x + (side < 0 ? -8 : 8), lampY + 4);
        context.stroke();
        context.save();
        context.shadowColor = "#66e9ff";
        context.shadowBlur = 12;
        context.fillStyle = "#b8f7ff";
        context.beginPath();
        context.arc(x + (side < 0 ? -8 : 8), lampY + 4, 2.5, 0, Math.PI * 2);
        context.fill();
        context.restore();
      });
    }
  }

  function drawRoad() {
    var road = roadWidth();
    var roadLeft = (width - road) / 2;
    var roadRight = roadLeft + road;
    var roadGradient = context.createLinearGradient(roadLeft, 0, roadRight, 0);
    roadGradient.addColorStop(0, "#111b15");
    roadGradient.addColorStop(0.5, "#18211c");
    roadGradient.addColorStop(1, "#111b15");
    context.fillStyle = roadGradient;
    context.fillRect(roadLeft, 0, road, height);

    context.save();
    context.shadowColor = "#39ff88";
    context.shadowBlur = 11;
    context.fillStyle = "#39ff88";
    context.fillRect(roadLeft, 0, 2, height);
    context.fillRect(roadRight - 2, 0, 2, height);
    context.restore();

    for (var lane = 1; lane < 3; lane++) {
      var lineX = roadLeft + (road * lane) / 3;
      for (var markerY = -54 + roadOffset; markerY < height; markerY += 66) {
        context.save();
        context.shadowColor = "#66e9ff";
        context.shadowBlur = 7;
        context.fillStyle = "rgba(102,233,255,.68)";
        context.fillRect(lineX - 1, markerY, 2, 30);
        context.restore();
      }
    }
  }

  function drawAdaBuilding(time) {
    if (state !== "ready" && state !== "intro") return;
    var road = roadWidth();
    var buildingWidth = Math.min(196, road * 0.76);
    var x = (width - buildingWidth) / 2;
    var y = 16;
    context.save();
    context.shadowColor = "#39ff88";
    context.shadowBlur = 20;
    context.fillStyle = "#15261d";
    roundRect(x, y, buildingWidth, 62, 5);
    context.shadowBlur = 0;
    context.fillStyle = "rgba(102,233,255,.35)";
    for (var windowIndex = 0; windowIndex < 5; windowIndex++) {
      context.fillRect(x + 12 + windowIndex * ((buildingWidth - 24) / 5), y + 34, 11, 8);
      context.fillRect(x + 12 + windowIndex * ((buildingWidth - 24) / 5), y + 48, 11, 8);
    }
    context.fillStyle = "#39ff88";
    context.shadowColor = "#39ff88";
    context.shadowBlur = 16;
    context.font = "bold 23px monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("ADA", width / 2, y + 17);
    context.restore();

    context.strokeStyle = "rgba(57,255,136,.7)";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(width / 2 - road * 0.42, y + 72);
    context.lineTo(width / 2 - road * 0.42, y + 91);
    context.moveTo(width / 2 + road * 0.42, y + 72);
    context.lineTo(width / 2 + road * 0.42, y + 91);
    context.moveTo(width / 2 - road * 0.42, y + 73);
    context.lineTo(width / 2 + road * 0.42, y + 73);
    context.stroke();

    var sinaX = player.x - player.width * 1.2;
    var sinaY = player.y + 2;
    if (state === "intro" && !reducedMotion) {
      var introProgress = clamp((time - introStartedAt) / 850, 0, 1);
      sinaX = player.x - player.width * (1.2 - introProgress);
      sinaY = player.y + 2 + Math.sin(introProgress * Math.PI * 5) * 2;
    }
    if (state === "ready" || time - introStartedAt < 720) drawSina(sinaX, sinaY, "Sina");
  }

  function drawSchool() {
    if (distance > 150 && state !== "arrival" && state !== "finished") return;
    var buildingWidth = Math.min(208, roadWidth() * 0.8);
    var x = (width - buildingWidth) / 2;
    var y = 15;
    context.save();
    context.shadowColor = "#66e9ff";
    context.shadowBlur = 18;
    context.fillStyle = "#18241f";
    context.beginPath();
    context.moveTo(x - 8, y + 20);
    context.lineTo(width / 2, y);
    context.lineTo(x + buildingWidth + 8, y + 20);
    context.closePath();
    context.fill();
    context.fillRect(x, y + 18, buildingWidth, 57);
    context.shadowBlur = 0;
    context.fillStyle = "rgba(102,233,255,.36)";
    for (var windowIndex = 0; windowIndex < 5; windowIndex++) {
      context.fillRect(x + 14 + windowIndex * ((buildingWidth - 28) / 5), y + 30, 12, 12);
    }
    context.fillStyle = "#66e9ff";
    context.shadowColor = "#66e9ff";
    context.shadowBlur = 14;
    context.font = "bold 14px monospace";
    context.textAlign = "center";
    context.fillText("SCHOOL", width / 2, y + 64);
    context.restore();

    for (var student = 0; student < 4; student++) {
      var studentX = width / 2 - 46 + student * 30;
      var waving = state === "arrival" || state === "finished" ? Math.sin(tick * 0.16 + student) * 5 : 0;
      drawSina(studentX, y + 104, "", waving, student % 2 ? "#66e9ff" : "#39ff88");
    }
  }

  function drawSina(x, y, label, wave, color) {
    wave = wave || 0;
    color = color || "#66e9ff";
    var scale = Math.max(0.7, player.width / 30);
    context.fillStyle = "#07100b";
    context.fillRect(x - 4 * scale, y + 14 * scale, 4 * scale, 8 * scale);
    context.fillRect(x + 1 * scale, y + 14 * scale, 4 * scale, 8 * scale);
    context.fillStyle = color;
    context.fillRect(x - 6 * scale, y + 5 * scale, 12 * scale, 10 * scale);
    context.fillStyle = "#f3d0ad";
    context.fillRect(x - 4 * scale, y - 2 * scale, 8 * scale, 8 * scale);
    context.fillStyle = "#152019";
    context.fillRect(x - 5 * scale, y - 4 * scale, 10 * scale, 4 * scale);
    context.strokeStyle = color;
    context.lineWidth = 2 * scale;
    context.beginPath();
    context.moveTo(x + 5 * scale, y + 8 * scale);
    context.lineTo(x + 10 * scale, y + 2 * scale + wave);
    context.stroke();
    if (label) {
      context.fillStyle = "#edf7f1";
      context.font = "bold 10px monospace";
      context.textAlign = "center";
      context.fillText(label, x, y + 34 * scale);
    }
  }

  function drawHeadlights(x, y, carWidth, carHeight, color) {
    context.save();
    context.globalAlpha = 0.17;
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(x - carWidth * 0.28, y + 2);
    context.lineTo(x - carWidth * 1.25, y - carHeight * 1.45);
    context.lineTo(x + carWidth * 1.25, y - carHeight * 1.45);
    context.lineTo(x + carWidth * 0.28, y + 2);
    context.closePath();
    context.fill();
    context.restore();
    context.fillStyle = "#efffbb";
    context.fillRect(x - carWidth * 0.34, y + 1, carWidth * 0.18, 3);
    context.fillRect(x + carWidth * 0.16, y + 1, carWidth * 0.18, 3);
  }

  function drawCar(x, y, carWidth, carHeight, color, isPlayer) {
    if (isPlayer) {
      context.save();
      context.globalAlpha = 0.25;
      context.strokeStyle = "#39ff88";
      context.lineWidth = Math.max(2, carWidth * 0.16);
      context.beginPath();
      context.moveTo(x - carWidth * 0.22, y + carHeight * 0.88);
      context.lineTo(x - carWidth * 0.22, y + carHeight * 1.85);
      context.moveTo(x + carWidth * 0.22, y + carHeight * 0.88);
      context.lineTo(x + carWidth * 0.22, y + carHeight * 1.85);
      context.stroke();
      context.restore();
    }
    context.fillStyle = "#030605";
    roundRect(x - carWidth * 0.43, y + carHeight * 0.14, carWidth * 0.22, carHeight * 0.29, 3);
    roundRect(x + carWidth * 0.21, y + carHeight * 0.14, carWidth * 0.22, carHeight * 0.29, 3);
    roundRect(x - carWidth * 0.43, y + carHeight * 0.58, carWidth * 0.22, carHeight * 0.29, 3);
    roundRect(x + carWidth * 0.21, y + carHeight * 0.58, carWidth * 0.22, carHeight * 0.29, 3);

    context.save();
    context.shadowColor = color;
    context.shadowBlur = isPlayer ? 13 : 4;
    context.fillStyle = color;
    roundRect(x - carWidth / 2, y, carWidth, carHeight, Math.max(5, carWidth * 0.18));
    context.restore();
    context.fillStyle = isPlayer ? "#10291b" : "#18221d";
    roundRect(x - carWidth * 0.31, y + carHeight * 0.24, carWidth * 0.62, carHeight * 0.28, 4);
    drawHeadlights(x, y, carWidth, carHeight, isPlayer ? "#dfff9c" : "#ffd98e");
  }

  function drawTokens(time) {
    tokens.forEach(function (token) {
      var pulse = 1 + Math.sin(time / 125 + token.phase) * 0.08;
      var radius = player.width * 0.52 * pulse;
      context.save();
      context.shadowColor = "#39ff88";
      context.shadowBlur = 17;
      context.fillStyle = "rgba(57,255,136,.22)";
      context.beginPath();
      context.arc(token.x, token.y, radius + 4, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#39ff88";
      context.beginPath();
      context.arc(token.x, token.y, radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#07100b";
      context.font = "bold " + Math.max(8, player.width * 0.31) + "px monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(token.label, token.x, token.y);
      context.restore();
    });
  }

  function drawParticles() {
    particles.forEach(function (particle) {
      var life = particle.life / particle.maxLife;
      context.globalAlpha = Math.max(0, life);
      context.fillStyle = particle.color;
      context.shadowColor = particle.color;
      context.shadowBlur = 8;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * life, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  function drawScene(time) {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#080e0b";
    context.fillRect(0, 0, width, height);
    drawCity();
    drawStreetLamps();
    drawRoad();
    drawAdaBuilding(time);
    drawSchool();

    traffic.forEach(function (car) {
      drawCar(car.x, car.y, player.width * 0.88, player.height * 0.88, "#e65c68", false);
    });
    drawTokens(time);
    drawParticles();
    drawCar(player.x, player.y, player.width, player.height, "#39ff88", true);
  }

  function updateHud() {
    distanceDisplay.textContent = Math.max(0, Math.ceil(distance)).toLocaleString() + " m";
    scoreDisplay.textContent = String(score);
    var progress = Math.round((1 - distance / 1000) * 100);
    progressFill.style.width = progress + "%";
    routeCar.style.left = progress + "%";
    progressTrack.setAttribute("aria-valuenow", String(progress));
  }

  function addSparks(x, y, color, count) {
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 28 + Math.random() * 95;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.3 + Math.random() * 0.35,
        maxLife: 0.65,
        size: 1.5 + Math.random() * 2.5,
        color: color
      });
    }
  }

  function updateParticles(delta) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var particle = particles[i];
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 35 * delta;
      particle.life -= delta;
      if (particle.life <= 0) particles.splice(i, 1);
    }
  }

  function showEndScreen(title, message, buttonText) {
    state = "finished";
    window.cancelAnimationFrame(animationFrame);
    screenTitle.textContent = title;
    screenMessage.textContent = message;
    startButton.textContent = buttonText;
    screen.hidden = false;
  }

  function resetGame() {
    score = 0;
    distance = 1000;
    traffic = [];
    tokens = [];
    particles = [];
    held = {};
    roadOffset = 0;
    cityOffset = 0;
    lampOffset = 0;
    trafficTimer = 0.7;
    tokenTimer = 0.35;
    player.x = width / 2;
    player.y = height * 0.76;
    stage.classList.remove("crashed");
    updateHud();
  }

  function beginTrip() {
    state = "playing";
    screen.hidden = true;
    canvas.focus();
    lastFrame = performance.now();
    animationFrame = window.requestAnimationFrame(update);
  }

  function startGame() {
    resetGame();
    screen.hidden = true;
    if (reducedMotion) {
      beginTrip();
      return;
    }
    state = "intro";
    introStartedAt = performance.now();
    lastFrame = introStartedAt;
    animationFrame = window.requestAnimationFrame(update);
  }

  function spawnTraffic() {
    var road = roadWidth();
    var left = (width - road) / 2;
    var laneIndex = Math.floor(Math.random() * 3);
    traffic.push({
      x: left + road * (laneIndex + 0.5) / 3,
      y: -player.height,
      speed: 165 + Math.min(95, (1000 - distance) * 0.09)
    });
  }

  function spawnToken() {
    var road = roadWidth();
    var left = (width - road) / 2;
    var laneIndex = Math.floor(Math.random() * 3);
    var symbols = ["{ }", "</>", "01"];
    tokens.push({
      x: left + road * (laneIndex + 0.5) / 3,
      y: -player.width,
      label: symbols[Math.floor(Math.random() * symbols.length)],
      phase: Math.random() * Math.PI * 2
    });
  }

  function overlaps(item, itemWidth, itemHeight) {
    return Math.abs(player.x - item.x) < (player.width + itemWidth) * 0.42 &&
      Math.abs(player.y - item.y) < (player.height + itemHeight) * 0.42;
  }

  function finishTrip(now) {
    state = "arrival";
    distance = 0;
    updateHud();
    finishStartedAt = now;
  }

  function crash(now) {
    state = "crash";
    crashStartedAt = now;
    stage.classList.remove("crashed");
    void stage.offsetWidth;
    stage.classList.add("crashed");
    addSparks(player.x, player.y + player.height / 2, "#ff8b76", 24);
  }

  function update(now) {
    if (state === "finished" || state === "ready") return;
    var delta = Math.min((now - lastFrame) / 1000, 0.04);
    lastFrame = now;
    tick += delta * 60;

    if (state === "intro") {
      drawScene(now);
      if (now - introStartedAt >= 850) {
        beginTrip();
        return;
      }
      animationFrame = window.requestAnimationFrame(update);
      return;
    }

    if (state === "arrival") {
      drawScene(now);
      if (now - finishStartedAt >= 850) {
        showEndScreen("You arrived!", "You arrived! The students are happy. Time to teach Hour of Code! Final score: " + score + ".", "Play again");
        return;
      }
      animationFrame = window.requestAnimationFrame(update);
      return;
    }

    if (state === "crash") {
      updateParticles(delta);
      drawScene(now);
      if (now - crashStartedAt >= 380) {
        stage.classList.remove("crashed");
        showEndScreen("Game over", "Your trip ended early. Final score: " + score + ".", "Try again");
        return;
      }
      animationFrame = window.requestAnimationFrame(update);
      return;
    }

    var progress = 1 - distance / 1000;
    var road = roadWidth();
    var roadLeft = (width - road) / 2;
    if (held.left) player.x -= 250 * delta;
    if (held.right) player.x += 250 * delta;
    if (held.up) player.y -= 175 * delta;
    if (held.down) player.y += 175 * delta;
    player.x = clamp(player.x, roadLeft + player.width * 0.7, roadLeft + road - player.width * 0.7);
    player.y = clamp(player.y, height * 0.48, height - player.height * 0.4);

    var worldSpeed = 155 + progress * 55;
    roadOffset = (roadOffset + worldSpeed * delta) % 66;
    cityOffset = (cityOffset + worldSpeed * delta * 0.24) % 76;
    lampOffset = (lampOffset + worldSpeed * delta) % 132;
    distance -= 68 * delta;
    trafficTimer -= delta;
    tokenTimer -= delta;
    if (trafficTimer <= 0) {
      spawnTraffic();
      trafficTimer = Math.max(0.62, 1.25 - progress * 0.42) + Math.random() * 0.28;
    }
    if (tokenTimer <= 0) {
      spawnToken();
      tokenTimer = 1.15 + Math.random() * 0.7;
    }

    for (var i = traffic.length - 1; i >= 0; i--) {
      traffic[i].y += (worldSpeed + traffic[i].speed * 0.24) * delta;
      if (overlaps(traffic[i], player.width * 0.82, player.height * 0.82)) {
        crash(now);
        break;
      }
      if (traffic[i].y > height + player.height) traffic.splice(i, 1);
    }
    if (state === "crash") {
      updateParticles(delta);
      drawScene(now);
      animationFrame = window.requestAnimationFrame(update);
      return;
    }

    for (var j = tokens.length - 1; j >= 0; j--) {
      tokens[j].y += worldSpeed * delta;
      if (overlaps(tokens[j], player.width, player.width)) {
        addSparks(tokens[j].x, tokens[j].y, "#39ff88", 12);
        score += 10;
        tokens.splice(j, 1);
      } else if (tokens[j].y > height + player.width) {
        tokens.splice(j, 1);
      }
    }
    updateParticles(delta);

    hudTimer += delta;
    if (hudTimer > 0.12) {
      updateHud();
      hudTimer = 0;
    }
    drawScene(now);

    if (distance <= 0) {
      finishTrip(now);
      animationFrame = window.requestAnimationFrame(update);
      return;
    }
    animationFrame = window.requestAnimationFrame(update);
  }

  function keyName(event) {
    return event.key.toLowerCase();
  }

  window.addEventListener("keydown", function (event) {
    if (state !== "playing") return;
    var key = keyName(event);
    var controls = ["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s"];
    if (controls.indexOf(key) !== -1) {
      event.preventDefault();
      if (key === "arrowleft" || key === "a") held.left = true;
      if (key === "arrowright" || key === "d") held.right = true;
      if (key === "arrowup" || key === "w") held.up = true;
      if (key === "arrowdown" || key === "s") held.down = true;
    }
  });

  window.addEventListener("keyup", function (event) {
    var key = keyName(event);
    if (key === "arrowleft" || key === "a") held.left = false;
    if (key === "arrowright" || key === "d") held.right = false;
    if (key === "arrowup" || key === "w") held.up = false;
    if (key === "arrowdown" || key === "s") held.down = false;
  });
  window.addEventListener("blur", function () { held = {}; });

  document.querySelectorAll("[data-game-direction]").forEach(function (button) {
    var direction = button.getAttribute("data-game-direction");
    button.addEventListener("pointerdown", function (event) {
      if (state !== "playing") return;
      event.preventDefault();
      held[direction] = true;
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (eventName) {
      button.addEventListener(eventName, function () { held[direction] = false; });
    });
  });

  startButton.addEventListener("click", startGame);
  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeCanvas).observe(canvas);
  } else {
    window.addEventListener("resize", resizeCanvas);
  }
  resizeCanvas();
  updateHud();
})();
