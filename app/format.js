// Number and money formatting for NusaStat, in Indonesian conventions.

const ID = 'id-ID';

/** 284.9 -> "284,9"; 1234567 -> "1.234.567". */
export function fmtNum(value, decimals = 0) {
  return Number(value).toLocaleString(ID, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** A percent with one decimal and a comma decimal separator: 4.76 -> "4,8%". */
export function fmtPct(value, decimals = 1) {
  return `${fmtNum(value, decimals)}%`;
}

/** A signed change: +0.4 -> "+0,4 poin"; suffix may be e.g. " jt" for people. */
export function fmtChange(value, decimals = 1, suffix = ' poin') {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${fmtNum(Math.abs(value), decimals)}${suffix}`;
}

/** Short money: Rp22.450 trillion -> "Rp22.450 T" (IDR) or "$1,38 T" (USD). */
export function fmtMoneyIdr(trillion, currency, rate) {
  if (currency === 'USD') {
    const billions = (trillion * 1e12) / rate / 1e9;
    if (billions >= 1000) return `$${fmtNum(billions / 1000, 2)} T`;
    return `$${fmtNum(billions, billions >= 100 ? 0 : 1)} M`;
  }
  return `Rp${fmtNum(trillion, 0)} T`;
}

/** Money per person: Rp78,8 million -> "Rp78,8 jt" (IDR) or "$4.833" (USD). */
export function fmtPerCapita(million, currency, rate) {
  if (currency === 'USD') return `$${fmtNum((million * 1e6) / rate, 0)}`;
  return `Rp${fmtNum(million, 1)} jt`;
}

/** Monthly wage: 5396761 -> "Rp5.396.761" (IDR) or "$331" (USD). */
export function fmtWage(rupiah, currency, rate) {
  if (currency === 'USD') return `$${fmtNum(rupiah / rate, 0)}`;
  return `Rp${fmtNum(rupiah, 0)}`;
}

/** Population in millions: 50.02 -> "50,0 jt". */
export function fmtPop(millions) {
  return `${fmtNum(millions, 1)} jt`;
}

/** Compact axis label for millions: 280 -> "280 jt". */
export function fmtAxisMillions(value) {
  return `${fmtNum(value, 0)} jt`;
}

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
