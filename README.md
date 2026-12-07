

```
demo-dostupnist/
├── index.html        — сторінка з власною панеллю доступності
├── widget.html       — сторінка з віджетом Sienna
├── css/
│   ├── style.css     — спільні стилі сторінок
│   └── panel.css     — стилі власної панелі та її режимів
└── js/
    ├── panel.js      — логіка власної панелі
    └── sienna-uk.js  — віджет Sienna (український переклад додано вручну)
```

Щоб перевірити AccessiYes, у `widget.html` замініть рядок
`<script src="js/sienna-uk.js">` на код-вставку з листа CookieYes.
