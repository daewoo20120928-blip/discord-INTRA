const fs = require('fs');

// 1. public/index.html 에서 캠/방송 링크 입력칸 제거
let html = fs.readFileSync('public/index.html', 'utf8');
html = html.replace(
  /\s*<div>\s*<label[^>]*>캠\/방송 링크 \(URL\) \*<\/label>\s*<input id="clockout-url"[^>]*>\s*<\/div>/,
  ''
);
fs.writeFileSync('public/index.html', html, 'utf8');
console.log('Updated: public/index.html');

// 2. public/app.js 에서 clockout-url 참조 제거
let appJs = fs.readFileSync('public/app.js', 'utf8');
appJs = appJs.replace(/\s*document\.getElementById\('clockout-url'\)\.value = '';/g, '');
appJs = appJs.replace(/\s*streamUrl: document\.getElementById\('clockout-url'\)\.value\.trim\(\),/g, '');
fs.writeFileSync('public/app.js', appJs, 'utf8');
console.log('Updated: public/app.js');

// 3. src/web/routes/attendance.ts 에서 streamUrl 필수 제거
let attTs = fs.readFileSync('src/web/routes/attendance.ts', 'utf8');
attTs = attTs.replace(
  /streamUrl:\s*z[\s\S]*?\.refine\(isValidHttpUrl,[^)]+\),/,
  `streamUrl: z
    .string()
    .trim()
    .optional()
    .nullable()
    .default('')
    .refine((v) => !v || isValidHttpUrl(v), '올바른 URL(http:// 또는 https://)을 입력해 주세요.'),`
);
attTs = attTs.replace(
  'streamUrl: parsed.data.streamUrl,',
  'streamUrl: parsed.data.streamUrl || null,'
);
attTs = attTs.replace(
  "{ name: '방송 링크', value: parsed.data.streamUrl, inline: false },",
  "...(parsed.data.streamUrl ? [{ name: '방송 링크', value: parsed.data.streamUrl, inline: false }] : []),"
);
fs.writeFileSync('src/web/routes/attendance.ts', attTs, 'utf8');
console.log('Updated: src/web/routes/attendance.ts');

// 4. src/bot/commands.ts (/퇴근 명령어도 수익금만 필수, 링크는 선택으로 변경)
let cmdTs = fs.readFileSync('src/bot/commands.ts', 'utf8');
cmdTs = cmdTs.replace(
  /new SlashCommandBuilder\(\)\s*\.setName\('퇴근'\)[\s\S]*?\.addStringOption\(\(opt\) =>\s*opt\.setName\('메모'\)[^)]+\)\s*\),/,
  `new SlashCommandBuilder()
    .setName('퇴근')
    .setDescription('수익금을 입력하여 퇴근 처리합니다.')
    .addIntegerOption((opt) =>
      opt.setName('수익금').setDescription('당일 수익금 (원 단위 숫자)').setRequired(true).setMinValue(0)
    )
    .addStringOption((opt) =>
      opt.setName('메모').setDescription('퇴근 메모 (선택)').setRequired(false).setMaxLength(500)
    )
    .addStringOption((opt) =>
      opt.setName('링크').setDescription('캠/방송 방 URL (선택)').setRequired(false)
    ),`
);
fs.writeFileSync('src/bot/commands.ts', cmdTs, 'utf8');
console.log('Updated: src/bot/commands.ts');

// 5. src/bot/client.ts (/퇴근 처리 시 링크 선택 처리)
let clientTs = fs.readFileSync('src/bot/client.ts', 'utf8');
clientTs = clientTs.replace(
  "const streamUrl = interaction.options.getString('링크', true).trim();",
  "const streamUrl = interaction.options.getString('링크')?.trim() || null;"
);
clientTs = clientTs.replace(
  'if (!isValidHttpUrl(streamUrl)) {',
  'if (streamUrl && !isValidHttpUrl(streamUrl)) {'
);
clientTs = clientTs.replace(
  "{ name: '링크', value: streamUrl, inline: false },",
  "...(streamUrl ? [{ name: '링크', value: streamUrl, inline: false }] : []),"
);
fs.writeFileSync('src/bot/client.ts', clientTs, 'utf8');
console.log('Updated: src/bot/client.ts');

console.log('DONE!');