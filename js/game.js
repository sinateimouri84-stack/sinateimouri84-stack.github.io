// Small, self-contained canvas driving game for the Home page.
(function () {
  "use strict";

  var canvas = document.getElementById("road-game");
  if (!canvas) return;

  var context = canvas.getContext("2d");
  var screen = document.getElementById("game-screen");
  var screenTitle = document.getElementById("game-screen-title");
  var screenMessage = document.getElementById("game-screen-message");
  var startButton = document.getElementById("game-start");
  var distanceDisplay = document.getElementById("game-distance");
  var scoreDisplay = document.getElementById("game-score");
  var state = "ready";
  var width = 0;
  var height = 0;
  var pixelRatio = 1;
  var player = { x: 0, y: 0, width: 0, height: 0 };
  var traffic = [];
  var tokens = [];
  var held = {};
  var score = 0;
  var distance = 1000;
  var roadOffset = 0;
  var trafficTimer = 0;
  var tokenTimer = 0;
  var lastFrame = 0;
  var hudTimer = 0;
  var animationFrame = 0;

  function roadWidth() {
    return Math.max(175, Math.min(width * 0.62, 480));
  }

  function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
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
    player.width = Math.max(24, Math.min(width * 0.052, 38));
    player.height = player.width * 1.55;
    player.x = clamp(player.x || width / 2, (width - roadWidth()) / 2 + player.width, (width + roadWidth()) / 2 - player.width);
    player.y = clamp(player.y || height * 0.76, height * 0.48, height - player.height * 0.4);
    drawScene();
  }

  function roundedRect(x, y, rectWidth, rectHeight, radius) {
    context.beginPath();
    context.roundRect(x, y, rectWidth, rectHeight, radius);
    context.fill();
  }

  function drawCar(x, y, carWidth, carHeight, color, isPlayer) {
    context.fillStyle = "#030605";
    roundedRect(x - carWidth * 0.43, y + carHeight * 0.14, carWidth * 0.22, carHeight * 0.29, 3);
    roundedRect(x + carWidth * 0.21, y + carHeight * 0.14, carWidth * 0.22, carHeight * 0.29, 3);
    roundedRect(x - carWidth * 0.43, y + carHeight * 0.58, carWidth * 0.22, carHeight * 0.29, 3);
    roundedRect(x + carWidth * 0.21, y + carHeight * 0.58, carWidth * 0.22, carHeight * 0.29, 3);

    context.fillStyle = color;
    roundedRect(x - carWidth / 2, y, carWidth, carHeight, Math.max(5, carWidth * 0.18));
    context.fillStyle = isPlayer ? "#10291b" : "#18221d";
    roundedRect(x - carWidth * 0.31, y + carHeight * 0.24, carWidth * 0.62, carHeight * 0.28, 4);
    context.fillStyle = isPlayer ? "#caffdc" : "#d9e8df";
    context.fillRect(x - carWidth * 0.31, y + carHeight * 0.08, carWidth * 0.16, 3);
    context.fillRect(x + carWidth * 0.15, y + carHeight * 0.08, carWidth * 0.16, 3);
    if (isPlayer) {
      context.fillStyle = "#39ff88";
      context.fillRect(x - 2, y + carHeight * 0.72, 4, carHeight * 0.12);
    }
  }

  function drawScene() {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#09110d";
    context.fillRect(0, 0, width, height);

    var road = roadWidth();
    var roadLeft = (width - road) / 2;
    var roadRight = roadLeft + road;
    context.fillStyle = "#111a15";
    context.fillRect(roadLeft, 0, road, height);
    context.fillStyle = "#39ff88";
    context.fillRect(roadLeft, 0, 2, height);
    context.fillRect(roadRight - 2, 0, 2, height);

    context.fillStyle = "rgba(102, 233, 255, 0.16)";
    for (var lane = 1; lane < 3; lane++) {
      var lineX = roadLeft + (road * lane) / 3;
      for (var markerY = -54 + roadOffset; markerY < height; markerY += 66) {
        context.fillRect(lineX - 1, markerY, 2, 30);
      }
    }

    traffic.forEach(function (car) {
      drawCar(car.x, car.y, player.width * 0.88, player.height * 0.88, "#e65c68", false);
    });

    tokens.forEach(function (token) {
      context.save();
      context.shadowColor = "#39ff88";
      context.shadowBlur = 14;
      context.fillStyle = "#39ff88";
      context.beginPath();
      context.arc(token.x, token.y, player.width * 0.49, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#061109";
      context.font = "bold " + Math.max(9, player.width * 0.32) + "px monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(token.label, token.x, token.y);
      context.restore();
    });

    drawCar(player.x, player.y, player.width, player.height, "#39ff88", true);
  }

  function setHud() {
    distanceDisplay.textContent = Math.max(0, Math.ceil(distance)).toLocaleString() + " m";
    scoreDisplay.textContent = String(score);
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
    held = {};
    roadOffset = 0;
    trafficTimer = 0.7;
    tokenTimer = 0.35;
    player.x = width / 2;
    player.y = height * 0.76;
    setHud();
  }

  function startGame() {
    resetGame();
    state = "playing";
    screen.hidden = true;
    canvas.focus();
    lastFrame = performance.now();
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
      label: symbols[Math.floor(Math.random() * symbols.length)]
    });
  }

  function overlaps(item, itemWidth, itemHeight) {
    return Math.abs(player.x - item.x) < (player.width + itemWidth) * 0.42 &&
      Math.abs(player.y - item.y) < (player.height + itemHeight) * 0.42;
  }

  function update(now) {
    if (state !== "playing") return;
    var delta = Math.min((now - lastFrame) / 1000, 0.04);
    lastFrame = now;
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
        showEndScreen("Game over", "Code points: " + score + ". Try the trip again!", "Try again");
        return;
      }
      if (traffic[i].y > height + player.height) traffic.splice(i, 1);
    }

    for (var j = tokens.length - 1; j >= 0; j--) {
      tokens[j].y += worldSpeed * delta;
      if (overlaps(tokens[j], player.width, player.width)) {
        score += 10;
        tokens.splice(j, 1);
      } else if (tokens[j].y > height + player.width) {
        tokens.splice(j, 1);
      }
    }

    hudTimer += delta;
    if (hudTimer > 0.12) {
      setHud();
      hudTimer = 0;
    }
    drawScene();

    if (distance <= 0) {
      distance = 0;
      setHud();
      showEndScreen("You arrived!", "You arrived! Time to teach Hour of Code! Code points: " + score + ".", "Restart");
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
  setHud();
})();
