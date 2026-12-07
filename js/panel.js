(() => {
  'use strict';

  const STORAGE_KEY = 'a11y-settings';
  const FONT_SIZE = { min: 14, max: 32, step: 2 };
  const SPEECH = { lang: 'uk-UA', rate: 0.95 };

  const DEFAULT_SETTINGS = {
    fontSize: 18,
    scheme: '',
    spacing: false,
    dyslexiaFont: false,
    highlightLinks: false,
    hideImages: false,
    readingGuide: false,
    stopMotion: false,
    bigCursor: false,
  };

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  const panel = $('panel');
  const panelToggle = $('panel-toggle');
  const speechStatus = $('speech-status');
  const fontValue = $('font-value');
  const overlay = $('panel-overlay');
  const schemeButtons = panel.querySelectorAll('[data-scheme]');
  const toggleButtons = panel.querySelectorAll('[data-toggle]');

  let settings = loadSettings();
  let guide = null;

  function loadSettings() {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      return;
    }
  }

  function updateSettings(changes) {
    settings = { ...settings, ...changes };
    applySettings();
  }

  function setAttribute(name, value) {
    if (value) {
      root.setAttribute(name, value === true ? '' : value);
    } else {
      root.removeAttribute(name);
    }
  }

  function moveGuide(event) {
    guide.style.top = `${event.clientY - guide.offsetHeight / 2}px`;
  }

  function setReadingGuide(isOn) {
    if (isOn && !guide) {
      guide = document.createElement('div');
      guide.className = 'reading-guide';
      guide.style.top = '40vh';
      document.body.appendChild(guide);
      document.addEventListener('mousemove', moveGuide);
    } else if (!isOn && guide) {
      document.removeEventListener('mousemove', moveGuide);
      guide.remove();
      guide = null;
    }
  }

  function applySettings() {
    root.style.fontSize = `${settings.fontSize}px`;
    fontValue.textContent = `${Math.round((settings.fontSize / DEFAULT_SETTINGS.fontSize) * 100)}%`;

    setAttribute('data-scheme', settings.scheme);
    setAttribute('data-font', settings.dyslexiaFont && 'dyslexia');
    setAttribute('data-spacing', settings.spacing);
    setAttribute('data-links', settings.highlightLinks);
    setAttribute('data-images', settings.hideImages && 'hidden');
    setAttribute('data-motion', settings.stopMotion && 'off');
    setAttribute('data-cursor', settings.bigCursor && 'big');
    setReadingGuide(settings.readingGuide);

    toggleButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(settings[button.dataset.toggle]));
    });

    schemeButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.scheme === settings.scheme));
    });

    saveSettings();
  }

  function setPanelOpen(isOpen) {
    panel.hidden = !isOpen;
    overlay.hidden = !isOpen;
    panelToggle.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) $('panel-close').focus();
  }

  const speechSupported = 'speechSynthesis' in window;

  function speak(text) {
    if (!speechSupported) {
      speechStatus.textContent = 'Ваш браузер не підтримує синтез мовлення.';
      return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH.lang;
    utterance.rate = SPEECH.rate;

    const voice = speechSynthesis
      .getVoices()
      .find((item) => item.lang.toLowerCase().startsWith('uk'));

    if (voice) {
      utterance.voice = voice;
    } else {
      speechStatus.textContent =
        'Український голос не знайдено в системі — буде використано голос за замовчуванням.';
    }

    utterance.onend = () => {
      if (voice) speechStatus.textContent = '';
    };

    speechSynthesis.speak(utterance);
  }

  function stopSpeech() {
    if (speechSupported) speechSynthesis.cancel();
  }

  function readSelection() {
    const text = String(window.getSelection());
    speechStatus.textContent = text ? '' : 'Спочатку виділіть фрагмент тексту на сторінці.';
    if (text) speak(text);
  }

  function changeFontSize(delta) {
    const size = settings.fontSize + delta;
    updateSettings({ fontSize: Math.min(FONT_SIZE.max, Math.max(FONT_SIZE.min, size)) });
  }

  function bindEvents() {
    panelToggle.addEventListener('click', () => setPanelOpen(panel.hidden));

    document.addEventListener('keydown', (event) => {
      if (event.altKey && event.code === 'KeyA') {
        event.preventDefault();
        setPanelOpen(panel.hidden);
      } else if (event.key === 'Escape' && !panel.hidden) {
        setPanelOpen(false);
        panelToggle.focus();
      }
    });

    $('font-increase').addEventListener('click', () => changeFontSize(FONT_SIZE.step));
    $('font-decrease').addEventListener('click', () => changeFontSize(-FONT_SIZE.step));

    schemeButtons.forEach((button) => {
      button.addEventListener('click', () => updateSettings({ scheme: button.dataset.scheme }));
    });

    toggleButtons.forEach((button) => {
      const key = button.dataset.toggle;
      button.addEventListener('click', () => updateSettings({ [key]: !settings[key] }));
    });

    panel.querySelectorAll('[data-action="reset"]').forEach((button) => {
      button.addEventListener('click', () => {
        stopSpeech();
        speechStatus.textContent = '';
        updateSettings(DEFAULT_SETTINGS);
      });
    });

    $('panel-close').addEventListener('click', () => {
      setPanelOpen(false);
      panelToggle.focus();
    });
    overlay.addEventListener('click', () => setPanelOpen(false));

    $('speech-read').addEventListener('click', () => {
      speechStatus.textContent = '';
      speak($('article').innerText);
    });
    $('speech-selection').addEventListener('click', readSelection);
    $('speech-stop').addEventListener('click', stopSpeech);
  }

  applySettings();
  bindEvents();
  if (speechSupported) speechSynthesis.getVoices();
})();
