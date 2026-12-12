![Admisiones hospitalarias: 10.000 pacientes, 2018–2023](assets/portada.svg)

[![Excel](https://img.shields.io/badge/Excel-dashboard-0B6B73?style=flat-square&logo=microsoftexcel&logoColor=white)](planilla/admisiones-hospitalarias.xlsx)
[![Apps Script](https://img.shields.io/badge/Apps_Script-automatización-0B6B73?style=flat-square&logo=googleappsscript&logoColor=white)](scripts/dashboard_interactivo.gs)
[![Estado](https://img.shields.io/badge/estado-terminado-13212B?style=flat-square)](#)
[![Portfolio](https://img.shields.io/badge/ver_en_el_portfolio-DDEFEC?style=flat-square)](https://soto-noelia.github.io/proyecto-excel.html)

**Proyecto que parte de una base cruda de 10.000 admisiones hospitalarias, la depura y responde preguntas de negocio en Excel, y después lleva el dashboard a Google Sheets como tablero interactivo, armado automáticamente con Apps Script.**

**→ [Ver el dashboard interactivo en Google Sheets](https://docs.google.com/spreadsheets/d/1VRlRKgC9GBeyaHyr4C90BpDl1eV5L5ftZMhZuaz-qes/edit?gid=1247135175#gid=1247135175)** · [Descargar la versión Excel (.xlsx)](planilla/admisiones-hospitalarias.xlsx)

---

## `01` Objetivo
Convertir una base que llegó en una sola columna de texto en información útil: quiénes son los pacientes, qué condiciones predominan, cuánto duran las internaciones y cómo se distribuyen los tipos de ingreso.

## `02` Los datos
- **Fuente:** [Healthcare Dataset](https://www.kaggle.com/datasets/prasad22/healthcare-dataset), de Prasad Patil, en Kaggle. Son **datos sintéticos**: no corresponden a pacientes reales.
- **Alcance:** 10.000 pacientes, ingresos entre 2018 y 2023.
- **Variables:** edad, género, grupo sanguíneo, condición médica, fechas de ingreso y alta, médico, hospital, obra social, monto, habitación, tipo de admisión, medicación y resultado de los estudios.
- **Problema inicial:** todos los campos venían juntos en una sola columna de texto.

## `03` Qué hice
La planilla se recorre en orden, hoja por hoja:

| Hoja | Qué contiene |
|---|---|
| `BASE` | La base original, tal como llegó. |
| `BASE DEPURADA` | Los datos separados en columnas, más dos columnas calculadas: año de ingreso (`Year`) y días de internación (`Days_Internación`). |
| `PREGUNTAS Y RESPUESTAS` | Preguntas de negocio resueltas con `CONTARA`, `PROMEDIO`, `CONTAR.SI.CONJUNTO`, `MAX.SI.CONJUNTO` e `INDICE` + `COINCIDIR`. |
| `AUXILIAR` | Tablas de apoyo calculadas con fórmulas (`CONTAR.SI`, `CONTAR.SI.CONJUNTO`, `SUMAPRODUCTO`) que alimentan los gráficos y los indicadores. |
| `DASHBOARD` | Tablero con tres indicadores y siete gráficos de barras y anillos. |

## `04` Del trabajo manual a la automatización
1. **Versión manual en Excel.** Depuré la base, agregué columnas calculadas, respondí las preguntas con fórmulas condicionales y armé tablas dinámicas y gráficos a mano.
2. **Migración a Google Sheets.** Para que el dashboard fuera interactivo y se pudiera compartir con un link, lo pasé a Google Sheets. En la conversión se pierden las tablas dinámicas y los filtros de Excel.
3. **Automatización con Apps Script.** En vez de rearmar todo a mano, escribí un script que genera en segundos 9 tablas dinámicas, los gráficos, los indicadores y 3 filtros conectados entre sí (Período, Género y Patología). Si cambian los datos, se vuelve a ejecutar y el tablero se arma solo.

**Resultado:** un proceso que llevaba horas de trabajo manual pasa a ser repetible y queda documentado en [`scripts/dashboard_interactivo.gs`](scripts/dashboard_interactivo.gs). El paso a paso para hacerlo a mano está en [`docs/dashboard-en-google-sheets.md`](docs/dashboard-en-google-sheets.md).

## `05` Hallazgos

| Pregunta | Resultado |
|---|---|
| Edad promedio de los pacientes | 51 años |
| Condición médica más frecuente | Asma, 1.708 pacientes |
| Año con más ingresos por diabetes | 2021, 346 pacientes |
| Pacientes con sangre Rh negativo | 5.009 |
| Pacientes con artritis mayores de 50 años | 858 |
| Pacientes con obesidad, por género | 838 mujeres · 790 hombres |
| Hombres con hipertensión | 852 |
| Internaciones de emergencia en 2020 | 683 |
| Internación más larga | 30 días, en las seis condiciones |
| Rango de edad con más pacientes | 18 a 40 años, 3.407 pacientes |
| Obra social con más coberturas en 2019 | UnitedHealthcare, 410 |
| Medicamento más suministrado | Penicilina, 2.079 veces |

- Las seis condiciones están muy parejas: entre 1.623 y 1.708 pacientes cada una.
- Los ingresos por diabetes crecen desde 2018, llegan al pico en 2021 y bajan en 2023.
- La medicación más usada cambia según la patología: penicilina en artritis y cáncer, aspirina en asma y diabetes, Lipitor en hipertensión y paracetamol en obesidad.

![Dashboard en Excel](assets/dashboard.png)

## `06` Estructura
```text
admisiones-hospitalarias-excel/
├── planilla/
│   └── admisiones-hospitalarias.xlsx   libro completo: base, depuración, preguntas y dashboard
├── scripts/
│   └── dashboard_interactivo.gs        Apps Script que arma la versión interactiva en Google Sheets
├── docs/
│   └── dashboard-en-google-sheets.md   guía para armarla a mano, paso a paso
├── assets/
│   ├── portada.svg                     portada del README
│   └── dashboard.png                   captura del dashboard
└── README.md
```

## `07` Herramientas
Excel: limpieza de datos, columnas calculadas, funciones condicionales (`CONTAR.SI.CONJUNTO`, `MAX.SI.CONJUNTO`, `INDICE` + `COINCIDIR`) y gráficos.
Google Sheets: tablas dinámicas, controles de filtro e indicadores.
Apps Script (JavaScript) + Google Sheets API: automatización del armado del dashboard.

## `08` Por qué importa
La mayor parte del trabajo con datos pasa antes del gráfico: ordenar, separar y validar. Este proyecto muestra ese recorrido completo, desde una columna de texto ilegible hasta respuestas concretas que cualquiera puede verificar en la planilla, y suma un paso más: automatizar lo que antes se hacía a mano para que el análisis se pueda repetir.

---

<sub>**Noelia Soto** · Analista de Datos · Automatización · QA — [Portfolio](https://soto-noelia.github.io) · [LinkedIn](https://www.linkedin.com/in/noeliasoto/) · [GitHub](https://github.com/soto-noelia)</sub>
