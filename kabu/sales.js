'use strict';

const KABU_PRICE = 11n;

function formatCount(count) {
  return BigInt(count).toLocaleString('ja-JP');
}

function formatSales(count) {
  return (BigInt(count) * KABU_PRICE).toLocaleString('ja-JP');
}
