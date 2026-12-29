/*
 * Swipe-app (vind een stek, bewaard, onboarding)
 * Herkomst: Site settings > Footer code
 */
(function () {
  try {
  (function () {
  var SHEET_CSV_URL = window.SM_SHEET_CSV_URL || 'https://docs.google.com/spreadsheets/d/1VbS_PT6yy8WhqZC0PLIZh7SHLMIMAmqfeGNjqiCUC0U/gviz/tq?tqx=out:csv&sheet=Wateren';
  var ONBOARDING_URL = '/onboarding';
  var SWIPE_URL = '/vind-een-stek';
  var SAVED_URL = '/bewaard';
  var FED_CSV_URL = SHEET_CSV_URL.replace(/sheet=[^&]*/, 'sheet=Federaties');
  var ROAD_FACTOR = 1.3;
  var KMH = 88;
  var FED = { '59': 'https://www.peche59.com', '62': 'https://www.peche62.fr', '80': 'https://www.peche80.com', '02': 'https://www.peche02.fr', '08': 'https://www.peche08.fr', '51': 'https://www.peche51.fr', '10': 'https://www.fedepeche10.fr', '52': 'https://www.peche52.fr', '55': 'https://www.peche55.fr', '57': 'https://www.federationpeche57.fr' };
  var root = document.querySelector('[data-sm-app]');
  var MODE = root && root.getAttribute('data-sm-app');
  // Vóórdat latere scripts (departementfilter, media) fetch vervangen: zoeken gebruikt alle wateren.
  var rawFetch = window.fetch.bind(window);
  var MONTHS = ['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
  var TYPE_LABEL = { 'kanaal': 'Kanaal', 'rivier': 'Rivier', 'meer': 'Meer', 'groot-water': 'Groot water', 'kleine-plassen': 'Kleine plas' };
  var PLAS = { 'meer': 1, 'groot-water': 1, 'kleine-plassen': 1 };
  var state = { member: null, prefs: {}, home: null, waters: [], deck: [], idx: 0, saved: [], seen: [], json: {} };
  var SVG = function (vb, body, fill) { return '<svg viewBox="' + vb + '" fill="' + (fill || 'none') + '" aria-hidden="true">' + body + '</svg>'; };
  var O = '#BD3F12';
  var IC = {
  water: SVG('0 0 20 20', '<path d="M4.46 10.42C5.45 10.42 5.64 11.25 7.23 11.25C8.86 11.25 8.98 10.42 10.01 10.42C11 10.42 11.19 11.25 12.78 11.25C14.41 11.25 14.53 10.42 15.56 10.42C16.55 10.42 16.73 11.23 18.32 11.25V9.58C17.33 9.58 17.13 8.75 15.54 8.75C13.92 8.75 13.8 9.58 12.77 9.58C11.78 9.58 11.58 8.75 9.99 8.75C8.37 8.75 8.25 9.58 7.22 9.58C6.23 9.58 6.03 8.75 4.44 8.75C2.82 8.75 2.7 9.58 1.67 9.58V11.25C3.25 11.25 3.48 10.42 4.46 10.42ZM15.56 12.08C13.93 12.08 13.82 12.92 12.78 12.92C11.79 12.92 11.6 12.08 10.01 12.08C8.38 12.08 8.26 12.92 7.23 12.92C6.19 12.92 6.08 12.08 4.45 12.08C2.83 12.08 2.7 12.92 1.67 12.92V14.58C3.29 14.58 3.43 13.75 4.45 13.75C5.48 13.75 5.6 14.58 7.23 14.58C8.85 14.58 8.98 13.75 10.01 13.75C11 13.75 11.19 14.58 12.78 14.58C14.4 14.58 14.53 13.75 15.56 13.75C16.55 13.75 16.74 14.58 18.33 14.58V12.92C17.3 12.92 17.18 12.08 15.56 12.08ZM4.46 7.08C5.45 7.08 5.64 7.92 7.23 7.92C8.86 7.92 8.98 7.08 10.01 7.08C11 7.08 11.19 7.92 12.78 7.92C14.41 7.92 14.53 7.08 15.56 7.08C16.55 7.08 16.73 7.9 18.32 7.92V6.25C17.33 6.25 17.13 5.42 15.54 5.42C13.92 5.42 13.8 6.25 12.77 6.25C11.78 6.25 11.58 5.42 9.99 5.42C8.37 5.42 8.25 6.25 7.22 6.25C6.23 6.25 6.03 5.42 4.44 5.42C2.82 5.42 2.7 6.25 1.67 6.25V7.92C3.25 7.92 3.48 7.08 4.46 7.08Z"/>', '#BD3F12'),
  car: SVG('0 0 20 20', '<path d="M5 15.83V16.67C5 16.9 4.92 17.1 4.76 17.26C4.6 17.42 4.4 17.5 4.17 17.5H3.33C3.1 17.5 2.9 17.42 2.74 17.26C2.58 17.1 2.5 16.9 2.5 16.67V10L4.25 5C4.33 4.75 4.48 4.55 4.7 4.4C4.91 4.24 5.15 4.17 5.42 4.17H14.58C14.85 4.17 15.09 4.24 15.3 4.4C15.52 4.55 15.67 4.75 15.75 5L17.5 10V16.67C17.5 16.9 17.42 17.1 17.26 17.26C17.1 17.42 16.9 17.5 16.67 17.5H15.83C15.6 17.5 15.4 17.42 15.24 17.26C15.08 17.1 15 16.9 15 16.67V15.83H5ZM4.83 8.33H15.17L14.29 5.83H5.71L4.83 8.33ZM6.25 13.33C6.6 13.33 6.89 13.21 7.14 12.97C7.38 12.73 7.5 12.43 7.5 12.08C7.5 11.74 7.38 11.44 7.14 11.2C6.89 10.95 6.6 10.83 6.25 10.83C5.9 10.83 5.61 10.95 5.36 11.2C5.12 11.44 5 11.74 5 12.08C5 12.43 5.12 12.73 5.36 12.97C5.61 13.21 5.9 13.33 6.25 13.33ZM13.75 13.33C14.1 13.33 14.39 13.21 14.64 12.97C14.88 12.73 15 12.43 15 12.08C15 11.74 14.88 11.44 14.64 11.2C14.39 10.95 14.1 10.83 13.75 10.83C13.4 10.83 13.11 10.95 12.86 11.2C12.62 11.44 12.5 11.74 12.5 12.08C12.5 12.43 12.62 12.73 12.86 12.97C13.11 13.21 13.4 13.33 13.75 13.33ZM4.17 14.17H15.83V10H4.17V14.17Z"/>', '#BD3F12'),
  size: SVG('0 0 20 20', '<path d="M15.83 10H14.17V12.5H11.67V14.17H15.83V10ZM5.83 7.5H8.33V5.83H4.17V10H5.83V7.5ZM17.5 2.5H2.5C1.58 2.5 0.83 3.25 0.83 4.17V15.83C0.83 16.75 1.58 17.5 2.5 17.5H17.5C18.42 17.5 19.17 16.75 19.17 15.83V4.17C19.17 3.25 18.42 2.5 17.5 2.5ZM17.5 15.84H2.5V4.16H17.5V15.84Z"/>', '#BD3F12'),
  moon: SVG('0 0 20 20', '<path d="M12.92 18.33C13.79 18.33 14.63 18.2 15.42 17.95C12.03 16.89 9.58 13.73 9.58 10C9.58 6.27 12.03 3.11 15.42 2.05C14.63 1.8 13.79 1.67 12.92 1.67C8.32 1.67 4.58 5.4 4.58 10C4.58 14.6 8.32 18.33 12.92 18.33Z"/>', '#BD3F12'),
  rubber: SVG('-1.27 -5.13 20 20', '<path d="M0.2 7.93C0.22 7.8 0.28 7.69 0.4 7.64L2.02 6.86H2.68L2.83 6.88V2.85L2.61 2.87H2.02C2.02 2.87 0.69 2.23 0.69 2.23C0.36 2.07 0.19 1.72 0.2 1.37C0.22 1.24 0.28 1.13 0.4 1.07L2.14 0.2H12.14C12.66 0.2 13.15 0.34 13.59 0.58L15.76 1.82C16.52 2.25 17.04 2.97 17.18 3.81C17.29 4.53 17.29 5.24 17.17 5.96C17.03 6.77 16.52 7.47 15.79 7.89L13.67 9.1C13.2 9.38 12.68 9.53 12.11 9.53H2.14L0.73 8.83C0.38 8.65 0.18 8.31 0.2 7.93ZM3.9 7.3L3.26 8.12C3.2 8.2 3.06 8.2 2.98 8.17C2.9 8.14 2.83 8.05 2.83 7.95V7.31L2.66 7.33L2.13 7.34L0.7 8.02C0.71 8.19 0.8 8.33 0.96 8.41L1.82 8.84C1.77 8.35 1.67 7.31 2.15 7.45C2.64 7.58 2.36 7.63 2.32 7.79C2.24 8.08 2.27 8.4 2.3 8.7C2.34 9 2.3 8.93 2.15 9.01C2.23 9.04 2.28 9.06 2.38 9.06H12.14C12.61 9.06 13.03 8.92 13.42 8.69L15.54 7.48C16.18 7.12 16.6 6.49 16.7 5.78C16.8 5.07 16.8 4.45 16.66 3.78C16.54 3.14 16.13 2.58 15.54 2.25L13.47 1.06C13.05 0.82 12.62 0.67 12.11 0.67H2.38C2.28 0.67 2.23 0.69 2.15 0.72C2.29 0.8 2.32 0.88 2.31 1.01C2.27 1.32 2.23 1.64 2.32 1.94C2.36 2.1 2.31 2.26 2.13 2.29C1.98 2.32 1.86 2.21 1.83 2.06C1.75 1.67 1.77 1.3 1.82 0.89L0.7 1.45C0.7 1.63 0.81 1.76 0.97 1.84L2.13 2.39H2.63C2.63 2.4 2.83 2.43 2.83 2.43V1.81C2.83 1.69 2.91 1.61 3.02 1.58C3.12 1.56 3.22 1.6 3.29 1.68L3.92 2.36C3.97 2.31 4.04 2.24 4.12 2.24H11.67C12.04 2.24 12.39 2.33 12.7 2.51L14.57 3.59C14.93 3.84 15.11 4.24 15.06 4.67C15.14 5.44 14.72 6.12 14 6.47L12.56 7.18C12.26 7.32 11.96 7.37 11.62 7.37H4.11C4.03 7.37 3.98 7.35 3.9 7.3ZM3.45 7.08V2.57L3.33 2.45V7.23L3.45 7.08ZM5.62 6.7V2.9C5.62 2.84 5.65 2.78 5.68 2.72H4.14C4.08 2.72 4 2.67 3.95 2.65V6.93C4.02 6.91 4.09 6.9 4.16 6.9H5.72C5.67 6.83 5.62 6.78 5.62 6.7ZM7.11 6.9C7.04 6.81 7.02 6.78 7 6.71V2.9C7 2.84 7.04 2.78 7.06 2.72H6.06C6.08 2.78 6.12 2.84 6.12 2.9V6.68C6.12 6.77 6.07 6.83 6.01 6.9H7.11ZM10.08 6.9C10.02 6.8 10.01 6.76 10 6.68V2.87C10 2.83 10.03 2.76 10.05 2.72H7.44C7.47 2.78 7.5 2.84 7.5 2.9V6.68C7.5 6.76 7.46 6.83 7.4 6.9H10.08ZM11.48 6.9C11.42 6.82 11.38 6.76 11.38 6.7V2.88C11.38 2.84 11.41 2.78 11.44 2.72H10.43C10.46 2.78 10.49 2.84 10.49 2.9V6.66C10.49 6.75 10.46 6.81 10.4 6.9H11.48V6.9ZM13.89 5.98C14.41 5.72 14.6 5.2 14.58 4.67C14.57 4.42 14.56 4.15 14.31 4L12.54 2.96C12.31 2.83 12.08 2.75 11.81 2.72C11.84 2.77 11.87 2.83 11.87 2.88V6.7C11.87 6.77 11.83 6.83 11.78 6.89C12.01 6.87 12.22 6.81 12.43 6.71L13.89 5.98ZM9.7 1.43C9.71 1.76 9.45 2.02 9.12 2.02H7.85C7.51 2.02 7.25 1.75 7.26 1.42C7.28 1.15 7.49 0.88 7.8 0.88H9.14C9.46 0.88 9.69 1.13 9.7 1.43ZM9.17 1.54C9.23 1.49 9.21 1.35 9.15 1.35H7.81C7.75 1.35 7.75 1.53 7.81 1.54H9.17V1.54ZM9.13 8.79L7.88 8.79C7.53 8.79 7.26 8.55 7.27 8.21C7.27 7.92 7.5 7.65 7.83 7.65H9.12C9.45 7.65 9.7 7.9 9.7 8.22C9.7 8.51 9.48 8.78 9.13 8.79ZM9.17 8.31C9.23 8.26 9.21 8.12 9.14 8.12H7.81C7.75 8.13 7.75 8.3 7.81 8.31H9.17Z"/>', '#BD3F12'),
  voer: SVG('0 0 20.4 20', '<path d="M20.2 10.52C20.18 10.23 19.92 10.08 19.61 10.12C19.58 9.81 19.36 9.57 19.08 9.5L19.54 8.5C19.65 8.45 19.79 8.38 19.77 8.23C19.75 8.09 19.67 8 19.52 8H14.43C14.27 8 14.2 8.17 14.21 8.3C14.06 8.1 13.87 7.97 13.63 7.97H12.25V7.54C12.25 7.07 11.91 6.66 11.46 6.67H8.74C8.32 6.67 7.99 7.05 7.97 7.49L7.96 7.97L6.9 7.97C6.61 7.97 6.33 8.11 6.09 8.29L5.57 8.66L5.03 9.05C4.81 9.22 4.54 9.24 4.27 9.27L2.03 9.56C1.94 9.57 1.89 9.62 1.89 9.72V10.12H0.69C0.45 10.12 0.24 10.23 0.2 10.5C0.17 10.75 0.35 10.99 0.6 10.99H0.83L1.76 12.92C1.98 13.39 2.47 13.67 2.97 13.67H18.76C18.92 13.67 19.03 13.6 19.11 13.46L19.53 13.46C19.57 13.46 19.64 13.39 19.65 13.34L19.84 12.29C19.86 12.16 19.77 12.04 19.65 12.04L19.41 12.03L19.61 10.99C19.72 10.99 19.84 11 19.94 10.96C20.11 10.89 20.21 10.71 20.2 10.52ZM19.39 8.25L18.86 9.41H15.05L14.59 8.25H19.39ZM14.44 8.51L14.67 9.13L14.29 8.44L14.44 8.51ZM8.22 7.47C8.22 7.16 8.47 6.91 8.76 6.91H11.46C11.8 6.91 12.03 7.22 12.02 7.57L12.02 7.97H11.76C11.76 7.97 11.76 7.51 11.76 7.51C11.76 7.35 11.62 7.19 11.44 7.19H8.79C8.59 7.19 8.46 7.37 8.46 7.57L8.47 7.97H8.21L8.22 7.47ZM11.53 7.97H8.7V7.44H11.53V7.97ZM4.51 9.49C4.76 9.46 5 9.37 5.21 9.22L6.28 8.45C6.53 8.27 6.79 8.22 7.09 8.22H13.55C13.72 8.22 13.91 8.25 14 8.41L14.48 9.29C14.62 9.55 14.84 9.73 15.14 9.73H18.96C19.18 9.73 19.34 9.93 19.37 10.12H2.14V9.8L4.51 9.49ZM18.93 13.26C18.92 13.34 18.89 13.38 18.8 13.42H2.96C2.53 13.4 2.17 13.18 1.95 12.8L1.09 10.99H19.37L18.93 13.26ZM19.6 12.28L19.44 13.21H19.18C19.18 13.21 19.36 12.28 19.36 12.28L19.6 12.28ZM19.96 10.75H0.43V10.37H19.96L19.96 10.75Z"/>', '#BD3F12'),
  ext: SVG('0 0 11 11', '<path d="M10 4.74C10 5.02 10.23 5.24 10.5 5.24C10.78 5.24 11 5.02 11 4.74L11 0.5C11 0.22 10.78 0 10.5 0H6.26C5.98 0 5.76 0.22 5.76 0.5C5.76 0.78 5.98 1 6.26 1L9.3 1L4.76 5.54C4.56 5.73 4.56 6.05 4.76 6.25C4.95 6.44 5.27 6.44 5.47 6.25L10 1.71L10 4.74ZM0.5 1.5C0.22 1.5 0 1.72 0 2V10.5C0 10.77 0.22 11 0.5 11H9C9.28 11 9.5 10.77 9.5 10.5V8C9.5 7.72 9.28 7.5 9 7.5C8.72 7.5 8.5 7.72 8.5 8V10H1V2.5H3.14C3.41 2.5 3.64 2.27 3.64 2C3.64 1.72 3.41 1.5 3.14 1.5H0.5Z"/>', '#F5F3EF'),
  chevL: SVG('0 0 18 18', '<path d="M11.25 3.75 6 9l5.25 5.25" stroke="#FAF6F1" stroke-width="1.8" stroke-linecap="round"/>'),
  chevR: SVG('0 0 18 18', '<path d="M6.75 3.75 12 9l-5.25 5.25" stroke="#FAF6F1" stroke-width="1.8" stroke-linecap="round"/>'),
  close: SVG('0 0 56 56', '<path d="m14 14 28 28m0-28L14 42" stroke="#FAF6F1" stroke-width="2.2" stroke-linecap="round"/>'),
  heart: SVG('0 0 56 56', '<path d="M28 49S10.5 38.27 5.6 27.53C2.1 19.6 7 10.5 15.63 10.5c4.9 0 8.4 2.8 10.04 5.6h4.66c1.64-2.8 5.14-5.6 10.04-5.6C49 10.5 53.9 19.6 50.4 27.53 45.5 38.27 28 49 28 49z"/>', '#fff'),
  mk: SVG('0 0 10 10', '<circle cx="5" cy="5" r="2" fill="#FAF6F1"/><circle cx="5" cy="5" r="4.5" stroke="#F5F3EF"/>')
  };
  var FR = '<svg viewBox="0 0 104.1 100.1" preserveAspectRatio="none" aria-hidden="true"><path d="M73 14 73 16.5 71.5 18 71.5 21 70.5 21 68.5 22 69.5 23.5 68.5 23.5 68 25 68.5 25 67 27 64 24 61.5 24.5 56.5 23 53.5 23 54 19.5 53 17 54 16 51 12.5 52 11 53 11 52 10 52.5 9 52.5 3 55 1 60 0 60.5 3 62 4.5 62.5 5 64.5 4 65.5 7 68 7.5 69 10 69.5 9 71.5 9 73 10.5 72.5 12 73 12.5 72.5 13.5 73 14z"/><path d="M96 43 95 42 95 40.5 92 38 91 38.5 89 38 88 37 86.5 38 86.5 37.5 84.5 39.5 84.5 41 82.5 41 81.5 42 80.5 41 79 41 79 39.5 77.5 37 70.5 38 69 35.5 68 35 68 34 66.5 32.5 67.5 30 66.5 27.5 68.5 25 68 25 68.5 23.5 69.5 23.5 68.5 22 70.5 21 71.5 21 71.5 18 73 16.5 73 14 74.5 14 76.5 13.5 77.5 11.5 78 16 81 17 82.5 19.5 85 19 86.5 20 88.5 19.5 90 20 92.5 23.5 94 23 95 24 97 24 98 23.5 99.5 25 102 25 104 26 101 30 100.5 33 99.5 35.5 99.5 37.5 98.5 40.5 99.5 42 97.5 44 96.5 44 96 43z"/><path d="M73 88 75 86.5 75 85.5 76 85.5 76.5 83.5 78 82 77 81 76.5 78.5 78 79.5 80.5 79 80.5 79.5 83 81 84.5 80.5 84 78.5 82.5 77.5 83 77.5 83 77 84 76.5 84 75 85.5 75 87 73 89.5 73 89.5 71 88.5 71 89 70 90.5 70.5 92 70 92.5 72 94.5 73 95 74.5 94.5 74.5 93.5 76.5 94.5 79.5 97.5 81 100 80 100 81 98.5 83.5 98.5 84.5 96 86 96 87 94.5 87 94 88.5 92.5 88.5 91.5 90 92.5 90 92 90.5 90 92 88.5 91.5 88.5 92.5 86.5 91.5 86.5 92 86 92.5 84.5 91 82 90.5 81.5 89 79.5 89.5 79.5 88.5 81 87.5 79.5 87 79.5 88.5 78 88.5 78 89 76.5 86.5 77.5 89 76 89 75.5 88 73 88zM78 78.5 79 77.5 79 78.5 78 78.5z"/><path d="M92 70 90.5 70.5 89 70 88.5 71 89.5 71 89.5 73 87 73 85.5 75 84 75 84 76.5 82.5 77 82.5 78 84.5 79.5 84.5 80.5 83 81 80.5 79.5 80.5 79 78 79.5 77 78.5 76.5 79 75 78.5 73 79 71.5 78.5 70.5 74 68.5 72.5 67 73 66.5 71.5 64.5 72.5 63.5 75 61.5 72 59.5 75 57 75.5 56 71.5 58.5 66.5 59.5 66.5 60 63.5 59 62 60.5 60 59.5 57.5 57.5 55.5 58.5 54.5 60.5 54 60.5 52.5 63.5 51 65 52.5 67 52 67 52.5 68.5 51.5 69.5 54 71 55 71.5 56.5 70.5 57 71 58 73.5 58 74.5 57 76.5 56.5 77.5 58 79 54.5 81.5 55 83 57 84 56 84.5 57 86 57 87.5 55.5 88 56 86.5 58.5 89 57.5 88.5 56.5 89 55.5 91 55 93 55 93.5 57 93 58.5 95 61 93 62 93 63 94.5 64 94.5 65.5 96 66.5 95 69 92 70zM78 78.5 79 78.5 79 77.5 78 78.5z"/><path d="M96 43 94.5 43 93.5 44.5 95 45 92 48.5 90.5 49.5 90 51.5 88 53.5 87.5 55.5 86 57 84.5 57 84 56 83 57 81.5 55 79 54.5 77.5 58 76.5 56.5 74.5 57 73.5 58 71 58 70.5 57 71.5 56.5 71 55 69.5 54 68.5 51.5 67 52.5 67 52 65 52.5 63.5 51.5 64 48 62.5 45 63 43.5 62.5 42.5 63.5 42 62 40.5 63.5 39.5 63.5 38.5 64.5 37 63 35 64 33 66.5 32.5 70.5 38 73 37.5 73.5 38 76.5 37 79 39 79 41 80.5 41 81.5 42 82.5 41 84.5 41 84.5 39.5 86.5 37.5 86.5 38 88 37 89 38 91 38.5 92 38 95 40.5 95 42 96 43z"/><path d="M37.5 94.5 38 93 40.5 89.5 39.5 87 38 86 38.5 83 40 82.5 40.5 83 41.5 82 45.5 81.5 47 80.5 47 78 48.5 78 48 76.5 50 74 52 70.5 54 72 56 71.5 57.5 75.5 59.5 75 61.5 72 63.5 75 64.5 72.5 66.5 71.5 67 73 68.5 72.5 70.5 74 71.5 78.5 73.5 79 75.5 78.5 78 82 76.5 83.5 76 85.5 75 85.5 75 86.5 73 88 72 87 71 87 64.5 92 64 97.5 65 99 63 98.5 59.5 100 58 99 56 100 53.5 98.5 53.5 97 52 96.5 51 97 50.5 96 49 96 46.5 94.5 45 94.5 45 96 43 96 42 96.5 41.5 96 40 96 37.5 94.5z"/><path d="M31.5 31.5 33.5 31.5 34 32 37.5 31.5 38.5 30.5 39.5 32.5 42.5 31.5 43 33.5 47 35.5 46.5 36.5 46.5 37.5 45 41 43 42 42 42 40.5 47 39 48 38 47.5 36 48 35 49 32.5 48.5 34.5 51 35.5 56 34 56.5 32.5 56 30.5 57 26 54.5 25 52.5 23.5 51 24.5 48.5 22.5 47 23.5 45.5 25 45.5 26.5 46.5 24.5 45 22.5 46 21 45.5 20 44.5 21.5 44 21 43.5 23 43 24 41 27 40.5 28.5 39 30.5 40 31 37.5 32 37 31.5 31.5zM23.5 49 23 49.5 22 48.5 23.5 49z"/><path d="M31.5 31.5 32 37 31 37.5 30.5 40 28.5 39 27 40.5 24 41 23 43 22 43.5 20.5 43.5 21.5 43 19.5 43 20 42.5 18 43 17.5 42.5 18.5 42.5 19 41.5 17.5 42 17 41 17 42 15.5 42 15.5 43 15 41.5 15.5 40 15 41 14 40.5 14.5 41 14 40.5 14.5 39.5 13 40.5 12.5 40 10 39.5 9 38.5 8.5 39 8 38 7.5 39.5 6 39.5 5.5 37.5 3 36.5 6.5 36 6 34.5 5 34.5 4.5 35 4 34 4.5 33 5 33.5 7.5 33.5 6.5 33.5 7 33 5.5 33.5 6.5 32 3 33 3.5 30.5 9 28.5 10 30 10.5 28.5 12 29 12.5 27.5 13.5 27.5 15 27 15 28 16 27 15.5 28.5 16.5 27.5 19 31 22 29 22 30 22.5 29.5 23 30.5 24 29.5 24.5 31 24.5 29.5 25.5 29 25.5 30 27.5 29.5 29 31.5 30 31 31.5 31.5zM16 45 15 45 14.5 44.5 16 45z"/><path d="M51 12.5 53.5 16 53 17.5 54 22.5 53.5 22.5 52.5 24.5 51.5 25 51.5 26 50.5 28 48.5 28 46.5 29.5 47.5 32 46 33.5 46.5 35 43 33.5 42.5 31.5 39.5 32.5 38.5 30.5 37.5 31.5 34 32 30.5 31 29 32 28.5 31.5 27.5 29.5 29.5 29.5 28.5 29 27.5 27.5 28.5 25 28 25.5 27.5 24.5 28 22.5 27.5 23 27 21 26 21 25 16.5 27.5 17.5 30 17 30 18.5 31 21 33 20.5 38.5 22 44 19.5 42.5 20 40.5 19.5 42 16.5 49 14 51 12.5z"/><path d="M31.5 56.5 32.5 56 34 56.5 36 56 35 55.5 34.5 51 32.5 48.5 35 49 36 48 38 47.5 39 48 40 47 42.5 48 42.5 49.5 44.5 49.5 44.5 48.5 45.5 49 47 52 47 53 49 54 49.5 56 51 56 52 55.5 53.5 55.5 54 55 57.5 55.5 59.5 57.5 60.5 60 59 62 60 63.5 59.5 66.5 58.5 66.5 56.5 71.5 54 72 51.5 71 50 74 48 76.5 48.5 78 47 78 47 80.5 45.5 81.5 41.5 82 40.5 83 40 82.5 38.5 83 38 86 39.5 87 40.5 89.5 38 93 37.5 94.5 35.5 95.5 34 93.5 31 93 30 91.5 28.5 92.5 29 90.5 27.5 90.5 26 89 28.5 86.5 30.5 76 31 75 32 75 31 73.5 30.5 75.5 31.5 65 34 67.5 36 72.5 35.5 71 36 71 35 70 34 66 30.5 63.5 31 62 32.5 63 31 61.5 32 59.5 30.5 58 31.5 56.5zM31 61.5 30.5 62 29 59.5 30.5 60 31 61.5zM28.5 57.5 28 57 28.5 57 30.5 58 28.5 57.5z"/><path d="M63.5 51 61.5 52 60 52.5 60.5 54 58.5 54.5 57.5 55.5 54 55 53.5 55.5 49.5 56 49 54 47.5 53 47 52 45.5 49 44.5 48.5 44.5 49.5 42.5 49.5 42.5 48 41 47.5 42 42 43 42 45 41 46.5 37.5 46.5 36.5 47 35.5 46.5 35 46 33.5 47.5 32 46.5 30 47 29 49 28 50.5 28 51.5 26 52.5 29 54 31.5 55 32 55.5 34 58 33.5 59.5 35 59.5 35.5 63.5 35.5 64.5 37 63.5 38.5 63.5 39.5 62 40.5 63.5 42 62.5 42.5 63 43.5 62.5 45 64 48 63.5 51z"/><path d="M53.5 22.5 55 23.5 56 23 58 23.5 61.5 24.5 64.5 24.5 65 25.5 67 27 66.5 28.5 67.5 30 66.5 33 64 33 63.5 34.5 62 35.5 59.5 35.5 59.5 35 59 33.5 55.5 34 55 32 54 31.5 52.5 29 51.5 25.5 51.5 25 52.5 24.5 53.5 22.5z"/></svg>';
  function frPos(lat, lng) {
  var m = function (a) { return Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360)); };
  var x = (lng + 4.795) / 13.0256, y = (m(51.0889) - m(lat)) / (m(51.0889) - m(42.3328));
  return { x: Math.max(0, Math.min(1, x)) * 100, y: Math.max(0, Math.min(1, y)) * 100 };
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function fmt(n) { return Number(n).toLocaleString('nl-NL'); }
  function toast(msg) { var t = el('div', 'sm-toast', esc(msg)); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1600); }
  function hav(a, b) {
  var R = 6371, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(x));
  }
  function driveText(km) { if (km == null) return 'onbekend'; var h = km / KMH, m = Math.round((h % 1) * 60); return Math.floor(h) + 'u' + (m < 10 ? '0' : '') + m; }
  function monthsText(list) {
  if (!list.length) return 'onbekend';
  if (list.length === 12) return 'hele jaar';
  var idx = list.map(function (m) { return MONTHS.indexOf(m); }).filter(function (i) { return i > -1; }).sort(function (a, b) { return a - b; });
  var contiguous = idx.every(function (v, i) { return i === 0 || v === idx[i - 1] + 1; });
  return contiguous ? MONTHS[idx[0]] + '–' + MONTHS[idx[idx.length - 1]] : idx.map(function (i) { return MONTHS[i]; }).join(', ');
  }
  function topo(id) {
  var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  var x = 20 + (h % 60), y = 15 + ((h >> 8) % 50);
  return 'repeating-radial-gradient(circle at ' + x + '% ' + y + '%, #64594B 0 2px, #41392F 2px 24px, #4E4A43 24px 26px, #302D28 26px 48px)';
  }
  function parseCSV(text) {
  var rows = [], row = [], f = '', q = false;
  for (var i = 0; i < text.length; i++) {
  var c = text[i];
  if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
  else if (c === '"') q = true;
  else if (c === ',') { row.push(f); f = ''; }
  else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
  else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  var head = rows.shift().map(function (h) { return h.trim(); });
  return rows.filter(function (r) { return r.some(function (v) { return v.trim() !== ''; }); }).map(function (r) {
  var o = {}; head.forEach(function (h, i) { o[h] = (r[i] || '').trim(); }); return o;
  });
  }
  function normalize(o) {
  var ha = parseFloat(String(o.ha || '').replace(',', '.'));
  var lat = parseFloat(String(o.lat || '').replace(',', '.')), lng = parseFloat(String(o.lng || '').replace(',', '.'));
  var lig = /^\s*(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(o.ligging || '');
  if (lig) { lat = parseFloat(lig[1]); lng = parseFloat(lig[2]); }
  var nr = String(o.nr || (o.id || '').slice(0, 2)); if (nr.length < 2) nr = '0' + nr;
  return {
  id: o.id, naam: o.naam, dep: o.departement, nr: nr, plaats: o.plaats, type: (o.type || '').toLowerCase(),
  ha: isNaN(ha) ? null : ha, lat: lat, lng: lng,
  maanden: (o.maanden || '').toLowerCase().split(/[,; ]+/).filter(Boolean),
  nacht: (o.nachtvissen || 'ja').toLowerCase() !== 'nee', seizoen: (o.seizoen || '').toLowerCase().split(/[,; ]+/).filter(function (m) { return MONTHS.indexOf(m) > -1; }),
  rubberboot: (o.rubberboot || 'onbekend').toLowerCase(), voerboot: (o.voerboot || 'onbekend').toLowerCase(),
  elektromotor: (o.elektromotor || 'onbekend').toLowerCase(), verbrandingsmotor: (o.verbrandingsmotor || 'onbekend').toLowerCase(),
  beschrijving: o.beschrijving, regels: o.regels, status: o.status, bron: o.bron, exact: !!lig, approx: !!lig && (o.benadering || '').toLowerCase() === 'ja', fotos: (o.fotos || '').split(/[\s,]+/).filter(function (u) { return /^https?:\/\//.test(u); }), actief: (o.actief || 'ja').toLowerCase() !== 'nee',
  federatie: /^https?:\/\//.test(o.federatie || '') ? o.federatie : (FED[nr] || '')
  };
  }
  function ms() { return window.$memberstackDom; }
  function waitMs() {
  return new Promise(function (res) {
  if (ms()) return res();
  var t = setInterval(function () { if (ms()) { clearInterval(t); res(); } }, 100);
  document.addEventListener('memberstack.ready', function () { clearInterval(t); res(); });
  });
  }
  var basis = '{}'; // kennis zoals die het laatst op de server stond
  function loadJSON() {
  return ms().getMemberJSON().then(function (r) {
  state.json = (r && r.data) || {};
  var s = state.json.stekmatch || {};
  state.saved = s.saved || []; state.seen = s.seen || [];
  basis = JSON.stringify(state.json.kennis || {});
  }).catch(function () { state.json = {}; state.jsonFout = true; });
  }
  // Alleen wat op dit apparaat veranderde gaat over de verse serverversie heen,
  // zodat een oud tabblad een ingetrokken toestemming niet terugzet.
  function voegSamen(oud, lokaal, server) {
  var uit = Object.assign({}, server);
  Object.keys(Object.assign({}, oud, lokaal)).forEach(function (k) {
  if (JSON.stringify(oud[k]) === JSON.stringify(lokaal[k])) return;
  if (k === 'geweest' || k === 'tips') uit[k] = voegSamen(oud[k] || {}, lokaal[k] || {}, server[k] || {});
  else if (lokaal[k] === undefined) delete uit[k];
  else uit[k] = lokaal[k];
  });
  return uit;
  }
  var saveTimer, wachtrij = Promise.resolve();
  function schrijf() {
  return ms().getMemberJSON().then(function (r) {
  var vers = (r && r.data) || {};
  var lokaal = JSON.parse(JSON.stringify(state.json.kennis || {}));
  var samen = voegSamen(JSON.parse(basis), lokaal, vers.kennis || {});
  var json = Object.assign({}, vers, { stekmatch: Object.assign({}, vers.stekmatch, { saved: state.saved, seen: state.seen }) });
  if (Object.keys(samen).length) json.kennis = samen;
  return ms().updateMemberJSON({ json: json }).then(function () {
  // Wat tijdens het opslaan nog veranderde blijft staan.
  var nu = voegSamen(lokaal, state.json.kennis || {}, samen);
  state.json = Object.assign({}, json, { kennis: nu });
  basis = JSON.stringify(samen);
  });
  });
  }
  function saveJSON(direct) {
  clearTimeout(saveTimer);
  if (state.jsonFout) { toast('Je gegevens zijn niet geladen. Vernieuw de pagina.'); return Promise.reject(new Error('niet geladen')); }
  return new Promise(function (res, rej) {
  saveTimer = setTimeout(function () {
  wachtrij = wachtrij.then(schrijf).then(res, function (e) { toast('Opslaan lukte niet'); rej(e); });
  }, direct ? 0 : 400);
  });
  }
  function geocode(place) {
  if (!place) return Promise.resolve(null);
  var key = 'sm-geo2:' + place.toLowerCase();
  try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c) return Promise.resolve(c); } catch (e) {}
  function save(p) { try { localStorage.setItem(key, JSON.stringify(p)); } catch (e) {} return p; }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  return getJSON('https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?rows=1&fl=weergavenaam,centroide_ll&fq=type:woonplaats&q=' + encodeURIComponent(place))
  .then(function (j) {
  var d = j.response && j.response.docs && j.response.docs[0];
  var m = d && /POINT\(([-\d.]+) ([-\d.]+)\)/.exec(d.centroide_ll);
  if (!m) throw new Error('geen');
  return save({ lat: +m[2], lng: +m[1], name: d.weergavenaam });
  })
  .catch(function () {
  return getJSON('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=nl,be,de,lu,fr&q=' + encodeURIComponent(place))
  .then(function (j) { if (!j[0]) throw new Error('geen'); return save({ lat: +j[0].lat, lng: +j[0].lon, name: j[0].display_name }); });
  })
  .catch(function () {
  return getJSON('https://photon.komoot.io/api/?limit=1&osm_tag=place&lat=52.1&lon=5.3&q=' + encodeURIComponent(place))
  .then(function (j) { var f = j.features && j.features[0]; if (!f) throw new Error('geen'); return save({ lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], name: f.properties.name }); });
  })
  .catch(function () { return null; });
  }
  var photoCache = {};
  var WATER_RX = /(\blacs?\b|[ée]tang|canal|\brivi[eè]re\b|plan d.eau|ballasti[eè]re|gravi[eè]re|moselle|meuse|sambre|escaut|de[uû]le|scarpe|\bsomme\b|\boise\b|\bmarne\b|\baisne\b|\blys\b|[ée]cluse|halage|\bberges?\b|\blake\b|\briver\b|\bpond\b|\bcarpe?s?\b|p[êe]che)/i;
  function stripTags(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').trim(); }
  function commons(params) {
  var u = 'https://commons.wikimedia.org/w/api.php?origin=*&format=json&action=query&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=900&' + params;
  return fetch(u).then(function (r) { return r.json(); }).then(function (j) {
  var pages = j.query && j.query.pages ? Object.keys(j.query.pages).map(function (k) { return j.query.pages[k]; }) : [];
  pages.sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
  return pages.map(function (pg) {
  var ii = pg.imageinfo && pg.imageinfo[0]; if (!ii || !/jpeg|webp/.test(ii.mime || '')) return null;
  if (!WATER_RX.test(pg.title.replace(/\([^)]*\)/g, ''))) return null;
  if (/\b(map|carte|logo|blason|panneau|sch[ée]ma|kaart|osm|[ée]glise|mairie|church|gare|rue|cimeti[eè]re|nuclear|nucl[ée]aire|centrale|monument|plaque|tombe)\b/i.test(pg.title)) return null;
  var md = ii.extmetadata || {};
  return { src: ii.thumburl || ii.url, link: ii.descriptionshorturl || ii.descriptionurl, author: stripTags((md.Artist || {}).value).slice(0, 60), license: (md.LicenseShortName || {}).value || '' };
  }).filter(Boolean);
  }).catch(function () { return []; });
  }
  function photoQuery(w) {
  return w.naam.replace(/\s+[–-]\s+/g, ' ').replace(/\b(canalis[ée]e?|sup[ée]rieure?|f[ée]d[ée]ral|communal|staart)\b/gi, '').replace(/[()&]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function aerial(w) {
  var R = 6378137, x = w.lng * Math.PI / 180 * R, y = Math.log(Math.tan(Math.PI / 4 + w.lat * Math.PI / 360)) * R;
  var half = (PLAS[w.type] && w.ha != null) ? Math.max(350, Math.min(5000, Math.sqrt(w.ha * 10000) * 1.1)) : (PLAS[w.type] ? 450 : 500);
  var bbox = [x - half * 1.4, y - half, x + half * 1.4, y + half].map(function (v) { return v.toFixed(1); }).join(',');
  return { src: 'https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:3857&BBOX=' + bbox + '&WIDTH=980&HEIGHT=700&FORMAT=image/jpeg',
  link: 'https://www.geoportail.gouv.fr/carte?c=' + w.lng + ',' + w.lat + '&z=16&l0=ORTHOIMAGERY.ORTHOPHOTOS::GEOPORTAIL:OGC:WMTS(1)&permalink=yes', author: '', license: '', aerial: true };
  }
  function inFrance(w) { return w.lat > 41 && w.lat < 51.2 && w.lng > -5.5 && w.lng < 9.7; }
  // Geen foto: de dobberanimatie van het laadscherm, met uitleg eronder. Lottie laadt pas als dit nodig is.
  var DOBBER = 'https://cdn.prod.website-files.com/6b09e3cd931cd9d69e9a900d/6b0c89e3c1bc69a14b96416e_stekmatch-dobber-loader.json';
  var LOTTIE = 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie_light.min.js';
  var lottieReady, dobberData;
  function loadLottie() {
    if (window.lottie) return Promise.resolve(window.lottie);
    return lottieReady || (lottieReady = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = LOTTIE;
      sc.onload = function () { res(window.lottie); }; sc.onerror = function () { lottieReady = null; sc.remove(); rej(); };
      document.head.appendChild(sc);
    }));
  }
  function noPhoto() {
    if (!document.getElementById('sm-nofoto-css')) {
      var st = document.createElement('style'); st.id = 'sm-nofoto-css';
      st.textContent = '.sm-nofoto{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px;background:#2B2520;container-type:size}' +
        '.sm-nofoto-anim{width:min(70cqw,75cqh);aspect-ratio:700/520;flex:none}' +
        '.sm-nofoto p{margin:0;max-width:24ch;text-align:center;font-size:clamp(12px,3.6cqw,18px);font-weight:700;line-height:1.35;color:#F2ECE3}';
      document.head.appendChild(st);
    }
    var box = document.createElement('div'); box.className = 'sm-nofoto';
    box.innerHTML = '<div class="sm-nofoto-anim" aria-hidden="true"></div><p>Er kwamen geen foto\u2019s naar boven</p>';
    var data = dobberData || (dobberData = fetch(DOBBER).then(function (r) { if (!r.ok) throw r.status; return r.json(); }));
    Promise.all([loadLottie(), data]).then(function (r) {
      var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, loops = 0;
      var an = r[0].loadAnimation({ container: box.firstChild, renderer: 'svg', loop: !still, autoplay: !still, animationData: JSON.parse(JSON.stringify(r[1])), rendererSettings: { viewBoxSize: '0 0 700 520' } });
      if (still) an.goToAndStop(0, true);
      // Na twee rondes (ruim 4 s) stil: bewegend beeld zonder pauzeknop blijft zo onder de 5 s (WCAG 2.2.2).
      an.addEventListener('loopComplete', function () { if (++loops >= 2) an.goToAndStop(0, true); });
    }).catch(function () { dobberData = null; });
    return box;
  }
  function getPhotos(w) {
  if (photoCache[w.id]) return photoCache[w.id];
  var own = w.fotos.map(function (u) { return { src: u, link: u, author: '', license: '' }; });
  photoCache[w.id] = (own.length ? Promise.resolve(own) : Promise.all([
  commons('generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=' + encodeURIComponent(photoQuery(w))),
  commons('generator=geosearch&ggsnamespace=6&ggslimit=40&ggsradius=3000&ggscoord=' + w.lat + '|' + w.lng)
  ]).then(function (r) { return r[0].concat(r[1]); })).then(function (list) {
  if (w.exact && inFrance(w)) { if (own.length) list = list.concat([aerial(w)]); else list = [aerial(w)].concat(list); }
  var seen = {}; list = list.filter(function (x) { if (seen[x.src]) return false; seen[x.src] = 1; return true; }).slice(0, 6);
  if (!list.length) list = [{ src: '', link: '', author: '', license: '', sfeer: true }];
  return list;
  });
  return photoCache[w.id];
  }
  function matches(w, p) {
  if (!w.actief) return false;
  var types = (p.watertypes || '').split(',').filter(Boolean);
  if (types.length && types.indexOf(w.type) < 0) return false;
  if (state.home && p['geen-max-km'] !== 'ja' && w.km != null) {
  var max = parseFloat(p['max-km']); if (!isNaN(max) && w.km > max) return false;
  }
  if (PLAS[w.type] && w.ha != null) {
  var mn = parseFloat(p['min-ha']); if (!isNaN(mn) && w.ha < mn) return false;
  if (p['max-ha'] && p['max-ha'] !== 'geen') { var mx = parseFloat(p['max-ha']); if (!isNaN(mx) && w.ha > mx) return false; }
  }
  var want = (p.maanden || '').split(',').filter(Boolean);
  if (p.nachtvissen === 'eis') {
  if (!w.nacht) return false;
  if (want.length && w.maanden.length && !want.some(function (m) { return w.maanden.indexOf(m) > -1; })) return false;
  }
  if (want.length && w.seizoen.length && !want.some(function (m) { return w.seizoen.indexOf(m) > -1; })) return false;
  var b = p.boot;
  if ((b === 'rubberboot' || b === 'beide') && w.rubberboot === 'nee') return false;
  if ((b === 'voerboot' || b === 'beide') && w.voerboot === 'nee') return false;
  if (p.elektromotor === 'ja' && w.elektromotor === 'nee') return false;
  if (p.verbrandingsmotor === 'ja' && w.verbrandingsmotor === 'nee') return false;
  return true;
  }
  function sizeText(w) { var t = TYPE_LABEL[w.type] || w.type || ''; return w.ha != null ? (t ? t + ' · ' : '') + fmt(w.ha) + ' ha' : (t || '–'); }
  function keyRules(w) {
  var t = (w.regels || '').replace(/’/g, "'"), lo = t.toLowerCase(), out = [], m;
  function add(x) { if (out.indexOf(x) < 0) out.push(x); }
  if ((m = /(\d+)\s*(hengels|lijnen)/i.exec(t))) add('Max. ' + m[1] + ' ' + m[2].toLowerCase());
  if ((m = /max\.?\s*(\d+)\s*nachten/i.exec(t))) add('Max. ' + m[1] + ' nachten op één plek');
  if ((m = /sessies?\s+tot\s+(\d+)\s*uur/i.exec(t))) add('Sessies max. ' + m[1] + ' uur');
  if (/reserver/i.test(t)) add(/(\d+)\s*uur vooraf/i.test(t) ? 'Reserveren (' + /(\d+)\s*uur vooraf/i.exec(t)[1] + ' u vooraf)' : 'Reserveren verplicht');
  if (/'s nachts alleen plantaardig/i.test(t)) add("'s Nachts alleen plantaardig aas");
  else if (/plantaardig aas/i.test(t)) add('Alleen plantaardig aas');
  if (/terugzetten|no-?kill/i.test(t)) add('Direct terugzetten');
  if (/'s nachts (geen boot|niet varen|niet vanuit|alleen vanaf de kant|niet voeren)/i.test(t)) add("'s Nachts niet varen");
  if (/alleen elektromotor|geen benzinemotor/i.test(t)) add('Alleen elektromotor');
  else if ((m = /benzinemotor (?:tot|min\.?)\s*(\d+)\s*pk/i.exec(t))) add('Benzinemotor ' + (/min/i.test(m[0]) ? 'min. ' : 'max. ') + m[1] + ' pk');
  if ((m = /(?:lijn(?:en)?|vissen tot|hengels,)\s*max\.?\s*(\d+)\s*m\b/i.exec(t))) add('Lijn max. ' + m[1] + ' m');
  if (/jaarvignet/i.test(t)) add('Jaarvignet nodig');
  if (/toestemming/i.test(t)) add(/bivak/i.test(t) ? 'Bivak alleen met toestemming' : 'Vooraf toestemming nodig');
  if (/biwy toegestaan|bivvy toegestaan/i.test(t)) add('Bivvy toegestaan');
  if (/aggregaat verboden/i.test(t)) add('Geen aggregaat');
  if (/zwemvest verplicht/i.test(t)) add('Zwemvest verplicht');
  if (/genummerde stekken|aangewezen (sector|percelen|vijvers|oevertraject|trajecten)|alleen (de staart|vijver)|nachtzones/i.test(t)) add('Alleen aangewezen stekken');
  if (/om de week|even weken/i.test(t)) add('Om de week open');
  if (/(^|\. )weekend|weekendnachten|vrijdag(avond)? t\/m/i.test(lo)) add('Alleen weekenden');
  if (/voerkanon/i.test(t)) add('Geen voerkanon');
  if (/drone/i.test(t)) add('Geen drone');
  return out;
  }
  function rulesHTML(list, max) {
  if (!list.length) return '';
  return '<div class="sm-krules"><small>Extra regels</small><ul>' + list.slice(0, max).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
  }
  function yesNo(v) { return v === 'ja' ? 'Toegestaan' : v === 'nee' ? 'Niet toegestaan' : 'Onbekend – check ter plaatse'; }
  function boatText(label, v) { return v === 'ja' ? label + ' toegestaan' : v === 'nee' ? label + ' verboden' : label + ': check ter plaatse'; }
  function nightText(w) { if (!w.nacht) return 'Geen nachtvissen, alleen overdag'; var list = w.maanden; if (!list.length) return 'Nachtvissen: onbekend'; return list.length === 12 ? 'Nachtvissen toegestaan' : 'Nachtvissen toegestaan (' + monthsText(list) + ')'; }
  function nightShort(w) { return w.nacht ? monthsText(w.maanden) : 'niet toegestaan'; }
  function seasonText(w) { return w.seizoen.length && w.seizoen.length < 12 ? 'Visseizoen: ' + monthsText(w.seizoen) : ''; }
  function btn(variant, href, label, extra) {
  return '<a data-button-016="" data-wf--button-animated--variant="' + variant + '" href="' + esc(href) + '" class="button-016 w-inline-block"' + (extra || '') + '><span class="button-016__inner"><span class="button-016__text">' + esc(label) + '</span>' + (/target/.test(extra || '') ? IC.ext : '') + '</span><span class="button-016__bg"></span></a>';
  }
  function openDetail(w) {
  var s = el('div', 'sm-sheet');
  s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', w.naam); s.setAttribute('data-id', w.id);
  var inner = el('div', 'sm-sheet-in',
  '<h3>' + esc(w.naam) + '</h3>' +
  '<p>' + esc(w.dep) + ' (' + esc(w.nr) + ') · ' + esc(TYPE_LABEL[w.type] || w.type) + (w.ha != null ? ' · ' + fmt(w.ha) + ' ha' : '') + (w.km != null ? ' · ≈ ' + Math.round(w.km) + ' km rijden' : '') + '</p>' +
  (w.status ? '<p><strong>⚠ ' + esc(w.status) + '</strong></p>' : '') +
  (w.beschrijving ? '<p>' + esc(w.beschrijving) + '</p>' : '') +
  (keyRules(w).length ? '<div><p class="sm-lbl">Belangrijkste regels</p><p>' + keyRules(w).map(esc).join('<br>') + '</p></div>' : '') +
  '<div><p class="sm-lbl">Nachtvissen</p><p>' + (w.nacht ? esc(monthsText(w.maanden)) : 'Niet toegestaan, alleen overdag') + (seasonText(w) ? '<br>' + esc(seasonText(w)) : '') + (w.regels ? ' — ' + esc(w.regels) : '') + '</p></div>' +
  '<div><p class="sm-lbl">Boten en motoren</p><p>Rubberboot: ' + yesNo(w.rubberboot) + '<br>Voerboot: ' + yesNo(w.voerboot) + '<br>Elektromotor: ' + yesNo(w.elektromotor) + '<br>Benzinemotor: ' + yesNo(w.verbrandingsmotor) + '</p></div>' +
  '<div><p class="sm-lbl">Bron</p><p>' + esc(w.bron || '–') + '</p></div>' +
  (w.approx ? '<p><strong>Ligging bij benadering.</strong> Controleer de plek voor je vertrekt.</p>' : '') +
  (w.exact ? '<a href="mailto:info@stekmatch.nl?subject=' + encodeURIComponent('Plek klopt niet: ' + w.naam + ' (' + w.id + ')') + '" style="font-weight:600">Klopt deze plek niet? Mail ons</a>' : '') +
  '<p style="font-size:13px">Regels veranderen jaarlijks. Check altijd het actuele arrêté préfectoral en de borden ter plaatse.</p>' +
  (w.federatie ? '<a href="' + esc(w.federatie) + '" target="_blank" rel="noopener" style="font-weight:600">Lees meer op federatie ↗</a>' : '') +
  '<a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(w.lat + ',' + w.lng) + '" target="_blank" rel="noopener" style="font-weight:600">Bekijk op de kaart ↗</a>');
  var close = el('button', 'sm-btn', 'Sluiten'); close.type = 'button';
  inner.appendChild(close); s.appendChild(inner); document.body.appendChild(s);
  // Alleen de popup scrolt: Lenis negeert gebaren hierbinnen en de pagina erachter staat vast.
  s.setAttribute('data-lenis-prevent', '');
  s.style.overscrollBehavior = inner.style.overscrollBehavior = 'contain';
  var html = document.documentElement, oudeOverflow = html.style.overflow;
  html.style.overflow = 'hidden';
  function done() { s.remove(); html.style.overflow = oudeOverflow; document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') done(); }
  close.addEventListener('click', done);
  s.addEventListener('click', function (e) { if (e.target === s) done(); });
  document.addEventListener('keydown', onKey);
  close.focus();
  }
  function renderSwipe() {
  root.innerHTML = '';
  root.classList.add('is-swipe');
  var wrap = el('div', 'sm-wrap sm-swipe');
  var p = state.prefs;
  var w = state.deck[state.idx];
  var links = '<div class="sm-links">' + btn('primary', SAVED_URL, 'Bekijk mijn matches') + btn('secondary', ONBOARDING_URL, 'Wijzig voorkeuren') + '</div>';
  if (!state.deck.length) {
  wrap.appendChild(el('div', 'sm-empty', '<h2 class="sm-h1" style="font-size:26px">Geen wateren gevonden</h2><p>Er zijn (nog) geen wateren die aan al je voorkeuren voldoen. Verruim bijvoorbeeld je afstand of de soorten water.</p>' + btn('primary', ONBOARDING_URL, 'Wijzig voorkeuren')));
  } else if (!w) {
  wrap.appendChild(el('div', 'sm-empty', '<h2 class="sm-h1" style="font-size:26px">Je hebt alles gezien</h2><p>Dit waren alle ' + state.deck.length + ' wateren die bij je voorkeuren passen. Pas je voorkeuren aan voor meer wateren, of bekijk je matches.</p>' + links + '<button type="button" class="sm-btn is-ghost" data-act="reset">Opnieuw bekijken</button>'));
  } else {
  var stage = el('div', 'sm-stage');
  var card = el('div', 'sm-card');
  card.setAttribute('aria-label', w.naam);
  var fr = frPos(w.lat, w.lng);
  var where = state.home ? Math.round(w.km) + ' km' + (p.woonplaats ? ' <span class="dim">(vanaf ' + esc(p.woonplaats) + ')</span>' : '') : 'Afstand onbekend';
  var facts = [
  [IC.water, esc(TYPE_LABEL[w.type] || w.type || 'Water')],
  [IC.car, where],
  [IC.size, (w.type === 'kanaal' || w.type === 'rivier') ? 'Stromend water' + (w.plaats ? ' · parcours bij ' + esc(w.plaats) : '') : w.ha != null ? fmt(w.ha) + ' ha' : 'Oppervlak onbekend'],
  [IC.moon, esc(nightText(w)) + (seasonText(w) ? ' <span class="dim">· ' + esc(seasonText(w)) + '</span>' : '')],
  [IC.rubber, esc(boatText('Rubberboot', w.rubberboot))],
  [IC.voer, esc(boatText('Voerboot', w.voerboot))]
  ].filter(Boolean).map(function (f) { return '<li>' + f[0] + '<span>' + f[1] + '</span></li>'; }).join('');
  card.innerHTML =
  '<div class="sm-photo"><div class="sm-topo" style="background:' + topo(w.id) + '"></div><div class="sm-imgs"></div><div class="sm-fade"></div>' +
  '<span class="sm-pill">' + esc(w.dep) + ' (' + esc(w.nr) + ')</span>' +
  '<div class="sm-stamp like">STEK!</div><div class="sm-stamp nope">NEE</div>' +
  '<button type="button" class="sm-nav prev" data-act="photo-prev" aria-label="Vorige foto">' + IC.chevL + '</button>' +
  '<button type="button" class="sm-nav next" data-act="photo-next" aria-label="Volgende foto">' + IC.chevR + '</button>' +
  (inFrance(w) ? '<div class="sm-fr" role="img" aria-label="Ligging in Frankrijk: ' + esc(w.dep) + '"><div style="position:relative;width:100%;height:100%">' + FR + '<span class="mk" style="left:' + fr.x.toFixed(1) + '%;top:' + fr.y.toFixed(1) + '%">' + IC.mk + '</span></div></div>' : '') +
  '<div class="sm-dots"></div><a class="sm-credit" data-act="credit" target="_blank" rel="noopener" hidden></a></div>' +
  '<div class="sm-body"><div class="sm-intro"><h2 class="sm-name">' + esc(w.naam) + '</h2>' +
  (w.beschrijving ? '<p class="sm-desc">' + esc(w.beschrijving) + '</p>' : '') + '</div>' +
  '<ul class="sm-facts">' + facts + '</ul>' +
  rulesHTML(keyRules(w), 4) +
  (w.federatie ? '<div class="sm-cta">' + btn('secondary', w.federatie, 'Lees meer op federatie', ' target="_blank" rel="noopener" data-act="fed"') + '</div>' : '') +
  '</div>';
  bindPhotos(card, w);
  stage.appendChild(card);
  wrap.appendChild(stage);
  wrap.appendChild(el('div', '', links));
  bindDrag(card, w);
  root.appendChild(wrap);
  root.appendChild(el('div', 'sm-bar', '<div class="sm-bar-in"><p class="sm-hint">Swipe naar rechts om te bewaren, naar links om over te slaan. Of gebruik de pijltjestoetsen.</p><div class="sm-actions">' +
  '<button type="button" class="sm-btn-round" data-act="nope" aria-label="Overslaan">' + IC.close + '</button>' +
  '<span class="sm-count">' + (state.idx + 1) + ' / ' + state.deck.length + '</span>' +
  '<button type="button" class="sm-btn-round is-like" data-act="like" aria-label="Bewaar dit water">' + IC.heart + '</button></div></div>'));
  return;
  }
  root.appendChild(wrap);
  }
  function bindPhotos(card, w) {
  var box = card.querySelector('.sm-photo'), imgs = card.querySelector('.sm-imgs'), dots = card.querySelector('.sm-dots'), credit = card.querySelector('.sm-credit');
  var list = [], cur = 0;
  function show(i) {
  if (!list.length) return;
  cur = (i + list.length) % list.length;
  var nodes = imgs.children;
  for (var k = 0; k < nodes.length; k++) nodes[k].classList.toggle('is-on', k === cur);
  for (var d = 0; d < dots.children.length; d++) dots.children[d].classList.toggle('is-on', d === cur);
  var ph = list[cur];
  if (ph.aerial || ph.author || ph.license) { credit.hidden = false; credit.textContent = ph.aerial ? 'Luchtfoto © IGN' + (w.approx ? ' · ligging bij benadering' : '') : 'Foto: ' + [ph.author, ph.license].filter(Boolean).join(' · '); credit.href = ph.link; }
    else credit.hidden = true;
  }
  card.querySelector('.sm-nav.prev').addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
  card.querySelector('.sm-nav.next').addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
  getPhotos(w).then(function (ph) {
  if (!card.isConnected) return;
  ph.forEach(function (p, i) {
  if (p.sfeer) { var nf = noPhoto(); nf.classList.add('sm-img'); imgs.appendChild(nf); list.push(p); return; }
  var im = document.createElement('img');
  im.className = 'sm-img'; im.alt = i === 0 ? 'Foto van ' + w.naam : ''; im.draggable = false; im.decoding = 'async';
  im.loading = i === 0 ? 'eager' : 'lazy';
  im.onerror = function () { if (p.aerial && !im.dataset.retry) { im.dataset.retry = 1; setTimeout(function () { im.src = p.src + '&retry=1'; }, 1500); return; } var idx = list.indexOf(p); if (idx > -1) { list.splice(idx, 1); im.remove(); if (dots.children[idx]) dots.children[idx].remove(); box.classList.toggle('has-many', list.length > 1); if (!list.length) { var f = noPhoto(); f.classList.add('sm-img'); imgs.appendChild(f); list.push({ sfeer: true }); cur = 0; credit.hidden = true; } show(Math.max(0, Math.min(cur, list.length - 1))); } };
  im.src = p.src;
  imgs.appendChild(im); list.push(p);
  if (ph.length > 1) dots.appendChild(document.createElement('i'));
  });
  box.classList.toggle('has-many', list.length > 1);
  show(0);
  });
  var nxt = state.deck[state.idx + 1]; if (nxt) getPhotos(nxt).then(function (l) { if (l[0] && l[0].src) { var pre = new Image(); pre.src = l[0].src; } });
  }
  function decide(kind) {
  var w = state.deck[state.idx]; if (!w || state.busy) return;
  state.busy = true;
  var card = root.querySelector('.sm-card');
  if (card) {
  card.style.transition = 'transform .34s cubic-bezier(.2,.8,.2,1)';
  card.style.transform = 'translateX(' + (kind === 'like' ? 1.2 : -1.2) * window.innerWidth + 'px) rotate(' + (kind === 'like' ? 20 : -20) + 'deg)';
  var st = card.querySelector(kind === 'like' ? '.sm-stamp.like' : '.sm-stamp.nope'); if (st) st.style.opacity = 1;
  }
  if (state.seen.indexOf(w.id) < 0) state.seen.push(w.id);
  if (kind === 'like' && state.saved.indexOf(w.id) < 0) { state.saved.push(w.id); toast(w.naam + ' bewaard'); }
  saveJSON().catch(function () {});
  setTimeout(function () { state.idx++; state.busy = false; renderSwipe(); }, 300);
  }
  function bindDrag(card, w) {
  var sx = 0, dx = 0, drag = false, likeEl = card.querySelector('.sm-stamp.like'), nopeEl = card.querySelector('.sm-stamp.nope');
  card.addEventListener('pointerdown', function (e) {
  if (e.target.closest('[data-act]')) return;
  drag = true; sx = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.classList.add('is-drag'); card.style.transition = 'none';
  });
  card.addEventListener('pointermove', function (e) {
  if (!drag) return; dx = e.clientX - sx;
  card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 24) + 'deg)';
  likeEl.style.opacity = Math.max(0, Math.min(1, dx / 100)); nopeEl.style.opacity = Math.max(0, Math.min(1, -dx / 100));
  });
  function end() {
  if (!drag) return; drag = false; card.classList.remove('is-drag');
  if (dx > 100) decide('like'); else if (dx < -100) decide('nope');
  else { card.style.transition = 'transform .25s ease'; card.style.transform = ''; likeEl.style.opacity = 0; nopeEl.style.opacity = 0; }
  }
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  }
  // Voor het zoeken in de navigatiebalk; werkt ook op pagina's zonder swipe-app.
  window.SMZ = {
  state: state, TYPE_LABEL: TYPE_LABEL, esc: esc, fmt: fmt, openDetail: openDetail, waitMs: waitMs, saveJSON: saveJSON, loadJSON: loadJSON,
  isApp: !!root,
  herteken: function () { if (MODE === 'bewaard' && state.waters.length) renderSaved(); },
  wateren: function () {
  var woon = ((state.member || {}).customFields || {}).woonplaats;
  return Promise.all([
  rawFetch(SHEET_CSV_URL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }),
  rawFetch(FED_CSV_URL).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }),
  geocode(woon)
  ]).then(function (out) {
  if (/url/.test(out[1] || '')) parseCSV(out[1]).forEach(function (f) { var n = String(f.nr || '').replace(/\D/g, ''); if (n.length === 1) n = '0' + n; if (n && /^https?:\/\//.test(f.url || '')) FED[n] = f.url; });
  state.home = state.home || out[2];
  return parseCSV(out[0]).map(normalize).filter(function (w) { return w.id && w.naam && w.actief && !isNaN(w.lat) && !isNaN(w.lng); })
  .map(function (w) { w.km = out[2] ? hav(out[2], w) * ROAD_FACTOR : null; return w; });
  });
  }
  };
  if (!root) return;
  root.addEventListener('click', function (e) {
  var a = e.target.closest('[data-act]'); if (!a) return;
  var act = a.getAttribute('data-act');
  if (act === 'like' || act === 'nope') decide(act);
  else if (act === 'info') openDetail(state.deck[state.idx]);
  else if (act === 'reset') { state.seen = []; saveJSON().catch(function () {}); buildDeck(); renderSwipe(); }
  else if (act === 'remove') { var id = a.getAttribute('data-id'); state.saved = state.saved.filter(function (x) { return x !== id; }); saveJSON().catch(function () {}); renderSaved(); }
  else if (act === 'more') { var w = state.waters.filter(function (x) { return x.id === a.getAttribute('data-id'); })[0]; if (w) openDetail(w); }
  else if (act === 'view') { state.view = a.getAttribute('data-view'); renderSaved(); var v = root.querySelector('[data-view="' + state.view + '"]'); if (v) v.focus(); }
  });
  document.addEventListener('keydown', function (e) {
  if (MODE !== 'swipe' || document.querySelector('.sm-sheet')) return;
  if (/input|textarea|select/i.test((e.target.tagName || ''))) return;
  if (e.key === 'ArrowRight') decide('like'); else if (e.key === 'ArrowLeft') decide('nope');
  });
  function buildDeck() {
  var p = state.prefs;
  var all = state.waters.filter(function (w) { return matches(w, p); });
  all.sort(function (a, b) { return (a.km == null ? 1e9 : a.km) - (b.km == null ? 1e9 : b.km); });
  state.deck = all.filter(function (w) { return state.seen.indexOf(w.id) < 0; });
  state.matchCount = all.length;
  state.idx = 0;
  if (!state.deck.length && all.length) { state.deck = all; state.idx = all.length; }
  }
  function renderSaved() {
  root.innerHTML = '';
  var wrap = el('div', 'sm-wrap sm-wide');
  var all = state.saved.map(function (id) { return state.waters.filter(function (w) { return w.id === id; })[0]; }).filter(Boolean);
  var list = window.SMFilter ? window.SMFilter.apply(all) : all;
  var view = state.view || 'kaarten';
  var head = el('div', 'sm-head');
  head.innerHTML = '<div><h1 class="sm-h1">Bewaarde stekken</h1>' + (all.length ? '<p class="sm-sub" role="status">' + (list.length < all.length ? list.length + ' van ' + all.length + ' wateren' : all.length + (all.length === 1 ? ' water' : ' wateren')) + '</p>' : '') + '</div>' +
  (all.length ? '<div class="sm-headact"><a class="sm-back" href="' + SWIPE_URL + '">← Verder swipen</a><div class="sm-toggle" role="group" aria-label="Weergave"><button type="button" data-act="view" data-view="kaarten" aria-pressed="' + (view === 'kaarten') + '">Kaarten</button><button type="button" data-act="view" data-view="vergelijk" aria-pressed="' + (view === 'vergelijk') + '">Vergelijken</button></div></div>' : '');
  wrap.appendChild(head);
  if (all.length && window.SMFilter) wrap.appendChild(window.SMFilter.bar(all, list));
  if (all.length && !list.length) {
  wrap.appendChild(el('div', 'sm-empty', '<h2 class="sm-h1" style="font-size:26px">Geen wateren met deze filters</h2><p>Pas de filters aan of wis ze om al je bewaarde wateren te zien.</p><button type="button" class="sm-btn" data-smf="reset">Filters wissen</button>'));
  } else if (!list.length) {
  wrap.appendChild(el('div', 'sm-empty', '<h2 class="sm-h1" style="font-size:26px">Nog niets bewaard</h2><p>Swipe naar rechts om een water te bewaren.</p><a class="sm-btn" href="' + SWIPE_URL + '">Vind een stek</a>'));
  } else if (view === 'vergelijk') {
  var rv = function (v) { return v === 'ja' ? '✓ Toegestaan' : v === 'nee' ? '✕ Verboden' : '? Onbekend'; };
  var rows = [['Departement', function (w) { return esc(w.dep) + ' (' + esc(w.nr) + ')'; }], ['Afstand', function (w) { return w.km != null ? '≈ ' + Math.round(w.km) + ' km · ' + driveText(w.km) : 'onbekend'; }], ['Type', function (w) { return esc(TYPE_LABEL[w.type] || w.type); }], ['Oppervlak', function (w) { return w.ha != null ? fmt(w.ha) + ' ha' : '–'; }], ['Nacht', function (w) { return esc(nightShort(w)); }], ['Seizoen', function (w) { return w.seizoen.length && w.seizoen.length < 12 ? esc(monthsText(w.seizoen)) : 'hele jaar'; }], ['Rubberboot', function (w) { return rv(w.rubberboot); }], ['Voerboot', function (w) { return rv(w.voerboot); }], ['Elektromotor', function (w) { return rv(w.elektromotor); }], ['Benzinemotor', function (w) { return rv(w.verbrandingsmotor); }], ['Regels', function (w) { var k = keyRules(w); return k.length ? k.map(esc).join('<br>') : '–'; }], ['Let op', function (w) { return esc(w.status || '–'); }]];
  var t = '<div class="sm-table-wrap"><table class="sm-table"><thead><tr><th scope="col">Water</th>' + list.map(function (w) { return '<th scope="col" style="color:#FAF6F1;text-transform:none;font-size:14px;letter-spacing:0">' + esc(w.naam) + '</th>'; }).join('') + '</tr></thead><tbody>' +
  rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + list.map(function (w) { return '<td>' + r[1](w) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  wrap.appendChild(el('div', '', t));
  } else if (window.SMTiles) { wrap.appendChild(window.SMTiles(list));
  } else {
  var grid = el('div', 'sm-grid');
  list.forEach(function (w) {
  grid.appendChild(el('article', 'sm-tile',
  '<h3>' + esc(w.naam) + '</h3>' +
  '<dl><dt>Waar</dt><dd>' + esc(w.dep) + ' (' + esc(w.nr) + ')</dd><dt>Afstand</dt><dd>' + (w.km != null ? '≈ ' + Math.round(w.km) + ' km' : 'onbekend') + '</dd><dt>Type</dt><dd>' + esc(sizeText(w)) + '</dd><dt>Nacht</dt><dd>' + esc(nightShort(w)) + '</dd></dl>' +
  (w.status ? '<p class="sm-note" style="color:#F3C9B8">⚠ ' + esc(w.status) + '</p>' : '') +
  '<div class="sm-tile-actions"><button type="button" class="sm-x" data-act="remove" data-id="' + esc(w.id) + '">Verwijderen</button><button type="button" class="sm-more" data-act="more" data-id="' + esc(w.id) + '">Meer info</button></div>'));
  });
  wrap.appendChild(grid);
  }
  wrap.appendChild(el('p', 'sm-note', 'Regels veranderen jaarlijks. Check altijd het actuele arrêté préfectoral van het departement en de borden ter plaatse.'));
  root.appendChild(wrap);
  }
  window.SMX = { state: state, getPhotos: getPhotos, noPhoto: noPhoto, IC: IC, esc: esc, fmt: fmt, topo: topo, monthsText: monthsText, nightShort: nightShort, seasonText: seasonText, TYPE_LABEL: TYPE_LABEL, renderSaved: renderSaved, saveJSON: saveJSON, openDetail: openDetail };
  function fail(msg) { root.innerHTML = '<div class="sm-wrap"><div class="sm-empty"><h2 class="sm-h1" style="font-size:26px">Even geduld</h2><p>' + esc(msg) + '</p></div></div>'; }
  root.innerHTML = '<div class="sm-wrap"><div class="sm-empty"><p>Wateren laden…</p></div></div>';
  if (!SHEET_CSV_URL) { fail('De lijst met wateren is nog niet gekoppeld.'); return; }
  waitMs().then(function () { return ms().getCurrentMember(); }).then(function (res) {
  var m = res && res.data;
  if (!m) { window.location.href = '/'; return; }
  state.member = m; state.prefs = m.customFields || {};
  if (MODE === 'swipe' && state.prefs['onboarding-klaar'] !== 'ja') { window.location.href = ONBOARDING_URL; return; }
  return Promise.all([
  loadJSON(),
  geocode(state.prefs.woonplaats),
  fetch(SHEET_CSV_URL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }),
  fetch(FED_CSV_URL).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; })
  ]).then(function (out) {
  if (/url/.test(out[3] || '')) parseCSV(out[3]).forEach(function (f) { var n = String(f.nr || '').replace(/\D/g, ''); if (n.length === 1) n = '0' + n; if (n && /^https?:\/\//.test(f.url || '')) FED[n] = f.url; });
  state.home = out[1];
  state.waters = parseCSV(out[2]).map(normalize).filter(function (w) { return w.id && w.naam && !isNaN(w.lat) && !isNaN(w.lng); });
  state.waters.forEach(function (w) { w.km = state.home ? hav(state.home, w) * ROAD_FACTOR : null; });
  if (MODE === 'bewaard') renderSaved(); else { buildDeck(); renderSwipe(); }
  });
  }).catch(function () { fail('De wateren konden niet worden geladen. Vernieuw de pagina en probeer het opnieuw.'); });
  })();
  } catch (e) {
    console.error('[StekMatch] Swipe-app (vind een stek, bewaard, onboarding)', e);
  }
})();

/*
 * Kennis delen (24-12-2026): "Ik heb hier gevist", opt-in, tips en een prikbord met wie er gevist heeft.
 * De gegevens van anderen komen van de portier (server/portier.js), die controleert of je betaald hebt.
 * Staat alleen aan op staging (*.webflow.io) tot LIVE = true.
 * Voorbeeld zonder portier: op staging ?sm-contact=demo achter de URL (toont verzonnen leden).
 */
(function () {
  try {
  var LIVE = true;
  var STAGING = /\.webflow\.io$/.test(location.hostname);
  var DEMO = STAGING && /[?&]sm-contact=demo/.test(location.search);
  if (!LIVE && !STAGING) return;
  var root = document.querySelector('[data-sm-app="swipe"],[data-sm-app="bewaard"]');
  if (!root || !window.SMX) return;
  var MODE = root.getAttribute('data-sm-app');
  var PORTIER = window.SM_PORTIER || 'https://stekmatch-portier.josmoerkerken-68b.workers.dev'; // URL van de Cloudflare Worker
  var VERSIE_TOESTEMMING = 2;
  var X = window.SMX, esc = X.esc;
  var TIPS = { voerboot: 'Voerboot handig', bereikbaar: 'Makkelijk te bereiken', parkeren: 'Parkeren bij het water', rustig: 'Rustig', druk: 'Druk', obstakels: 'Veel obstakels' };
  var bord = { tel: {}, tips: {}, personen: [] };

  function data() {
    var k = X.state.json.kennis || (X.state.json.kennis = {});
    if (!k.geweest) k.geweest = {};
    if (!k.tips) k.tips = {};
    return k;
  }
  function water(id) { return X.state.waters.filter(function (w) { return w.id === id; })[0]; }
  // Blijvende melding bij mislukt opslaan, met opnieuw proberen.
  var balk;
  function save(direct) {
    paint();
    return X.saveJSON(direct).then(function () { if (balk) balk.hidden = true; paint(); herlaad(); return true; }, function () {
      if (!balk) {
        balk = document.createElement('div'); balk.className = 'sm-kfout'; balk.setAttribute('role', 'status');
        balk.innerHTML = '<span>Opslaan lukte niet.</span><button type="button" class="sm-k" data-k="opnieuw">Opnieuw proberen</button>';
        document.body.appendChild(balk);
      }
      balk.hidden = false; return false;
    });
  }
  // Toestemming wijzigen: direct opslaan, en bij een fout terugzetten.
  function zet(velden) {
    var k = data(), oud = {};
    Object.keys(velden).forEach(function (n) { oud[n] = k[n]; k[n] = velden[n]; });
    return save(true).then(function (ok) {
      if (!ok) { var nu = data(); Object.keys(oud).forEach(function (n) { nu[n] = oud[n]; }); paint(); }
      return ok;
    });
  }

  var css = document.createElement('style');
  css.textContent =
    '.sm-k{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:8px 16px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:600;cursor:pointer}' +
    '.sm-k[aria-pressed=true]{background:#FAF6F1;border-color:#302D28;color:#302D28}' +
    '.sm-k.is-primary{background:#BD3F12;border-color:#BD3F12;color:#FAF6F1}' +
    '.sm-k:focus-visible{outline:2px solid #FAF6F1;outline-offset:2px}' +
    '.sm-kdlg .sm-k:focus-visible,.sm-kdlg textarea:focus-visible,.sm-ksheet .sm-k:focus-visible,.sm-app .sm-tile2 .sm-k:focus-visible{outline:2px solid #302D28;outline-offset:2px}' +
    '.sm-k[aria-disabled=true]{opacity:.6;cursor:default}' +
    '.sm-ksheet .sm-k[aria-pressed=true]{background:#302D28;color:#FAF6F1}' +
    '.sm-kfout{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;display:flex;gap:12px;align-items:center;padding:10px 16px;border-radius:999px;background:#302D28;color:#FAF6F1;font-size:14px;white-space:nowrap}.sm-kfout[hidden]{display:none}' +
    '.sm-app .sm-tile2 .sm-k{min-height:44px;padding:0;border:0;gap:10px;color:#FAF6F1;font-size:14px;text-align:left}' +
    '.sm-app .sm-tile2 .sm-k:before{content:"";flex:0 0 22px;width:22px;height:22px;box-sizing:border-box;border-radius:50%;border:1.5px solid #8B857C}' +
    '.sm-app .sm-tile2 .sm-k[aria-pressed=true]{background:transparent;color:#FAF6F1}' +
    '.sm-app .sm-tile2 .sm-k[aria-pressed=true]:before{content:"✓";display:flex;align-items:center;justify-content:center;border-color:#7FC08A;background:#7FC08A;color:#1D1C1A;font-size:13px;font-weight:800}' +
    '.sm-ktips{display:flex;flex-direction:column;gap:8px}.sm-ktips:empty{display:none}' +
    '.sm-kwie{display:flex;flex-direction:column;align-items:flex-start;gap:8px}.sm-kwie:empty{display:none}' +
    '.sm-kmensen{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px;width:100%}.sm-kmensen li{display:flex;gap:12px;align-items:center;font-size:14px}.sm-kmensen li div{display:flex;flex-direction:column;min-width:0}' +
    '.sm-kmensen li>span{width:40px;height:40px;flex-shrink:0;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#302D28;color:#FAF6F1;font-weight:800}' +
    '.sm-kmensen a{color:#302D28;text-decoration:underline;overflow-wrap:anywhere;min-height:24px}' +
    '.sm-ksein{margin:0;width:100%;font-size:14px;font-weight:600;line-height:1.45}.sm-ksein[hidden]{display:none}' +
    '.sm-krow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.sm-app .sm-tile2 .sm-kacts{flex-direction:column;align-items:flex-start;gap:0;min-width:0}.sm-app .sm-tile2 .sm-ksein{width:auto;font-size:12px;font-weight:500;color:#BDB6AC;padding-left:32px}' +
    '.sm-ksheet{display:flex;flex-direction:column;gap:12px;background:rgba(48,45,40,.05);border-radius:16px;padding:14px 16px;color:#302D28;text-align:left}' +
    '.sm-ksheet p{margin:0;font-size:14px;line-height:1.5}' +
    '.sm-kdlg{border:0;border-radius:24px;padding:0;width:min(480px,calc(100vw - 24px));max-height:92vh;background:#FAF6F1;color:#302D28;font-family:inherit}' +
    '.sm-kdlg::backdrop{background:rgba(15,13,11,.55)}' +
    '.sm-kin{display:flex;flex-direction:column;gap:14px;padding:20px}' +
    '.sm-kin h2{margin:0;font-size:22px;font-weight:800;color:#302D28}.sm-kin p{margin:0;font-size:15px;line-height:1.5}' +
    '.sm-kin textarea{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid #8A7F72;padding:12px;font:inherit;font-size:15px;line-height:1.5;background:#fff;color:#302D28;resize:vertical}' +
    '.sm-kmsg:empty{display:none}.sm-kmsg{font-weight:700}';
  document.head.appendChild(css);

  // Zelfde dialoog voor opt-in en bericht; <dialog> regelt focus en Escape.
  function dialog(title, html) {
    var last = document.activeElement;
    var d = document.createElement('dialog');
    d.className = 'sm-kdlg';
    d.setAttribute('aria-labelledby', 'sm-kt');
    d.setAttribute('data-lenis-prevent', '');
    d.innerHTML = '<div class="sm-kin"><h2 id="sm-kt">' + esc(title) + '</h2>' + html + '</div>';
    document.body.appendChild(d);
    d.addEventListener('keydown', function (e) { e.stopPropagation(); });
    d.addEventListener('close', function () { d.remove(); if (last && document.contains(last)) last.focus(); });
    d.addEventListener('click', function (e) { if (e.target.closest('[data-k="sluit"]')) d.close(); });
    d.showModal();
    return d;
  }
  function voornaam() { return String(((X.state.member || {}).customFields || {})['first-name'] || '').trim(); }
  function optIn(title, intro, then) {
    var vraagNaam = !voornaam() ? '<label style="display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600">Je voornaam (zo zien andere leden je)' +
      '<input type="text" data-naam autocomplete="given-name" maxlength="40" style="min-height:44px;box-sizing:border-box;border:1px solid #8A7F72;border-radius:12px;padding:8px 12px;font:inherit;font-size:16px;background:#fff;color:#302D28"></label>' +
      '<p class="sm-kmsg" role="alert"></p>' : '';
    var d = dialog(title, '<p>' + esc(intro) + '</p><p><b>Andere leden zien dan je voornaam en e-mailadres</b> bij de wateren die jij aanklikt met “Ik heb hier gevist”, en kunnen je mailen. Uitzetten kan altijd bij Mijn account; je gegevens verdwijnen dan van het prikbord.</p>' + vraagNaam +
      '<div class="sm-krow"><button type="button" class="sm-k is-primary" data-k="meedoen">Ik doe mee</button><button type="button" class="sm-k" data-k="sluit">Niet nu</button></div>');
    data().gevraagd = true; save();
    d.querySelector('[data-k="meedoen"]').addEventListener('click', function () {
      var veld = d.querySelector('[data-naam]'), naam = veld ? veld.value.trim() : '', fout = d.querySelector('.sm-kmsg');
      if (veld && !naam) { fout.textContent = 'Vul eerst je voornaam in.'; veld.focus(); return; }
      var naamOpslaan = naam ? window.$memberstackDom.updateMember({ customFields: { 'first-name': naam } }).then(function () {
        var m = X.state.member || (X.state.member = {}); (m.customFields || (m.customFields = {}))['first-name'] = naam;
      }) : Promise.resolve();
      naamOpslaan.then(function () {
        return zet({ delen: true, pauze: false, delenVersie: VERSIE_TOESTEMMING, delenSinds: new Date().toISOString() }).then(function (ok) { d.close(); if (ok && then) then(); });
      }, function () { fout.textContent = 'Opslaan lukte niet. Probeer het opnieuw.'; });
    });
  }

  function toggleGeweest(id) {
    var k = data();
    if (k.geweest[id]) delete k.geweest[id]; // tips blijven bewaard, maar tellen niet mee
    else k.geweest[id] = new Date().toISOString().slice(0, 7);
    save();
    if (k.geweest[id] && !deelt(k) && !k.gevraagd) optIn('Andere vissers helpen?', 'Mogen andere leden je een vraag mailen over wateren waar je gevist hebt?');
  }

  // ---- Prikbord ----
  // Toestemming van vóór het prikbord (verborgen adres) telt niet: die moet opnieuw gegeven worden.
  function deelt(k) { return k.delen === true && k.delenVersie === VERSIE_TOESTEMMING; }
  var MAIL = /^[^\s@<>"?&#,;:]+@[^\s@<>"?&#,;:]+\.[a-z]{2,}$/i;
  function eigen(o, id) { return Object.prototype.hasOwnProperty.call(o, id) ? o[id] : undefined; }
  function voorbeeld() {
    var ids = X.state.waters.map(function (w) { return w.id; }), k = data(), open = deelt(k) && !k.pauze, tel = {}, tp = {};
    ids.forEach(function (id) { tel[id] = 1; });
    if (ids[0]) { tel[ids[0]] = 2; tp[ids[0]] = { voerboot: 2, rustig: 1 }; }
    return { tel: tel, tips: tp, personen: open ? [{ voornaam: 'Sanne', email: 'sanne@voorbeeld.nl', wateren: ids }, { voornaam: 'Mark', email: 'mark@voorbeeld.nl', wateren: ids.slice(0, 1) }] : [] };
  }
  function haalBord() {
    if (DEMO) return Promise.resolve(voorbeeld());
    return Promise.resolve(window.$memberstackDom.getMemberCookie()).then(function (token) {
      var o = { headers: { Authorization: 'Bearer ' + token } };
      if (window.AbortSignal && AbortSignal.timeout) o.signal = AbortSignal.timeout(15000);
      return fetch(PORTIER + '/bord', o);
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  var gestart = false, vraagNr = 0;
  function herlaad() {
    if (!gestart || (!DEMO && !PORTIER)) return;
    var nr = ++vraagNr;
    haalBord().then(function (r) {
      if (nr !== vraagNr) return; // een nieuwere vraag is onderweg
      bord = { tel: r.tel || {}, tips: r.tips || {}, personen: (r.personen || []).filter(function (v) { return MAIL.test(v.email || ''); }) };
      paint();
    }).catch(function (e) {
      // Lukt het niet, dan tonen we niets van anderen (ook niet wat er eerder stond).
      if (nr === vraagNr) { bord = { tel: {}, tips: {}, personen: [] }; paint(); }
      console.warn('[StekMatch] Prikbord niet geladen', e);
    });
  }
  function wie(id) { return bord.personen.filter(function (v) { return (v.wateren || []).indexOf(id) > -1; }); }
  function aantal(n) { return n + (n === 1 ? ' lid heeft' : ' leden hebben') + ' hier gevist'; }
  function persoon(v, w) {
    var naam = String(v.voornaam || 'Lid').slice(0, 40), mail = String(v.email || '');
        var ik = ((X.state.member || {}).customFields || {})['first-name'] || '';
    var href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Vraag over ' + w.naam + ' via StekMatch') +
      '&body=' + encodeURIComponent('Hoi ' + naam + ',\n\nIk zag op StekMatch dat je bij ' + w.naam + ' gevist hebt en ik heb hier wat vragen over:\n– \n\nAlvast bedankt!\n' + ik);
    return '<li><span aria-hidden="true">' + esc(naam.charAt(0).toUpperCase()) + '</span>' + '<div><b>' + esc(naam) + '</b><a href="' + esc(href) + '">' + esc(mail) + '</a></div></li>';
  }

  // ---- Weergave ----
  function geweestBtn(id) { return '<button type="button" class="sm-k" data-act="geweest" data-k="geweest" data-id="' + esc(id) + '"></button>'; }
  function seintje(id) { return '<p class="sm-ksein" data-tel="' + esc(id) + '" hidden></p>'; }
  function row(id) { var d = document.createElement('div'); d.className = 'sm-krow sm-kacts'; d.innerHTML = seintje(id) + geweestBtn(id); return d; }

  function decorate() {
    var card = root.querySelector('.sm-card'), w = X.state.deck[X.state.idx];
    if (card && w && !card.querySelector('.sm-kacts')) { var f = card.querySelector('.sm-facts'); if (f) f.after(row(w.id)); }
    [].forEach.call(root.querySelectorAll('.sm-tile2'), function (a) {
      if (!a._w || a.querySelector('.sm-kacts')) return;
      var at = a.querySelector('.sm-tfoot'); if (at) at.prepend(row(a._w.id));
    });
    paint();
  }
  function sheet(s) {
    var inner = s.querySelector('.sm-sheet-in'), id = s.getAttribute('data-id');
    if (!inner || !id || inner.querySelector('.sm-ksheet')) return;
    var d = document.createElement('section'); d.className = 'sm-ksheet'; d.setAttribute('data-id', id);
    d.innerHTML = seintje(id) + (MODE === 'bewaard' ? '<div class="sm-kwie"></div>' : '') + '<div class="sm-krow">' + geweestBtn(id) + '</div><div class="sm-ktips"></div>';
    var xtra = inner.querySelector('.sm-xtra'); if (xtra) xtra.before(d); else inner.appendChild(d);
    paint();
  }
  function paint() {
    var k = data();
    [].forEach.call(document.querySelectorAll('[data-k="geweest"]'), function (b) {
      var id = b.getAttribute('data-id'), on = !!k.geweest[id], t = on ? '✓ Ik heb hier gevist' : 'Ik heb hier gevist';
      if (b.closest('.sm-tile2')) { var m = Number(eigen(bord.tel, id)) || 0; t = on ? 'Hier gevist' + (m ? ' · jij en ' + m + (m === 1 ? ' lid' : ' leden') : '') : 'Ik heb hier gevist'; }
      if (b.textContent !== t) b.textContent = t;
      b.setAttribute('aria-pressed', on);
    });
    [].forEach.call(document.querySelectorAll('[data-tel]'), function (e) {
      var id = e.getAttribute('data-tel'), n = Number(eigen(bord.tel, id)) || 0;
      if (e.closest('.sm-tile2') && k.geweest[id]) n = 0; // staat dan al in de knop
      var t = n ? aantal(n) : '';
      if (e.textContent !== t) e.textContent = t;
      e.hidden = !n;
    });
    [].forEach.call(document.querySelectorAll('.sm-ksheet'), function (d) {
      var id = d.getAttribute('data-id'), box = d.querySelector('.sm-ktips'), mine = k.tips[id] || [], others = eigen(bord.tips, id) || {};
      var hier = wie(id), pb = d.querySelector('.sm-kwie'), w = water(id);
      if (pb && w) {
        var open = deelt(k) && !k.pauze, n = Number(eigen(bord.tel, id)) || 0, psig = JSON.stringify([open, n, hier]);
        if (pb._sig !== psig) {
          pb._sig = psig;
          pb.innerHTML = !n ? '' : open ? '<ul class="sm-kmensen">' + hier.map(function (v) { return persoon(v, w); }).join('') + '</ul>'
            : '<p>Wil je zien wie, en een vraag mailen? Zet kennis delen dan zelf ook aan.</p><button type="button" class="sm-k is-primary" data-k="' + (deelt(k) ? 'hervat' : 'aanzetten') + '">' + (deelt(k) ? 'Pauze uitzetten' : 'Ook meedoen') + '</button>';
        }
      }
      var seen = Object.keys(others).filter(function (t) { return Object.prototype.hasOwnProperty.call(TIPS, t); }).map(function (t) { return esc(TIPS[t]) + ' (' + Number(others[t]) + '×)'; });
      var sig = JSON.stringify([!!k.geweest[id], mine, seen]);
      if (box._sig === sig) return;
      box._sig = sig;
      var focus = box.contains(document.activeElement) ? document.activeElement.getAttribute('data-tip') : null;
      box.innerHTML = (seen.length ? '<p><b>Tips van leden:</b> ' + seen.join(' · ') + '</p>' : '') +
        (k.geweest[id] ? '<p>Wat viel je op? Je tips worden zonder naam getoond.</p><div class="sm-krow" role="group" aria-label="Jouw tips">' + Object.keys(TIPS).map(function (t) { return '<button type="button" class="sm-k" data-k="tip" data-tip="' + t + '" aria-pressed="' + (mine.indexOf(t) > -1) + '">' + (mine.indexOf(t) > -1 ? '✓ ' : '') + TIPS[t] + '</button>'; }).join('') + '</div>' : '');
      if (focus) { var f = box.querySelector('[data-tip="' + focus + '"]'); if (f) f.focus(); }
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-k]'); if (!b) return;
    var what = b.getAttribute('data-k'), k = data();
    if (what === 'geweest') toggleGeweest(b.getAttribute('data-id'));
    else if (what === 'hervat') zet({ pauze: false });
    else if (what === 'opnieuw') save(true);
    else if (what === 'aanzetten') optIn('Kennis delen', 'Zien wie hier gevist heeft kan als anderen jou ook mogen mailen.');
    else if (what === 'tip') {
      var id = b.closest('.sm-ksheet').getAttribute('data-id'), list = k.tips[id] || [], t = b.getAttribute('data-tip');
      k.tips[id] = list.indexOf(t) > -1 ? list.filter(function (x) { return x !== t; }) : list.concat(t);
      save();
    }
  });
  new MutationObserver(function () { if (X.state.waters.length) decorate(); }).observe(root, { childList: true, subtree: true });
  var loaded = false;
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
      // Even wachten: /bewaard herschikt de pop-up eerst.
      if (n.nodeType === 1 && n.classList.contains('sm-sheet')) setTimeout(function () { sheet(n); }, 0);
    }); });
  }).observe(document.body, { childList: true });
  function start() {
    if (gestart || !X.state.waters.length) return;
    gestart = true;
    herlaad();
  }
  new MutationObserver(start).observe(root, { childList: true, subtree: true });
  start();
  } catch (e) {
    console.error('[StekMatch] Kennis delen', e);
  }
})();

/*
 * Zoeken op naam vanuit de navigatiebalk (24-12-2026). Alleen voor leden met een actief plan.
 * Zoekt in alle actieve wateren, los van de voorkeuren; wat daarbuiten valt krijgt een label.
 */
(function () {
  try {
  var Z = window.SMZ, nav = document.querySelector('[data-nav-status]');
  if (!Z || !nav) return;
  var esc = Z.esc, MAX = 20;
  var LOEP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
  var HART = '<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20S4 15.5 3 10.5C2.3 7 4.5 4.5 7.5 4.5c2 0 3.6 1.2 4.5 2.8.9-1.600 2.500-2.800 4.500-2.800 3 0 5.200 2.500 4.500 6C20 15.500 12 20 12 20z"/></svg>';
  var member, trigger, box, input, list, status, wateren, laden;

  function betaald(m) { return (m.planConnections || []).some(function (p) { return p.active !== false && (p.status === 'ACTIVE' || p.status === 'TRIALING'); }); }
  function norm(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function buiten(w) {
    var g = Z.state.json.gebied, p = member.customFields || {};
    if (g && (g.modus === 'alleen' || g.modus === 'behalve')) {
      var in_ = (g.deps || []).map(String).indexOf(w.nr) > -1;
      return g.modus === 'alleen' ? !in_ : in_;
    }
    var max = parseFloat(p['max-km']);
    return p['geen-max-km'] !== 'ja' && w.km != null && !isNaN(max) && w.km > max;
  }

  function stijl() {
    var s = document.createElement('style');
    s.textContent =
      '.sm-zknop{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:0 0 44px;width:44px;height:44px;padding:0;border:0;border-radius:999px;background:transparent;color:inherit;cursor:pointer}' +
      '.sm-zknop:hover{background:rgba(48,45,40,.08)}' +
      '.nav__start>.sm-zknop{margin-left:auto;margin-right:4px}' +
      '.sm-zknop:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
      '.sm-z{position:fixed;inset:0;z-index:9998;background:rgba(15,13,11,.6);display:flex;justify-content:center;align-items:flex-start;padding:10vh 16px 16px}.sm-z[hidden]{display:none}' +
      '.sm-z *{box-sizing:border-box}' +
      '.sm-zin{width:100%;max-width:640px;max-height:80vh;display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:24px;background:#FAF6F1;color:#302D28;text-align:left}' +
      '.sm-zkop{display:flex;justify-content:space-between;align-items:center;gap:12px}.sm-zkop label{margin:0;font-size:20px;font-weight:800}' +
      '.sm-zin input{width:100%;min-height:48px;padding:10px 16px;border:1px solid #8A7F72;border-radius:999px;background:#fff;color:#302D28;font:inherit;font-size:16px}' +
      '.sm-zstatus{margin:0;font-size:14px;line-height:1.5;color:#4E4A43}.sm-zstatus a{color:#302D28;text-decoration:underline}' +
      '.sm-zlijst{list-style:none;margin:0;padding:0;overflow-y:auto;overscroll-behavior:contain}' +
      '.sm-zlijst li{display:flex;align-items:center;gap:8px;border-top:1px solid #E6E2DC}' +
      '.sm-zres{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding:12px 4px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
      '.sm-zres b{font-size:16px}.sm-zres small{font-size:13px;color:#4E4A43}.sm-zres em{font-style:normal;font-weight:700;color:#9A3110}' +
      '.sm-zicoon{flex:0 0 44px;height:44px;display:flex;align-items:center;justify-content:center;border:1px solid #8A7F72;border-radius:50%;background:transparent;color:#302D28;cursor:pointer;padding:0}' +
      '.sm-zicoon svg path{fill:none}.sm-zicoon[aria-pressed=true]{background:#BD3F12;border-color:#BD3F12;color:#fff}.sm-zicoon[aria-pressed=true] svg path{fill:currentColor}' +
      '.sm-zin input:focus-visible,.sm-zin button:focus-visible{outline:2px solid #302D28;outline-offset:-2px}' +
      '.sm-zicoon[aria-pressed=true]:focus-visible{outline-offset:2px}' +
      '@media (max-width:767px){.sm-z{padding:0}.sm-zin{max-width:none;max-height:none;height:100%;border-radius:0}}';
    document.head.appendChild(s);
  }

  function plaatsKnop() {
    var mobiel = window.matchMedia('(max-width: 991px)').matches;
    var doel = nav.querySelector(mobiel ? '.nav__start' : '.nav__end-inner');
    if (!doel) return;
    if (mobiel) return void doel.insertBefore(trigger, doel.querySelector('.nav__hamburger'));
    // Desktop: tussen Contact en de knop "Vind een stek", in het blok voor ingelogde leden.
    var leden = doel.querySelector('[data-ms-content="members"]');
    if (leden) leden.insertBefore(trigger, leden.querySelector(':scope > a'));
    else doel.appendChild(trigger);
  }

  function bouw() {
    box = document.createElement('div');
    box.className = 'sm-z'; box.hidden = true;
    box.setAttribute('data-lenis-prevent', '');
    box.innerHTML = '<div class="sm-zin" role="dialog" aria-modal="true" aria-labelledby="sm-zt">' +
      '<div class="sm-zkop"><label id="sm-zt" for="sm-zq">Water zoeken</label><button type="button" class="sm-zicoon" data-z="sluit" aria-label="Sluiten">✕</button></div>' +
      '<input id="sm-zq" type="search" placeholder="Naam of plaats" autocomplete="off" enterkeyhint="search">' +
      '<p class="sm-zstatus" role="status"></p><ul class="sm-zlijst"></ul></div>';
    document.body.appendChild(box);
    input = box.querySelector('input'); list = box.querySelector('ul'); status = box.querySelector('.sm-zstatus');
    var t;
    input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(zoek, 150); });
    box.addEventListener('click', klik);
    box.addEventListener('keydown', toets);
    // Sluit "Meer info", dan gaat de focus terug naar het resultaat.
    var terug;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) { if (n.classList && n.classList.contains('sm-sheet') && !box.hidden) terug = document.activeElement && box.contains(document.activeElement) ? document.activeElement : terug; });
        [].forEach.call(m.removedNodes, function (n) { if (n.classList && n.classList.contains('sm-sheet') && !box.hidden) (terug && box.contains(terug) ? terug : input).focus(); });
      });
    }).observe(document.body, { childList: true });
    box._onthoud = function (b) { terug = b; };
  }

  var oudeOverflow;
  function open() {
    if (!box) bouw();
    var html = document.documentElement;
    oudeOverflow = html.style.overflow; html.style.overflow = 'hidden';
    box.hidden = false; input.focus();
    if (member) return haal();
    // Geklikt voordat Memberstack antwoordde: eerst het lid afwachten (nodig voor de labels).
    status.textContent = 'Wateren ophalen…';
    klaar.then(function () { member = member || { customFields: {} }; if (box.isConnected) haal(); });
  }
  function sluit() {
    box.hidden = true; document.documentElement.style.overflow = oudeOverflow;
    trigger.focus();
  }

  // Op de swipe- en bewaardpagina laadt de app de ledengegevens zelf; daar wachten we op.
  function ledengegevens() {
    if (!Z.isApp) return Z.loadJSON();
    return new Promise(function (res, rej) {
      var n = 0, i = setInterval(function () {
        if (Z.state.waters.length) { clearInterval(i); res(); }
        else if (++n > 100) { clearInterval(i); rej(); }
      }, 100);
    });
  }
  function haal() {
    if (wateren) return zoek();
    if (laden) return;
    status.textContent = 'Wateren ophalen…';
    laden = ledengegevens().then(Z.wateren).then(function (w) { wateren = w; laden = null; zoek(); }, function () {
      laden = null;
      status.innerHTML = (navigator.onLine === false ? 'Je bent offline.' : 'De wateren konden niet worden geladen.') + ' <button type="button" class="sm-zres" data-z="opnieuw"><b>Opnieuw proberen</b></button>';
    });
  }

  function zoek() {
    if (!wateren) return;
    var q = norm(input.value), woorden = q.split(' ');
    if (q.length < 2) { list.innerHTML = ''; status.textContent = 'Typ minimaal 2 letters van de naam of plaats.'; return; }
    var hits = wateren.filter(function (w) {
      var t = norm(w.naam + ' ' + w.plaats + ' ' + w.dep);
      return woorden.every(function (x) { return t.indexOf(x) > -1; });
    });
    function rang(w) { var n = ' ' + norm(w.naam); return n.indexOf(' ' + q) > -1 ? 0 : woorden.every(function (x) { return n.indexOf(x) > -1; }) ? 1 : 2; }
    hits.sort(function (a, b) { return rang(a) - rang(b) || (a.km == null ? 1e9 : a.km) - (b.km == null ? 1e9 : b.km) || a.naam.localeCompare(b.naam); });
    if (!hits.length) {
      list.innerHTML = '';
      status.innerHTML = 'Niet gevonden. Dit water staat (nog) niet in StekMatch; dat zegt niets over of je er mag nachtvissen. <a href="mailto:info@stekmatch.nl?subject=' + encodeURIComponent('Water ontbreekt: ' + input.value.trim()) + '">Meld het water</a>';
      return;
    }
    status.textContent = hits.length > MAX ? hits.length + ' wateren gevonden, de eerste ' + MAX + ' staan hieronder. Typ verder om te verfijnen.' : hits.length + (hits.length === 1 ? ' water gevonden' : ' wateren gevonden');
    list.innerHTML = hits.slice(0, MAX).map(function (w) {
      var aan = Z.state.saved.indexOf(w.id) > -1;
      var meta = [esc(w.plaats), esc(w.dep) + ' (' + esc(w.nr) + ')', esc(Z.TYPE_LABEL[w.type] || w.type), w.km != null ? '≈ ' + Math.round(w.km) + ' km' : ''].filter(Boolean).join(' · ');
      return '<li><button type="button" class="sm-zres" data-act="more" data-id="' + esc(w.id) + '"><b>' + esc(w.naam) + '</b><small>' + meta + '</small>' +
        (buiten(w) ? '<small><em>Buiten je voorkeursgebied</em></small>' : '') + '</button>' +
        '<button type="button" class="sm-zicoon" data-z="bewaar" data-id="' + esc(w.id) + '" aria-pressed="' + aan + '" aria-label="' + esc(w.naam) + ' bewaren">' + HART + '</button></li>';
    }).join('');
  }

  function klik(e) {
    if (e.target === box) return sluit();
    var b = e.target.closest('button'); if (!b) return;
    var z = b.getAttribute('data-z'), id = b.getAttribute('data-id');
    if (z === 'sluit') sluit();
    else if (z === 'opnieuw') { input.focus(); haal(); }
    else if (z === 'bewaar') {
      var i = Z.state.saved.indexOf(id), was = i > -1;
      if (was) Z.state.saved.splice(i, 1); else Z.state.saved.push(id);
      b.setAttribute('aria-pressed', !was);
      Z.saveJSON(true).then(function () { Z.herteken(); }, function () {
        var j = Z.state.saved.indexOf(id);
        if (was && j < 0) Z.state.saved.push(id); else if (!was && j > -1) Z.state.saved.splice(j, 1);
        b.setAttribute('aria-pressed', was);
        status.textContent = 'Opslaan lukte niet. Probeer het opnieuw.';
      });
    } else if (id) {
      var w = wateren.filter(function (x) { return x.id === id; })[0];
      if (w) { box._onthoud(b); Z.openDetail(w); }
    }
  }

  function toets(e) {
    e.stopPropagation(); // pijltjes mogen niet de swipekaart bedienen
    if (e.key === 'Escape') { e.preventDefault(); return sluit(); }
    var res = [].slice.call(box.querySelectorAll('.sm-zlijst .sm-zres'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var i = res.indexOf(document.activeElement);
      if (e.target !== input && i < 0) return;
      e.preventDefault();
      var n = i + (e.key === 'ArrowDown' ? 1 : -1);
      if (n < 0) input.focus(); else if (res[n]) res[n].focus();
    } else if (e.key === 'Tab') {
      var f = [].slice.call(box.querySelectorAll('button,input,a[href]'));
      var eerste = f[0], laatste = f[f.length - 1];
      if (e.shiftKey && document.activeElement === eerste) { e.preventDefault(); laatste.focus(); }
      else if (!e.shiftKey && document.activeElement === laatste) { e.preventDefault(); eerste.focus(); }
    }
  }

  // De knop staat meteen in de balk als dit lid de vorige keer een actief plan had; anders sprong hij
  // er op elke pagina later in. De controle bij Memberstack loopt daarna en haalt hem zo nodig weg.
  var ONTHOUD = 'sm-zoeken', klaar;
  function onthoud(aan) { try { if (aan) localStorage.setItem(ONTHOUD, '1'); else localStorage.removeItem(ONTHOUD); } catch (e) {} }
  function eerder() { try { return localStorage.getItem(ONTHOUD) === '1'; } catch (e) { return false; } }
  function toon() {
    if (trigger) return;
    stijl();
    trigger = document.createElement('button');
    trigger.type = 'button'; trigger.className = 'sm-zknop';
    trigger.setAttribute('aria-label', 'Water zoeken'); trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.innerHTML = LOEP; trigger.title = 'Water zoeken';
    trigger.addEventListener('click', open);
    plaatsKnop();
    window.matchMedia('(max-width: 991px)').addEventListener('change', plaatsKnop);
  }

  klaar = Z.waitMs().then(function () { return window.$memberstackDom.getCurrentMember(); }).then(function (r) {
    member = r && r.data;
    var mag = !!member && betaald(member);
    onthoud(mag);
    if (!mag) { if (trigger) { trigger.remove(); if (box) box.remove(); } return; }
    Z.state.member = Z.state.member || member;
    toon();
  }).catch(function (e) { console.warn('[StekMatch] Zoeken niet gestart', e); });
  if (eerder()) toon();
  } catch (e) {
    console.error('[StekMatch] Zoeken in navigatiebalk', e);
  }
})();

/*
 * Mijn account (29-12-2026): eigen pagina /account in plaats van de Memberstack-popup.
 * Rendert in <main data-sm-account>. Op alle andere pagina's sturen de links "Mijn account" hierheen.
 */
(function () {
  try {
  var URL_ = '/account';
  // De links in de navigatie openden de popup; die gaan nu naar /account.
  [].forEach.call(document.querySelectorAll('a[data-ms-modal="profile"]'), function (a) {
    if (!a.closest('[data-sm-account]')) a.setAttribute('href', URL_);
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-ms-modal="profile"]');
    if (!a || a.closest('[data-sm-account]')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = URL_;
  }, true);

  var root = document.querySelector('[data-sm-account]'), Z = window.SMZ;
  if (!root || !Z) return;
  var esc = Z.esc, VERSIE_TOESTEMMING = 2;
  var member, kennis = {}, kennisFout = false;
  function ms() { return window.$memberstackDom; }

  var css = document.createElement('style');
  css.textContent =
    '.sm-acc{max-width:1168px;margin:0 auto;padding:48px 24px 96px;color:#FAF6F1;font-family:inherit}.sm-acc *{box-sizing:border-box}' +
    '.sm-acc [hidden],.sm-adlg [hidden]{display:none!important}' +
    '.sm-acc h1{margin:0;font-family:"Plus Jakarta Sans",sans-serif;font-size:40px;line-height:1.1;font-weight:800;letter-spacing:-.02em;color:#FAF6F1}' +
    '.sm-alay{display:flex;gap:80px;align-items:flex-start;justify-content:center}' +
    '.sm-anav{position:sticky;top:120px;flex:0 0 208px;display:flex;flex-direction:column;gap:4px}' +
    '.sm-anav a{display:block;padding:12px 16px;border-radius:999px;color:#D3C8BC;font-size:14px;font-weight:600;text-decoration:none}' +
    '.sm-anav a:hover{color:#FAF6F1;background:rgba(250,246,241,.06)}.sm-anav a[aria-current=true]{background:#2D2A26;color:#FAF6F1}' +
    '.sm-acol{flex:0 1 720px;min-width:0;display:flex;flex-direction:column;gap:24px}' +
    '.sm-acard{background:#262421;border:1px solid #4E4A43;border-radius:16px;padding:32px;display:flex;flex-direction:column;gap:20px;scroll-margin-top:120px}' +
    '.sm-acard h2{margin:0;font-size:22px;font-weight:800;color:#FAF6F1}' +
    '.sm-acard p,.sm-aalert p{margin:0;font-size:14px;line-height:1.55;color:#D3C8BC}' +
    '.sm-acard p.sm-ahelp{font-size:13px;color:#BDB6AC}' +
    '.sm-afield{display:flex;flex-direction:column;gap:8px}.sm-afield label{margin:0;font-size:14px;font-weight:600;color:#FAF6F1}' +
    '.sm-acc input[type=text],.sm-acc input[type=email]{width:100%;height:48px;margin:0;padding:0 16px;border-radius:12px;border:1px solid #8B857C;background:#1D1C1A;color:#FAF6F1;font:inherit;font-size:16px}' +
    '.sm-acc input[readonly]{color:#D3C8BC;border-color:#4E4A43}' +
    '.sm-arow{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.sm-arow.is-split{justify-content:space-between}' +
    '.sm-ab{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 20px;border-radius:999px;border:1px solid #8B857C;background:transparent;color:#FAF6F1;font:inherit;font-size:14px;font-weight:600;text-decoration:none;cursor:pointer}' +
    '.sm-ab:hover{background:rgba(250,246,241,.08);color:#FAF6F1}.sm-ab.is-primary{background:#BD3F12;border-color:#BD3F12;color:#fff}.sm-ab.is-primary:hover{background:#9E340E}' +
    '.sm-ab[aria-disabled=true],.sm-ab:disabled{opacity:.55;cursor:default}' +
    '.sm-al{display:inline-flex;align-items:center;min-height:24px;color:#FAF6F1;font-size:14px;text-decoration:underline;text-underline-offset:3px}.sm-al:hover{color:#FAF6F1}.sm-al.is-dim{color:#BDB6AC}' +
    '.sm-ahr{height:1px;background:#4E4A43;border:0;margin:0}' +
    '.sm-aswitch{display:flex;justify-content:space-between;align-items:center;gap:16px}.sm-aswitch b{display:block;font-size:16px;color:#FAF6F1;margin-bottom:4px}' +
    '.sm-atog{flex:0 0 48px;width:48px;height:28px;padding:0;border:0;border-radius:999px;background:#6A655D;position:relative;cursor:pointer}' +
    '.sm-atog:after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#FAF6F1;transition:left .15s}' +
    '.sm-atog[aria-checked=true]{background:#BD3F12}.sm-atog[aria-checked=true]:after{left:23px}.sm-atog:disabled{opacity:.55;cursor:default}' +
    '.sm-atog:before{content:"";position:absolute;inset:-8px}' +
    '.sm-astat{font-size:14px;font-weight:600;min-height:0}.sm-astat:empty{display:none}.sm-astat.is-ok{color:#7FC08A}.sm-astat.is-err{color:#FF9A7A}' +
    '.sm-aalert{border:1px solid #FF9A7A;border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px;align-items:flex-start;background:#262421}' +
    '.sm-aalert b{color:#FAF6F1}' +
    '.sm-acc a:focus-visible,.sm-acc button:focus-visible,.sm-acc input:focus-visible{outline:2px solid #FAF6F1;outline-offset:2px}' +
    '.sm-askel{height:180px;border-radius:16px;background:#262421;animation:sm-ap 1.2s ease-in-out infinite alternate}@keyframes sm-ap{to{opacity:.5}}' +
    '@media (prefers-reduced-motion:reduce){.sm-askel{animation:none}}' +
    '.sm-adlg{box-sizing:border-box;border:0;border-radius:24px;padding:24px;width:min(440px,calc(100vw - 24px));max-height:92vh;background:#FAF6F1;color:#302D28;font-family:inherit}' +
    '.sm-adlg::backdrop{background:rgba(15,13,11,.6)}.sm-adlg form{display:flex;flex-direction:column;gap:16px;margin:0}' +
    '.sm-adlg h2{margin:0;font-size:22px;font-weight:800;color:#302D28}.sm-adlg p{margin:0;font-size:14px;line-height:1.5}' +
    '.sm-adlg label{display:flex;flex-direction:column;gap:6px;margin:0;font-size:14px;font-weight:600}' +
    '.sm-adlg input{height:48px;box-sizing:border-box;padding:0 14px;border-radius:12px;border:1px solid #8A7F72;background:#fff;color:#302D28;font:inherit;font-size:16px}' +
    '.sm-adlg .sm-ab{color:#302D28}.sm-adlg .sm-ab.is-primary{color:#fff}.sm-adlg .sm-ab:hover{background:rgba(48,45,40,.08)}.sm-adlg .sm-ab.is-primary:hover{background:#9E340E}' +
    '.sm-adlg input:focus-visible,.sm-adlg button:focus-visible{outline:2px solid #302D28;outline-offset:2px}' +
    '.sm-adlg .sm-afout{font-weight:700;color:#9A3110}.sm-adlg .sm-afout:empty{display:none}' +
    '@media (max-width:899px){.sm-anav{display:none}.sm-acc{padding:32px 16px 64px}.sm-acc h1{font-size:32px}.sm-acard{padding:20px}}';
  document.head.appendChild(css);

  function wrap(inner) { root.innerHTML = '<div class="sm-acc"><div class="sm-alay">' + inner + '</div></div>'; }
  wrap('<div class="sm-acol" aria-busy="true"><h1>Mijn account</h1><div class="sm-askel"></div><div class="sm-askel"></div></div>');

  function velden() { return (member && member.customFields) || {}; }
  function voornaam() { return String(velden()['first-name'] || '').trim(); }
  function naam() { return [voornaam(), String(velden()['last-name'] || '').trim()].filter(Boolean).join(' '); }
  function deelt() { return kennis.delen === true && kennis.delenVersie === VERSIE_TOESTEMMING && !kennis.pauze; }
  function heeftGoogle() { return ((member.auth || {}).providers || []).some(function (p) { return p.provider === 'google'; }); }
  function heeftWachtwoord() { return (member.auth || {}).hasPassword !== false; }
  function verbinding() {
    var l = member.planConnections || [];
    return l.filter(function (p) { return p.active !== false && (p.status === 'ACTIVE' || p.status === 'TRIALING'); })[0] || l[0];
  }
  function mislukt() {
    return (member.planConnections || []).some(function (p) { return /PAST_DUE|UNPAID|REQUIRES_PAYMENT/i.test(p.status + ' ' + ((p.payment || {}).status || '')); });
  }
  function datum(t) { if (!t) return ''; var d = new Date(t < 1e12 ? t * 1000 : t); return isNaN(d) ? '' : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function status(id, soort, tekst) { var e = root.querySelector('#' + id); if (e) { e.className = 'sm-astat' + (soort ? ' is-' + soort : ''); e.textContent = tekst || ''; } }

  function abonnement() {
    var c = verbinding(), p = (c && c.payment) || null, actief = c && c.active !== false && (c.status === 'ACTIVE' || c.status === 'TRIALING');
    var bedrag = p && p.amount ? new Intl.NumberFormat('nl-NL', { style: 'currency', currency: String(p.currency || 'eur').toUpperCase() }).format(p.amount) : '';
    var loopt = p && (p.cancelAtDate ? 'Loopt tot ' + datum(p.cancelAtDate) : p.nextBillingDate ? 'Verlengt op ' + datum(p.nextBillingDate) : '');
    var regel = actief ? ['Lidmaatschap', bedrag + (bedrag && p.nextBillingDate ? ' per jaar' : ''), 'Actief'].filter(Boolean).join(' · ') : 'Je hebt geen actief lidmaatschap.';
    var doorlopend = !!(p && p.nextBillingDate);
    return '<section class="sm-acard" id="abonnement" aria-labelledby="sm-h-abo"><h2 id="sm-h-abo">Abonnement</h2>' +
      '<p><b style="color:#FAF6F1;font-size:16px">' + esc(regel) + '</b>' + (loopt ? '<br>' + esc(loopt) : '') + '</p>' +
      (actief ? '<p>' + (doorlopend ? 'Facturen, betaalgegevens en opzeggen regel je in het beveiligde portaal van Stripe.' : 'Facturen en betaalgegevens vind je in het beveiligde portaal van Stripe.') + '</p>' : '') +
      '<div class="sm-arow is-split">' + (member.stripeCustomerId
        ? '<button type="button" class="sm-ab" data-a="portaal">' + (doorlopend ? 'Beheren of opzeggen' : 'Facturen bekijken') + ' <span aria-hidden="true">↗</span></button>'
        : actief ? '<span></span>' : '<a class="sm-ab is-primary" href="/abonnement">Abonnement afronden</a>') +
      '<a class="sm-al" href="/herroepen">Overeenkomst herroepen</a></div><p class="sm-astat" id="sm-s-abo" role="status"></p></section>';
  }

  function render() {
    var g = heeftGoogle(), ww = heeftWachtwoord();
    var nav = [['profiel', 'Profiel en delen'], ['inloggen', 'Inloggen'], ['abonnement', 'Abonnement'], ['voorkeuren', 'Zoekvoorkeuren']];
    wrap('<nav class="sm-anav" aria-label="Onderdelen van je account">' + nav.map(function (n, i) { return '<a href="#' + n[0] + '"' + (i ? '' : ' aria-current="true"') + '>' + n[1] + '</a>'; }).join('') + '</nav>' +
      '<div class="sm-acol"><h1>Mijn account</h1>' +
      '<div class="sm-aalert" data-offline role="status" hidden><p><b>Je bent offline.</b> Wijzigen kan weer zodra je verbinding hebt.</p></div>' +
      (mislukt() ? '<div class="sm-aalert"><p><b>⚠ Je laatste betaling is niet gelukt.</b></p><button type="button" class="sm-ab is-primary" data-a="portaal">Betaalgegevens bijwerken</button></div>' : '') +
      '<section class="sm-acard" id="profiel" aria-labelledby="sm-h-pro"><h2 id="sm-h-pro">Profiel en delen</h2>' +
      '<form data-f="naam" class="sm-afield" novalidate><label for="sm-naam">Naam</label><input id="sm-naam" type="text" autocomplete="name" maxlength="80" aria-describedby="sm-naam-help" value="' + esc(naam()) + '">' +
      '<p class="sm-ahelp" id="sm-naam-help">Voor de begroeting. Andere leden zien alleen je eerste naam als je delen aanzet.</p>' +
      '<div class="sm-arow"><button type="submit" class="sm-ab" data-net>Naam opslaan</button><span class="sm-astat" id="sm-s-naam" role="status"></span></div></form>' +
      '<hr class="sm-ahr"><div class="sm-aswitch"><div><b id="sm-del-t">Andere leden mogen mij mailen</b><p class="sm-ahelp" id="sm-del-d">Ze zien je voornaam en e-mailadres, alleen bij wateren met “Ik heb hier gevist”.</p></div>' +
      '<button type="button" role="switch" class="sm-atog" data-a="delen" data-net aria-checked="' + deelt() + '" aria-labelledby="sm-del-t" aria-describedby="sm-del-d"' + (kennisFout ? ' disabled' : '') + '></button></div>' +
      '<p class="sm-astat' + (kennisFout ? ' is-err' : '') + '" id="sm-s-del" role="status">' + (kennisFout ? '⚠ Je deelinstelling kon niet worden geladen. Vernieuw de pagina.' : '') + '</p></section>' +
      '<section class="sm-acard" id="inloggen" aria-labelledby="sm-h-in"><h2 id="sm-h-in">Inloggen</h2>' +
      '<div class="sm-afield"><label for="sm-mail">E-mailadres</label><input id="sm-mail" type="email" readonly value="' + esc((member.auth || {}).email || '') + '"></div>' +
      (ww ? '' : '<p>Je logt in met Google en hebt nog geen wachtwoord voor StekMatch.</p>') +
      '<div class="sm-arow"><button type="button" class="sm-ab" data-a="mail" data-net>E-mailadres wijzigen</button><button type="button" class="sm-ab" data-a="ww" data-net>' + (ww ? 'Wachtwoord wijzigen' : 'Wachtwoord instellen') + '</button></div>' +
      '<hr class="sm-ahr"><div class="sm-arow is-split"><p><b style="color:#FAF6F1;font-size:16px">Google</b><br>' + (g ? 'Gekoppeld' : 'Niet gekoppeld') + '</p>' +
      (g ? (ww ? '<button type="button" class="sm-ab" data-a="ontkoppel" data-net>Ontkoppelen</button>' : '') : '<button type="button" class="sm-ab" data-a="koppel" data-net>Koppelen</button>') + '</div>' +
      '<p class="sm-astat" id="sm-s-in" role="status"></p></section>' +
      abonnement() +
      '<section class="sm-acard" id="voorkeuren" aria-labelledby="sm-h-vk"><h2 id="sm-h-vk">Zoekvoorkeuren</h2><p>Woonplaats, gebied en nachtvissen. Deze bepalen welke wateren je te zien krijgt.</p><div class="sm-arow"><a class="sm-ab" href="/onboarding">Voorkeuren aanpassen</a></div></section>' +
      '<div class="sm-arow is-split"><button type="button" class="sm-ab" data-a="uit">Uitloggen</button><a class="sm-al is-dim" href="/contact">Account verwijderen? Neem contact op</a></div></div>');
    online();
  }

  function online() {
    var off = navigator.onLine === false, b = root.querySelector('[data-offline]');
    if (b) b.hidden = !off;
    [].forEach.call(root.querySelectorAll('[data-net]'), function (x) { x.disabled = off || (kennisFout && x.getAttribute('data-a') === 'delen'); });
  }
  window.addEventListener('online', online); window.addEventListener('offline', online);

  // Alleen "kennis" schrijven, zodat bewaarde wateren uit een ander tabblad niet worden teruggezet.
  function zetDelen(aan) {
    return ms().getMemberJSON().then(function (r) {
      var j = (r && r.data) || {};
      j.kennis = Object.assign({}, j.kennis, { delen: aan, gevraagd: true }, aan ? { pauze: false, delenVersie: VERSIE_TOESTEMMING, delenSinds: new Date().toISOString() } : {});
      return ms().updateMemberJSON({ json: j }).then(function () { kennis = j.kennis; });
    });
  }

  function dialoog(titel, velden_, knop, verstuur) {
    var last = document.activeElement, d = document.createElement('dialog');
    d.className = 'sm-adlg'; d.setAttribute('aria-labelledby', 'sm-adt'); d.setAttribute('data-lenis-prevent', '');
    d.innerHTML = '<form novalidate><h2 id="sm-adt">' + titel + '</h2>' + velden_ + '<p class="sm-afout" role="alert"></p>' +
      '<div class="sm-arow"><button type="submit" class="sm-ab is-primary">' + knop + '</button><button type="button" class="sm-ab" data-x>Annuleren</button></div></form>';
    document.body.appendChild(d);
    d.addEventListener('keydown', function (e) { e.stopPropagation(); });
    d.addEventListener('close', function () { d.remove(); if (last && document.contains(last)) last.focus(); });
    d.querySelector('[data-x]').addEventListener('click', function () { d.close(); });
    var bezig = false;
    d.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); if (bezig) return;
      var fout = d.querySelector('.sm-afout'), b = d.querySelector('[type=submit]');
      var leeg = [].filter.call(d.querySelectorAll('input'), function (i) { i.removeAttribute('aria-invalid'); return !i.value || !i.checkValidity() || (i.minLength > 0 && i.value.length < i.minLength); })[0];
      if (leeg) { leeg.setAttribute('aria-invalid', 'true'); fout.textContent = leeg.type === 'email' ? 'Vul een geldig e-mailadres in.' : leeg.minLength > 0 ? 'Kies een wachtwoord van minstens 8 tekens.' : 'Vul alle velden in.'; leeg.focus(); return; }
      bezig = true; b.setAttribute('aria-disabled', 'true'); b.textContent = 'Opslaan…'; fout.textContent = '';
      verstuur(d).then(function () { d.close(); }, function (err) {
        bezig = false; b.removeAttribute('aria-disabled'); b.textContent = knop;
        var c = String((err && (err.code + ' ' + err.message)) || '');
        fout.textContent = /already|in.use|exists|taken/i.test(c) ? 'Dit e-mailadres is al in gebruik.' : /(old|invalid|incorrect|wrong).{0,12}password|invalid-credentials/i.test(c) ? 'Je huidige wachtwoord klopt niet.' : 'Wijzigen lukte niet. Controleer je gegevens en probeer het opnieuw.';
      });
    });
    d.showModal();
  }
  function ververs() { return ms().getCurrentMember().then(function (r) { if (r && r.data) member = r.data; }); }
  function na(tekst) { return ververs().catch(function () {}).then(function () { render(); status('sm-s-in', 'ok', tekst); }); }

  root.addEventListener('submit', function (e) {
    if (e.target.getAttribute('data-f') !== 'naam') return;
    e.preventDefault();
    var veld = root.querySelector('#sm-naam'), v = veld.value.trim().replace(/\s+/g, ' ');
    veld.removeAttribute('aria-invalid');
    if (!v) { veld.setAttribute('aria-invalid', 'true'); status('sm-s-naam', 'err', '⚠ Vul je naam in.'); veld.focus(); return; }
    var i = v.indexOf(' '), velden_ = { 'first-name': i < 0 ? v : v.slice(0, i), 'last-name': i < 0 ? '' : v.slice(i + 1) };
    status('sm-s-naam', '', 'Opslaan…');
    ms().updateMember({ customFields: velden_ }).then(function () {
      member.customFields = Object.assign({}, member.customFields, velden_);
      status('sm-s-naam', 'ok', '✓ Opgeslagen');
    }, function () { status('sm-s-naam', 'err', '⚠ Opslaan lukte niet. Probeer het opnieuw.'); });
  });

  root.addEventListener('click', function (e) {
    var anker = e.target.closest('.sm-anav a');
    if (anker) { [].forEach.call(root.querySelectorAll('.sm-anav a'), function (a) { if (a === anker) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); return; }
    var b = e.target.closest('[data-a]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    var a = b.getAttribute('data-a');
    if (a === 'delen') {
      var aan = b.getAttribute('aria-checked') !== 'true';
      if (aan && !voornaam()) { status('sm-s-del', 'err', '⚠ Vul eerst je naam in en sla die op. Daarna kun je delen aanzetten.'); root.querySelector('#sm-naam').focus(); return; }
      b.setAttribute('aria-disabled', 'true'); status('sm-s-del', '', 'Opslaan…');
      zetDelen(aan).then(function () {
        b.setAttribute('aria-checked', String(aan)); b.removeAttribute('aria-disabled'); status('sm-s-del', 'ok', '✓ Opgeslagen');
      }, function () {
        b.removeAttribute('aria-disabled'); status('sm-s-del', 'err', '⚠ Opslaan lukte niet. Delen staat nog ' + (aan ? 'uit' : 'aan') + '. Probeer het opnieuw.');
      });
    } else if (a === 'portaal') {
      b.setAttribute('aria-disabled', 'true');
      ms().launchStripeCustomerPortal({ returnUrl: location.href }).catch(function () { b.removeAttribute('aria-disabled'); status('sm-s-abo', 'err', '⚠ Het portaal openen lukte niet. Probeer het opnieuw.'); });
    } else if (a === 'uit') {
      ms().logout().then(function () { location.href = '/'; });
    } else if (a === 'koppel' || a === 'ontkoppel') {
      status('sm-s-in', '', a === 'koppel' ? 'Verder in het venster van Google…' : 'Opslaan…');
      (a === 'koppel' ? ms().connectProvider({ provider: 'google' }) : ms().disconnectProvider({ provider: 'google' }))
        .then(function () { return na('✓ Opgeslagen'); }, function () { status('sm-s-in', 'err', '⚠ Dat lukte niet. Probeer het opnieuw.'); });
    } else if (a === 'mail') {
      dialoog('E-mailadres wijzigen', '<label>Nieuw e-mailadres<input type="email" name="email" autocomplete="email" required></label>', 'Opslaan', function (d) {
        return ms().updateMemberAuth({ email: d.querySelector('[name=email]').value.trim() }).then(function () { return na('✓ E-mailadres gewijzigd. Vraagt de mail om bevestiging, klik dan op de link.'); });
      });
    } else if (a === 'ww') {
      var heeft = heeftWachtwoord();
      dialoog(heeft ? 'Wachtwoord wijzigen' : 'Wachtwoord instellen',
        (heeft ? '<label>Huidig wachtwoord<input type="password" name="oud" autocomplete="current-password" required></label>' : '') +
        '<label>Nieuw wachtwoord (minstens 8 tekens)<input type="password" name="nieuw" autocomplete="new-password" minlength="8" required></label>', 'Opslaan', function (d) {
          var nieuw = d.querySelector('[name=nieuw]').value;
          var p = heeft ? ms().updateMemberAuth({ oldPassword: d.querySelector('[name=oud]').value, newPassword: nieuw }) : ms().setPassword({ password: nieuw });
          return p.then(function () { return na('✓ Wachtwoord opgeslagen'); });
        });
    }
  });

  function uitgelogd() {
    wrap('<div class="sm-acol"><h1>Mijn account</h1><section class="sm-acard"><p>Log in om je account te bekijken.</p><div class="sm-arow"><button type="button" class="sm-ab is-primary" data-login>Inloggen</button></div></section></div>');
    root.querySelector('[data-login]').addEventListener('click', function () {
      ms().openModal('LOGIN').then(function (r) { if (r && r.data) location.reload(); });
    });
  }
  function laadFout() {
    wrap('<div class="sm-acol"><h1>Mijn account</h1><div class="sm-aalert" role="alert"><p><b>Je gegevens konden niet worden geladen.</b> Controleer je verbinding en probeer het opnieuw.</p><button type="button" class="sm-ab" data-opnieuw>Opnieuw proberen</button></div></div>');
    root.querySelector('[data-opnieuw]').addEventListener('click', function () { location.reload(); });
  }
  var traag = setTimeout(laadFout, 12000);
  Z.waitMs().then(function () { return ms().getCurrentMember(); }).then(function (r) {
    member = r && r.data;
    if (!member) { clearTimeout(traag); return uitgelogd(); }
    return ms().getMemberJSON().then(function (j) { kennis = ((j && j.data) || {}).kennis || {}; }, function () { kennisFout = true; })
      .then(function () {
        clearTimeout(traag); render();
        var doel = location.hash && root.querySelector('.sm-acard' + (/^#[a-z]+$/.test(location.hash) ? location.hash : '#none'));
        if (doel) doel.scrollIntoView();
      });
  }).catch(function () { clearTimeout(traag); laadFout(); });
  } catch (e) {
    console.error('[StekMatch] Mijn account', e);
  }
})();
