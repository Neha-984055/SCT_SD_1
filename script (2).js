const tempInput = document.getElementById("tempInput");
  const fromUnitSel = document.getElementById("fromUnit");
  const toUnitSel = document.getElementById("toUnit");
  const convertBtn = document.getElementById("convertBtn");
  const resetBtn = document.getElementById("resetBtn");
  const swapBtn = document.getElementById("swapBtn");
  const copyBtn = document.getElementById("copyBtn");
  const errorMsg = document.getElementById("errorMsg");
  const resultCard = document.getElementById("resultCard");
  const enteredValueEl = document.getElementById("enteredValue");
  const convertedValueEl = document.getElementById("convertedValue");
  const formulaUsedEl = document.getElementById("formulaUsed");
  const needle = document.getElementById("needle");
  const gaugeReading = document.getElementById("gaugeReading");

  const UNIT_SYMBOLS = { celsius: "°C", fahrenheit: "°F", kelvin: "K" };
  const ABSOLUTE_ZERO = { celsius: -273.15, fahrenheit: -459.67, kelvin: 0 };

  function celsiusToFahrenheit(c) { return (c * 9) / 5 + 32; }
  function celsiusToKelvin(c) { return c + 273.15; }
  function fahrenheitToCelsius(f) { return ((f - 32) * 5) / 9; }
  function fahrenheitToKelvin(f) { return ((f - 32) * 5) / 9 + 273.15; }
  function kelvinToCelsius(k) { return k - 273.15; }
  function kelvinToFahrenheit(k) { return ((k - 273.15) * 9) / 5 + 32; }

  function convertTemperature(value, fromUnit, toUnit) {
    if (fromUnit === toUnit) return { result: value, formula: "No conversion needed (same unit)." };
    const map = {
      "celsius-fahrenheit": { fn: celsiusToFahrenheit, formula: "°F = (°C × 9/5) + 32" },
      "celsius-kelvin": { fn: celsiusToKelvin, formula: "K = °C + 273.15" },
      "fahrenheit-celsius": { fn: fahrenheitToCelsius, formula: "°C = (°F − 32) × 5/9" },
      "fahrenheit-kelvin": { fn: fahrenheitToKelvin, formula: "K = (°F − 32) × 5/9 + 273.15" },
      "kelvin-celsius": { fn: kelvinToCelsius, formula: "°C = K − 273.15" },
      "kelvin-fahrenheit": { fn: kelvinToFahrenheit, formula: "°F = (K − 273.15) × 9/5 + 32" },
    };
    const c = map[`${fromUnit}-${toUnit}`];
    return { result: c.fn(value), formula: c.formula };
  }

  function validateInput(rawValue, fromUnit) {
    if (rawValue.trim() === "") return { valid: false, message: "Please enter a temperature value." };
    const num = Number(rawValue);
    if (Number.isNaN(num)) return { valid: false, message: "Please enter a valid number." };
    const min = ABSOLUTE_ZERO[fromUnit];
    if (num < min) return { valid: false, message: `Temperature cannot be below absolute zero (${min}${UNIT_SYMBOLS[fromUnit]}).` };
    return { valid: true, value: num };
  }

  function showError(msg) { errorMsg.textContent = msg; errorMsg.classList.add("visible"); resultCard.classList.remove("visible"); }
  function clearError() { errorMsg.textContent = ""; errorMsg.classList.remove("visible"); }
  function formatNumber(n) { return Math.round(n * 100) / 100; }

  function toCelsiusEquivalent(value, unit) {
    if (unit === "celsius") return value;
    if (unit === "fahrenheit") return fahrenheitToCelsius(value);
    if (unit === "kelvin") return kelvinToCelsius(value);
    return value;
  }

  // Sweep the needle from -30°C (far left, "cold") to 50°C (far right, "hot")
  function updateGauge(celsiusEquivalent) {
    const min = -30, max = 50;
    const clamped = Math.min(Math.max(celsiusEquivalent, min), max);
    const ratio = (clamped - min) / (max - min); // 0 to 1
    const angle = -90 + ratio * 180; // -90deg (left) to +90deg (right)
    needle.style.transform = `rotate(${angle}deg)`;
    gaugeReading.textContent = `${formatNumber(celsiusEquivalent)}°C`;
  }

  function handleConvert() {
    clearError();
    const rawValue = tempInput.value;
    const fromUnit = fromUnitSel.value;
    const toUnit = toUnitSel.value;
    const v = validateInput(rawValue, fromUnit);
    if (!v.valid) { showError(v.message); return; }
    const { result, formula } = convertTemperature(v.value, fromUnit, toUnit);
    enteredValueEl.textContent = `${v.value}${UNIT_SYMBOLS[fromUnit]}`;
    convertedValueEl.textContent = `${formatNumber(result)}${UNIT_SYMBOLS[toUnit]}`;
    formulaUsedEl.textContent = formula;
    resultCard.classList.add("visible");
    updateGauge(toCelsiusEquivalent(v.value, fromUnit));
  }

  function handleReset() {
    tempInput.value = "";
    fromUnitSel.selectedIndex = 0;
    toUnitSel.selectedIndex = 0;
    clearError();
    resultCard.classList.remove("visible");
    updateGauge(20);
    tempInput.focus();
  }

  function handleSwap() {
    const fi = fromUnitSel.selectedIndex, ti = toUnitSel.selectedIndex;
    fromUnitSel.selectedIndex = ti;
    toUnitSel.selectedIndex = fi;
    if (resultCard.classList.contains("visible") && tempInput.value.trim() !== "") handleConvert();
  }

  function handleCopy() {
    const entered = enteredValueEl.textContent, converted = convertedValueEl.textContent;
    if (entered === "—" || converted === "—") return;
    navigator.clipboard.writeText(`${entered} = ${converted}`).then(() => {
      const original = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => { copyBtn.textContent = original; }, 1500);
    });
  }

  convertBtn.addEventListener("click", handleConvert);
  resetBtn.addEventListener("click", handleReset);
  swapBtn.addEventListener("click", handleSwap);
  copyBtn.addEventListener("click", handleCopy);
  tempInput.addEventListener("keydown", (e) => { if (e.key === "Enter") handleConvert(); });
  tempInput.addEventListener("input", clearError);

  updateGauge(20);
