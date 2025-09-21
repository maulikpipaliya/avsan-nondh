class MemorialGenerator {
  constructor() {
    this.canvas = document.getElementById("memorialCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.form = document.getElementById("memorialForm");
    this.downloadBtn = document.getElementById("downloadBtn");
    this.portraitFile = null;
    this.debounceTimer = null;

    this.setupEventListeners();
    this.setCanvasSize();
    this.initializePreview();
  }

  setCanvasSize() {
    // Set canvas size for high quality output
    this.canvas.width = 800;
    this.canvas.height = 1000;
  }

  setupEventListeners() {
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.generateMemorial();
    });

    this.downloadBtn.addEventListener("click", () => {
      this.downloadImage();
    });

    // Add live preview listeners for all form inputs
    const inputs = this.form.querySelectorAll("input, textarea");
    inputs.forEach((input) => {
      if (input.type === "file") {
        input.addEventListener("change", (e) => {
          this.portraitFile = e.target.files[0];
          this.updatePreview();
        });
      } else {
        input.addEventListener("input", () => {
          this.debouncedUpdatePreview();
        });
      }
    });
  }

  initializePreview() {
    // Draw initial preview with placeholder data
    this.updatePreview();
  }

  debouncedUpdatePreview() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.updatePreview();
    }, 300); // 300ms delay to prevent excessive redraws
  }

  async updatePreview() {
    try {
      const formData = new FormData(this.form);
      const data = Object.fromEntries(formData);

      // Use portrait file if available
      if (this.portraitFile) {
        data.portrait = this.portraitFile;
      }

      await this.drawMemorial(data);
    } catch (error) {
      console.error("Error updating preview:", error);
    }
  }

  async generateMemorial() {
    const formData = new FormData(this.form);
    const data = Object.fromEntries(formData);

    // Show loading state
    const submitBtn = this.form.querySelector(".generate-btn");
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = '<span class="loading"></span> Generating...';
    submitBtn.disabled = true;

    try {
      await this.drawMemorial(data);
      this.downloadBtn.style.display = "block";
    } catch (error) {
      console.error("Error generating memorial:", error);
      alert("Error generating memorial. Please try again.");
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  }

  async drawMemorial(data) {
    const ctx = this.ctx;

    // Clear canvas
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw watermark pattern
    this.drawWatermarkPattern();

    // Draw portrait
    if (data.portrait && data.portrait.size > 0) {
      await this.drawPortrait(data.portrait);
    } else {
      this.drawPortraitPlaceholder();
    }

    // Draw text content
    this.drawTextContent(data);

    // Draw final watermark overlay
    this.drawWatermarkOverlay();
  }

  drawWatermarkPattern() {
    const ctx = this.ctx;
    const patternSize = 200;
    const spacing = 150;

    ctx.save();
    ctx.globalAlpha = 0.1;

    for (let x = 0; x < this.canvas.width + patternSize; x += spacing) {
      for (let y = 0; y < this.canvas.height + patternSize; y += spacing) {
        this.drawWatermarkSymbol(x, y, patternSize);
      }
    }

    ctx.restore();
  }

  drawWatermarkSymbol(x, y, size) {
    const ctx = this.ctx;

    // Draw circular logo
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 4, 0, 2 * Math.PI);
    ctx.strokeStyle = "#666";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw "PRAJAPATI IT CELL" text
    ctx.font = "bold 12px Arial";
    ctx.fillStyle = "#666";
    ctx.textAlign = "center";
    ctx.fillText("PRAJAPATI IT CELL", x + size / 2, y + size / 2 + 5);

    // Draw Gujarati text
    ctx.font = "bold 10px Noto Sans Gujarati";
    ctx.fillText("પ્રજાપતિ અવસાન નોંધ", x + size / 2, y + size / 2 + 20);

    // Draw contact info
    ctx.font = "8px Arial";
    ctx.fillText("99139 92304", x + size / 2, y + size / 2 + 35);
    ctx.fillText("9998674741", x + size / 2, y + size / 2 + 45);
  }

  drawPortraitPlaceholder() {
    const ctx = this.ctx;

    // Portrait dimensions and position
    const portraitWidth = 200;
    const portraitHeight = 250;
    const portraitX = (this.canvas.width - portraitWidth) / 2;
    const portraitY = 100;

    // Draw portrait background circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(
      portraitX + portraitWidth / 2,
      portraitY + portraitHeight / 2,
      portraitWidth / 2 + 10,
      0,
      2 * Math.PI
    );
    ctx.fillStyle = "#f0f0f0";
    ctx.fill();
    ctx.restore();

    // Draw placeholder circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(
      portraitX + portraitWidth / 2,
      portraitY + portraitHeight / 2,
      portraitWidth / 2,
      0,
      2 * Math.PI
    );
    ctx.fillStyle = "#e0e0e0";
    ctx.fill();
    ctx.strokeStyle = "#ccc";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Draw placeholder text
    ctx.save();
    ctx.font = "bold 14px Noto Sans Gujarati";
    ctx.fillStyle = "#999";
    ctx.textAlign = "center";
    ctx.fillText("ફોટો અપલોડ કરો", portraitX + portraitWidth / 2, portraitY + portraitHeight / 2);
    ctx.restore();
  }

  async drawPortrait(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const ctx = this.ctx;

        // Portrait dimensions and position
        const portraitWidth = 200;
        const portraitHeight = 250;
        const portraitX = (this.canvas.width - portraitWidth) / 2;
        const portraitY = 100;

        // Draw portrait background circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(
          portraitX + portraitWidth / 2,
          portraitY + portraitHeight / 2,
          portraitWidth / 2 + 10,
          0,
          2 * Math.PI
        );
        ctx.fillStyle = "#f0f0f0";
        ctx.fill();
        ctx.restore();

        // Draw portrait image
        ctx.save();
        ctx.beginPath();
        ctx.arc(
          portraitX + portraitWidth / 2,
          portraitY + portraitHeight / 2,
          portraitWidth / 2,
          0,
          2 * Math.PI
        );
        ctx.clip();

        // Calculate aspect ratio to fit image properly
        const aspectRatio = img.width / img.height;
        let drawWidth = portraitWidth;
        let drawHeight = portraitHeight;

        if (aspectRatio > portraitWidth / portraitHeight) {
          drawHeight = portraitWidth / aspectRatio;
        } else {
          drawWidth = portraitHeight * aspectRatio;
        }

        const drawX = portraitX + (portraitWidth - drawWidth) / 2;
        const drawY = portraitY + (portraitHeight - drawHeight) / 2;

        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        ctx.restore();

        resolve();
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  drawTextContent(data) {
    const ctx = this.ctx;
    let yPosition = 400;

    // Title
    ctx.font = "bold 36px Noto Sans Gujarati";
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.fillText("દુઃખદ અવસાન", this.canvas.width / 2, yPosition);
    yPosition += 50;

    // Deceased name and age
    ctx.font = "bold 24px Noto Sans Gujarati";
    const deceasedName = data.deceasedName || "નામ દાખલ કરો";
    const age = data.age || "વય";
    const nameText = `સ્વ.${deceasedName} ઉ.વર્ષ ${age}`;
    ctx.fillText(nameText, this.canvas.width / 2, yPosition);
    yPosition += 40;

    // Address
    ctx.font = "bold 18px Noto Sans Gujarati";
    const address = data.address || "સરનામું દાખલ કરો";
    const addressText = `હાલ.${address}`;
    this.drawWrappedText(addressText, this.canvas.width / 2, yPosition, this.canvas.width - 100);
    yPosition += 60;

    // Date of demise
    ctx.font = "bold 18px Noto Sans Gujarati";
    if (data.deathDate) {
      const deathDate = new Date(data.deathDate);
      const formattedDeathDate = deathDate.toLocaleDateString("en-GB");
      const deathText = `તા.${formattedDeathDate} ના રોજ અવસાન થયેલ છે`;
      ctx.fillText(deathText, this.canvas.width / 2, yPosition);
    } else {
      ctx.fillText("તા.____ ના રોજ અવસાન થયેલ છે", this.canvas.width / 2, yPosition);
    }
    yPosition += 40;

    // Funeral details
    ctx.font = "bold 18px Noto Sans Gujarati";
    if (data.funeralDate && data.funeralTime && data.funeralLocation) {
      const funeralDate = new Date(data.funeralDate);
      const formattedFuneralDate = funeralDate.toLocaleDateString("en-GB");
      const funeralTime = data.funeralTime;
      const funeralText = `જેમની સ્મશાનયાત્રા તા. ${formattedFuneralDate} ના રોજ સવારે ${funeralTime} કલાકે ${data.funeralLocation}`;
      this.drawWrappedText(funeralText, this.canvas.width / 2, yPosition, this.canvas.width - 100);
    } else {
      const funeralText = "જેમની સ્મશાનયાત્રા તા.____ ના રોજ સવારે ____ કલાકે સ્થળ દાખલ કરો";
      this.drawWrappedText(funeralText, this.canvas.width / 2, yPosition, this.canvas.width - 100);
    }
    yPosition += 80;

    // Contact information
    ctx.font = "bold 16px Noto Sans Gujarati";
    if (data.contactName1 && data.contactPhone1) {
      const contact1Text = `લી:${data.contactName1} ${data.contactPhone1}`;
      ctx.fillText(contact1Text, this.canvas.width / 2, yPosition);
      yPosition += 30;
    } else if (data.contactName1 || data.contactPhone1) {
      const contact1Text = `લી:${data.contactName1 || "નામ"} ${data.contactPhone1 || "ફોન"}`;
      ctx.fillText(contact1Text, this.canvas.width / 2, yPosition);
      yPosition += 30;
    }

    if (data.contactName2 && data.contactPhone2) {
      const contact2Text = `${data.contactName2} ${data.contactPhone2}`;
      ctx.fillText(contact2Text, this.canvas.width / 2, yPosition);
      yPosition += 50;
    } else if (data.contactName2 || data.contactPhone2) {
      const contact2Text = `${data.contactName2 || "નામ"} ${data.contactPhone2 || "ફોન"}`;
      ctx.fillText(contact2Text, this.canvas.width / 2, yPosition);
      yPosition += 50;
    }

    // Condolence message
    ctx.font = "bold 14px Noto Sans Gujarati";
    const condolenceText =
      "સદૃગત આત્માને પરમકૃપાળુ પરમાત્મા ચિર:શાંન્તિ અર્પે એવી ભાવપુર્વક શ્રધ્ધાજંલી";
    this.drawWrappedText(condolenceText, this.canvas.width / 2, yPosition, this.canvas.width - 100);
  }

  drawWrappedText(text, x, y, maxWidth) {
    const ctx = this.ctx;
    const words = text.split(" ");
    let line = "";
    let lineY = y;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, lineY);
        line = words[n] + " ";
        lineY += 25;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, lineY);
  }

  drawWatermarkOverlay() {
    const ctx = this.ctx;

    // Draw diagonal watermark in bottom right
    ctx.save();
    ctx.translate(this.canvas.width - 200, this.canvas.height - 100);
    ctx.rotate(-Math.PI / 6);
    ctx.globalAlpha = 0.3;

    ctx.font = "bold 12px Arial";
    ctx.fillStyle = "#666";
    ctx.fillText("Prajapati IT cell પ્રજાપતિ અવસાનનોંધ RZ", 0, 0);

    ctx.restore();
  }

  downloadImage() {
    const link = document.createElement("a");
    link.download = `memorial-notice-${Date.now()}.png`;
    link.href = this.canvas.toDataURL();
    link.click();
  }
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new MemorialGenerator();
});
