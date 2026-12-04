(() => {
  const app = window.libraryApp;
  document.addEventListener("click", async event => {
    const button = event.target.closest("[data-export]");
    if (!button) return;
    try {
      const tweets = await app.loadJson("data/tweets.json");
      const tweet = tweets.find(item => item.id === button.dataset.export);
      if (!tweet) return;
      const size = document.querySelector("#export-size")?.value || "1080x1080";
      const [width, height] = size.split("x").map(Number);
      const template = document.querySelector("#export-template")?.value || "emerald-gold";
      exportTweet(tweet, width, height, template);
    } catch (error) { console.error(error); }
  });

  function exportTweet(tweet, width, height, template) {
    const background = new Image();
    background.onload = () => renderTweet(tweet, width, height, template, background);
    background.onerror = () => renderTweet(tweet, width, height, template);
    background.src = new URL(`${app.root || "."}/assets/images/logo/tweet-background.png`, location.href).href;
  }

  function renderTweet(tweet, width, height, template, background) {
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    const palette = {
      "emerald-gold": ["#0d1b16", "#c5a46d", "#f5f1e8"],
      paper: ["#f3efe5", "#493729", "#29251f"],
      luxury: ["#111111", "#d9bd82", "#f5f1e8"],
      geometric: ["#14251f", "#c5a46d", "#faf7ef"]
    }[template] || ["#0d1b16", "#c5a46d", "#f5f1e8"];
    ctx.fillStyle = palette[0]; ctx.fillRect(0, 0, width, height);
    if (background) {
      const maxSize = Math.min(width, height) * .72;
      const scale = Math.min(maxSize / background.naturalWidth, maxSize / background.naturalHeight);
      const imageWidth = background.naturalWidth * scale;
      const imageHeight = background.naturalHeight * scale;
      ctx.save();
      ctx.globalAlpha = .12;
      ctx.drawImage(background, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
      ctx.restore();
    }
    ctx.strokeStyle = palette[1]; ctx.lineWidth = Math.max(3, width * 0.008);
    ctx.strokeRect(width * .06, height * .06, width * .88, height * .88);
    if (template === "geometric") {
      ctx.globalAlpha = .12;
      for (let y = 0; y < height; y += height / 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y + height / 16); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.fillStyle = palette[2];
    const margin = width * .14;
    let fontSize = Math.max(34, width * .055);
    ctx.font = `700 ${fontSize}px Tahoma, Arial`;
    let lines = wrapText(ctx, tweet.text || "", width - margin * 2);
    while (lines.length * fontSize * 1.55 > height * .62 && fontSize > 30) {
      fontSize -= 2; ctx.font = `700 ${fontSize}px Tahoma, Arial`;
      lines = wrapText(ctx, tweet.text || "", width - margin * 2);
    }
    const lineHeight = fontSize * 1.55;
    let y = (height - lines.length * lineHeight) * .48;
    for (const line of lines) { ctx.fillText(line, width - margin, y); y += lineHeight; }
    ctx.font = `700 ${Math.max(26, width * .028)}px Tahoma, Arial`;
    ctx.fillStyle = palette[1];
    const footerY = height * .88;
    if (tweet.author) ctx.fillText(tweet.author, width - margin, footerY);
    ctx.fillText("مكتبة أبي الخطاب للعلوم الشرعية", width - margin, footerY + Math.max(38, height * .05));
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `tweet-${tweet.id || "export"}-${width}x${height}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) line = test;
      else { if (line) lines.push(line); line = word; }
    }
    if (line) lines.push(line);
    return lines;
  }
})();
