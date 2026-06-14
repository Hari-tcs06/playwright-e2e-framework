const https = require('https');
https.get('https://testwithease.blogspot.com/2025/09/automation-playground.html', res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log(data.slice(0, 4000));
  });
}).on('error', e => console.error(e));
