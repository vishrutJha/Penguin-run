import https from 'https';

const options = {
  hostname: 'html.duckduckgo.com',
  path: '/html/?q=site:github.com+acacheung+penguin',
  method: 'GET',
  headers: {
    'User-Agent': 'Mozilla/5.0'
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(data);
  });
});

req.end();
