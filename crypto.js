#!/usr/bin/env node

// crypto - Crypto price tracker
// Usage: crypto [coin]

const https = require('https');

const coins = {
  btc: 'bitcoin',
  eth: 'ethereum',
  sol: 'solana',
  doge: 'dogecoin',
  xrp: 'ripple'
};

function fetchPrices() {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.coingecko.com',
      path: '/api/v3/simple/price?ids=bitcoin,ethereum,solana,dogecoin,ripple&vs_currencies=usd&include_24hr_change=true',
      method: 'GET',
      headers: { 'User-Agent': 'crypto-cli' }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function main() {
  const coin = process.argv[2]?.toLowerCase();
  
  try {
    const prices = await fetchPrices();
    
    if (coin && coins[coin]) {
      const id = coins[coin];
      const p = prices[id];
      if (p) {
        const change = p.usd_24h_change.toFixed(2);
        const arrow = change >= 0 ? '📈' : '📉';
        console.log(`\n${coin.toUpperCase()}: $${p.usd.toLocaleString()} (${arrow} ${change}%)\n`);
      }
    } else {
      console.log('\n💰 Crypto Prices\n');
      for (const [sym, id] of Object.entries(coins)) {
        const p = prices[id];
        if (p) {
          const change = p.usd_24h_change.toFixed(2);
          const arrow = change >= 0 ? '📈' : '📉';
          console.log(`  ${sym.toUpperCase()} $${p.usd.toLocaleString()} (${arrow} ${change}%)`);
        }
      }
      console.log('');
    }
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();