/* Filka – základ pro datové soubory. Neměňte. Každý další soubor volá Filka.pridej(druh, data). */
window.Filka = {
  d: {},
  pridej(druh, data) {
    if (Array.isArray(data)) (this.d[druh] = this.d[druh] || []).push(...data);
    else this.d[druh] = Object.assign(this.d[druh] || {}, data);
  }
};
