(() => {
  'use strict';

  const symbols = {
    HKD:'HK$', TWD:'NT$', USD:'US$', CNY:'CN¥', AUD:'A$', JPY:'JP¥',
    MOP:'MOP ', SGD:'S$', EUR:'€', GBP:'£', CAD:'CA$', NZD:'NZ$',
    KRW:'₩', PHP:'₱', THB:'฿', MYR:'MYR ', VND:'₫',
  };
  const codes = Object.keys(symbols);
  const aliases = new Map(Object.entries(symbols).map(([code, symbol]) => [symbol.trim(),code]));
  aliases.set('RMB','CNY');
  aliases.set('NTD','TWD');
  aliases.set('¥','JPY');
  aliases.set('$','USD');
  const supported = new Set([...codes,...(Intl.supportedValuesOf?.('currency') || [])]);
  const sign = /(?:HK|NT|US|NZ|CA|A|S)?\$|(?:JP|CN)?¥|[€£₩₱฿₫]/i;
  const codePattern = '\\b(?:'+codes.join('|')+')\\b';
  const amountPattern = '\\d[\\d,.]*(?:[KMB])?';
  const inlineAmount = new RegExp('((?:'+sign.source+'|'+codePattern+')\\s*'+amountPattern+
    '|'+amountPattern+'\\s*'+codePattern+')','gi');

  // The player data contains both prefixed symbols and suffixed ISO codes, including 5.5K HKD.
  function parse(raw, fallback = 'HKD') {
    const text = String(raw ?? '').normalize('NFKC').trim().toUpperCase();
    const token = text.match(sign)?.[0] || text.match(/[A-Z]{3}/)?.[0];
    const currency = aliases.get(token) || (supported.has(token) ? token : fallback);
    const match = text.replaceAll(',','').match(/(\d+)(?:\.(\d+))?(?:\s*([KMB])(?![A-Z]))?/);
    if (!match) return {amount:'', currency};
    const [,whole,fraction = '',suffix] = match;
    const places = {K:3,M:6,B:9}[suffix] || 0;
    const digits = (whole + fraction.slice(0,places).padEnd(places,'0')).replace(/^0+(?=\d)/,'');
    const remainder = fraction.slice(places).replace(/0+$/,'');
    const amount = remainder ? digits+'.'+remainder : digits;
    return {amount, currency};
  }

  function pair(raw, separator, fallback) {
    const [first, second] = String(raw || '').split(separator);
    const currency = parse(raw,fallback).currency;
    return {currency, low:parse(first,currency).amount, high:parse(second,currency).amount};
  }

  function format(amount, currency) {
    if (!amount) return '';
    const [digits, fraction] = amount.replace(/^0+(?=\d)/,'').split('.');
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g,',') + (fraction ? '.'+fraction : '');
    return (symbols[currency] || currency+' ')+grouped;
  }

  window.RiverMoney = {codes, parse, pair, format, inlineAmount};
})();
