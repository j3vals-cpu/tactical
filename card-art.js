// Original card characters for the TAC card pack. Hand-built SVG, sticker style.
// Species take colours (main, dark, light); team characters are fixed designs.
(() => {
const O = "#1b1a26"; // outline
const S = (w = 5) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx = 100, w = 64) => `<ellipse cx="${cx}" cy="182" rx="${w}" ry="9" fill="#000" opacity=".22"/>`;
const eye = (x, y, r = 9, look = 2) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="${O}"/><circle cx="${x + look}" cy="${y - r * .45}" r="${r * .34}" fill="#fff"/><circle cx="${x - r * .25}" cy="${y + r * .4}" r="${r * .15}" fill="#fff" opacity=".8"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="4.5" fill="#ff6f86" opacity=".55"/>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}</svg>`;

const duck = (c, d, l) => `${shadow(100, 66)}
<path d="M44 116 C30 104 30 92 40 86 C44 100 50 106 60 108Z" fill="${c}" ${S()}/>
<path d="M40 122 C40 92 70 86 98 94 C118 100 132 98 142 90 C164 96 170 124 160 144 C148 168 70 174 48 154 C40 146 38 134 40 122Z" fill="${c}" ${S()}/>
<path d="M54 150 C80 164 132 162 152 146" fill="none" stroke="${d}" stroke-width="7" opacity=".55" stroke-linecap="round"/>
<path d="M68 122 C78 104 110 106 118 124 C106 140 80 142 68 122Z" fill="${d}" ${S(4)}/>
<path d="M80 120 C88 114 100 114 106 120" fill="none" stroke="${l}" stroke-width="4" stroke-linecap="round"/>
<circle cx="128" cy="70" r="34" fill="${c}" ${S()}/>
<path d="M104 58 C108 46 120 40 130 40" fill="none" stroke="${l}" stroke-width="6" stroke-linecap="round"/>
<path d="M58 106 C66 98 78 94 88 96" fill="none" stroke="${l}" stroke-width="6" stroke-linecap="round"/>
<path d="M152 70 C170 64 184 70 180 80 C174 90 156 88 150 81Z" fill="#ff9a2e" ${S(4)}/>
<path d="M153 80 C162 82 172 82 178 79" fill="none" stroke="#d96a10" stroke-width="3"/>
${eye(136, 64, 8)}${blush(142, 84)}`;

const dragon = (c, d, l) => `${shadow(98, 62)}
<path d="M62 152 C34 156 18 138 22 116 C26 124 34 132 48 134 L40 118 L58 130 C60 138 62 144 66 146Z" fill="${c}" ${S()}/>
<path d="M22 116 L12 104 L28 106Z" fill="${d}" ${S(4)}/>
<path d="M70 96 C48 70 40 50 46 36 C58 48 70 50 82 48 C76 62 80 80 92 92Z" fill="${d}" ${S()}/>
<path d="M52 44 L66 78 M64 46 L76 80" stroke="${O}" stroke-width="3" opacity=".5"/>
<ellipse cx="94" cy="128" rx="46" ry="46" fill="${c}" ${S()}/>
<ellipse cx="106" cy="138" rx="26" ry="32" fill="#ffe7b0" ${S(4)}/>
<path d="M88 124 H124 M86 138 H126 M90 152 H122" stroke="#e0b46a" stroke-width="3"/>
<path d="M58 96 L52 86 L64 90 M52 112 L42 104 L56 106" fill="${d}" ${S(3)}/>
<ellipse cx="74" cy="170" rx="16" ry="10" fill="${d}" ${S(4)}/><ellipse cx="118" cy="172" rx="16" ry="10" fill="${d}" ${S(4)}/>
<path d="M128 134 C138 128 146 132 144 142 C140 146 132 144 128 140Z" fill="${c}" ${S(4)}/>
<path d="M104 48 C100 34 106 24 114 22 C112 32 114 40 118 46Z" fill="#fff1cc" ${S(4)}/>
<path d="M134 46 C134 32 142 24 150 24 C146 34 146 42 148 48Z" fill="#fff1cc" ${S(4)}/>
<ellipse cx="124" cy="76" rx="38" ry="33" fill="${c}" ${S()}/>
<ellipse cx="154" cy="88" rx="20" ry="15" fill="${c}" ${S()}/>
<circle cx="160" cy="84" r="2.6" fill="${O}"/><circle cx="168" cy="88" r="2.6" fill="${O}"/>
<path d="M140 98 C148 104 160 104 168 98" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M100 64 C104 54 114 48 124 46" fill="none" stroke="${l}" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="128" cy="70" rx="11" ry="13" fill="#fff" ${S(3)}/>${eye(130, 71, 8)}${blush(116, 92)}`;

const penguin = (c, d, l) => `${shadow(100, 56)}
<path d="M100 26 C58 26 44 80 46 122 C48 162 70 178 100 178 C130 178 152 162 154 122 C156 80 142 26 100 26Z" fill="#23263a" ${S()}/>
<path d="M100 62 C74 62 66 96 68 128 C70 160 86 170 100 170 C114 170 130 160 132 128 C134 96 126 62 100 62Z" fill="#f7f7f2"/>
<path d="M78 54 C82 44 92 38 102 38" fill="none" stroke="#5b6180" stroke-width="6" stroke-linecap="round"/>
<path d="M50 104 C34 116 30 138 36 150 C46 146 54 132 56 116Z" fill="#23263a" ${S(4)}/>
<path d="M150 104 C166 116 170 138 164 150 C154 146 146 132 144 116Z" fill="#23263a" ${S(4)}/>
<ellipse cx="80" cy="178" rx="16" ry="7" fill="#ff9a2e" ${S(4)}/><ellipse cx="120" cy="178" rx="16" ry="7" fill="#ff9a2e" ${S(4)}/>
<ellipse cx="86" cy="70" rx="12" ry="14" fill="#fff" ${S(3)}/><ellipse cx="114" cy="70" rx="12" ry="14" fill="#fff" ${S(3)}/>
${eye(88, 71, 7)}${eye(116, 71, 7)}
<path d="M92 84 L108 84 L100 96Z" fill="#ff9a2e" ${S(3.5)}/>
${blush(76, 90)}${blush(124, 90)}
<path d="M58 100 C80 112 120 112 142 100 L142 114 C120 124 80 124 58 114Z" fill="${c}" ${S(4)}/>
<path d="M118 114 L128 150 L144 146 L132 112Z" fill="${c}" ${S(4)}/>
<path d="M124 128 L136 125 M128 138 L140 135" stroke="${l}" stroke-width="3"/>
<path d="M66 110 C84 118 112 118 134 110" fill="none" stroke="${d}" stroke-width="3"/>`;

const frog = (c, d, l) => `${shadow(100, 70)}
<path d="M30 160 C20 150 26 138 40 140 C44 150 46 156 44 162Z" fill="${c}" ${S(4)}/><path d="M170 160 C180 150 174 138 160 140 C156 150 154 156 156 162Z" fill="${c}" ${S(4)}/>
<path d="M36 132 C34 90 62 70 100 70 C138 70 166 90 164 132 C162 166 134 178 100 178 C66 178 38 166 36 132Z" fill="${c}" ${S()}/>
<path d="M62 140 C62 120 80 112 100 112 C120 112 138 120 138 140 C138 160 120 170 100 170 C80 170 62 160 62 140Z" fill="${l}" opacity=".9"/>
<circle cx="70" cy="64" r="24" fill="${c}" ${S()}/><circle cx="130" cy="64" r="24" fill="${c}" ${S()}/>
<circle cx="70" cy="62" r="15" fill="#fff" ${S(3)}/><circle cx="130" cy="62" r="15" fill="#fff" ${S(3)}/>
${eye(72, 63, 9)}${eye(132, 63, 9)}
<path d="M54 52 C58 44 66 40 74 40" fill="none" stroke="${l}" stroke-width="5" stroke-linecap="round"/>
<path d="M68 100 C84 116 116 116 132 100" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
<path d="M88 108 C94 116 106 116 112 108 C106 112 94 112 88 108Z" fill="#ff6f86"/>
${blush(58, 100)}${blush(142, 100)}
<path d="M48 156 C58 166 70 168 78 164" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round"/>`;

// ---------- team characters ----------
const team = {};
// J3: coding dragon with headphones and a laptop showing a green chart
team.J3 = dragon("#2ec4d6", "#138a9c", "#a8f1f8") + `
<path d="M92 50 C96 22 150 20 160 48" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/>
<path d="M92 50 C96 22 150 20 160 48" fill="none" stroke="#3a3f55" stroke-width="3.5" stroke-linecap="round"/>
<rect x="84" y="52" width="16" height="24" rx="7" fill="#d7262f" ${S(4)}/><rect x="154" y="46" width="16" height="24" rx="7" fill="#d7262f" ${S(4)}/>
<path d="M70 150 L130 150 L140 176 L60 176Z" fill="#c7cbd0" ${S(4)}/>
<path d="M76 120 L124 120 L128 150 L72 150Z" fill="#23263a" ${S(4)}/>
<polyline points="80,144 92,136 100,140 112,128 120,130" fill="none" stroke="#3fd07f" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="100" cy="163" r="3" fill="#8a8f96"/>`;
// TG: penguin in a black snapback with a diamond chain
team.TG = penguin("#4a7dff", "#2a52c4", "#a9c2ff") + `
<path d="M60 52 C62 22 138 22 140 52 Z" fill="#141620" ${S()}/>
<path d="M136 50 C152 50 170 54 172 60 C160 62 146 60 134 58Z" fill="#141620" ${S(4)}/>
<path d="M70 40 C80 30 98 28 110 30" fill="none" stroke="#3a3f55" stroke-width="4" stroke-linecap="round"/>
<text x="100" y="47" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#f2c230">TG</text>
<path d="M78 120 C88 140 112 140 122 120" fill="none" stroke="#f2c230" stroke-width="4"/>
<path d="M100 134 L112 146 L100 160 L88 146Z" fill="#a9ecff" ${S(3.5)}/><path d="M92 146 H108 M100 134 L96 146 L100 160 L104 146Z" stroke="#4aa8d6" stroke-width="2" fill="none"/>`;
// ItalianStallion: a brown stallion with a big moustache, tricolore scarf and an espresso
team.ItalianStallion = `<defs><radialGradient id="ps" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#c58bff" stop-opacity=".75"/><stop offset=".7" stop-color="#9b5cff" stop-opacity=".25"/><stop offset="1" stop-color="#9b5cff" stop-opacity="0"/></radialGradient></defs>
<circle cx="100" cy="92" r="96" fill="url(#ps)"/>
<circle cx="100" cy="92" r="84" fill="none" stroke="#c58bff" stroke-width="3" stroke-dasharray="4 10" opacity=".8"/><circle cx="100" cy="92" r="70" fill="none" stroke="#e0c2ff" stroke-width="2" stroke-dasharray="2 8" opacity=".7"/>
${shadow(100, 62)}
<path d="M62 176 C56 140 64 116 80 104 L120 104 C136 116 144 140 138 176Z" fill="#9a6236" ${S()}/>
<path d="M78 112 C70 130 70 156 74 176" fill="none" stroke="#7a4a26" stroke-width="6" stroke-linecap="round"/>
<path d="M74 118 C90 128 110 128 126 118 L128 132 C110 142 90 142 72 132Z" fill="#fff" ${S(4)}/>
<path d="M72 120 L86 126 L84 138 L70 132Z" fill="#2e9e4f"/><path d="M114 126 L128 120 L130 132 L116 138Z" fill="#d7262f"/>
<path d="M66 40 C60 70 64 100 84 112 C104 120 126 114 138 98 C150 80 150 58 138 44 C122 26 84 22 66 40Z" fill="#9a6236" ${S()}/>
<path d="M70 38 C66 24 72 12 80 8 C82 20 84 28 90 34Z" fill="#9a6236" ${S(4)}/><path d="M118 32 C124 20 134 14 142 14 C140 26 136 34 130 40Z" fill="#9a6236" ${S(4)}/>
<path d="M86 30 C78 46 70 70 72 96 C62 80 58 54 66 38 C72 30 80 26 86 30Z" fill="#3a2414" ${S(4)}/>
<path d="M92 26 C100 20 112 22 116 30 C108 30 100 32 94 38Z" fill="#3a2414" ${S(4)}/>
<path d="M104 40 C108 56 108 70 104 80 C100 70 100 56 104 40Z" fill="#fff" opacity=".9"/>
<ellipse cx="108" cy="96" rx="30" ry="20" fill="#c08a5a" ${S(5)}/>
<ellipse cx="96" cy="96" rx="4" ry="6" fill="${O}"/><ellipse cx="120" cy="96" rx="4" ry="6" fill="${O}"/>
<path d="M78 82 C90 74 100 80 108 86 C116 80 126 74 138 82 C132 90 120 92 108 88 C96 92 84 90 78 82Z" fill="#2a1a0e" ${S(3)}/>
${eye(88, 60, 8)}${eye(124, 60, 8)}
<path d="M78 46 C82 42 90 42 96 46 M116 46 C122 42 130 42 134 46" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
<circle cx="104" cy="34" r="7" fill="#d9a6ff" ${S(3)}/><circle cx="104" cy="34" r="13" fill="#c58bff" opacity=".35"/><circle cx="102" cy="32" r="2.2" fill="#fff"/>
<g transform="translate(0 -26)"><ellipse cx="158" cy="176" rx="18" ry="5" fill="#9b5cff" opacity=".35"/>
<circle cx="158" cy="158" r="22" fill="#c58bff" opacity=".28"/>
<path d="M146 150 L170 150 L166 172 L150 172Z" fill="#fff" ${S(4)}/><path d="M170 156 C178 156 178 166 168 166" fill="none" stroke="${O}" stroke-width="4"/>
<ellipse cx="158" cy="151" rx="11" ry="3" fill="#5a3418"/>
<path d="M136 160 C132 156 132 150 136 146 M180 160 C184 156 184 150 180 146" fill="none" stroke="#c58bff" stroke-width="3" stroke-linecap="round"/>
<path d="M152 140 C150 132 156 130 154 122 M162 140 C160 132 166 130 164 122" fill="none" stroke="#e0c2ff" stroke-width="3" stroke-linecap="round" opacity=".9"/></g>`;
// Char: tired orange frog holding his bags, with a red candle sticker
team.Char = frog("#ff7a3d", "#c94a18", "#ffd2a8") + `
<path d="M58 76 C64 82 76 82 82 76 M118 76 C124 82 136 82 142 76" fill="none" stroke="#9c3a10" stroke-width="3.5" stroke-linecap="round"/>
<path d="M156 34 C152 44 152 50 158 52 C164 50 164 44 156 34Z" fill="#7fd3ff" ${S(3)}/>
<path d="M118 138 L162 132 L168 172 L122 178Z" fill="#e8c27a" ${S(4)}/>
<path d="M130 136 C130 122 150 120 152 134" fill="none" stroke="${O}" stroke-width="4"/>
<text x="145" y="164" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="13" fill="${O}" transform="rotate(-6 145 160)">BAGS</text>
<rect x="34" y="122" width="12" height="30" rx="2" fill="#d7262f" ${S(3)}/><path d="M40 114 V122 M40 152 V160" stroke="${O}" stroke-width="3"/>`;
// Brodie: a raccoon with round glasses and a beard, fanning out a hand of cards
team.Brodie = `${shadow(100, 64)}
<path d="M148 150 C176 140 186 112 176 96 C170 108 162 116 150 120Z" fill="#8a8f9a" ${S()}/>
<path d="M170 104 L180 110 M162 116 L174 124 M154 126 L166 136" stroke="#3a3d48" stroke-width="7" stroke-linecap="round"/>
<path d="M54 176 C46 136 64 104 100 104 C136 104 154 136 146 176Z" fill="#9aa0ac" ${S()}/>
<path d="M78 176 C76 146 86 128 100 128 C114 128 124 146 122 176Z" fill="#e8e4dc"/>
<path d="M52 56 C46 36 54 24 64 22 C70 32 74 40 76 50Z" fill="#9aa0ac" ${S(4)}/><path d="M148 56 C154 36 146 24 136 22 C130 32 126 40 124 50Z" fill="#9aa0ac" ${S(4)}/>
<path d="M44 78 C44 48 70 36 100 36 C130 36 156 48 156 78 C156 106 132 122 100 122 C68 122 44 106 44 78Z" fill="#9aa0ac" ${S()}/>
<path d="M48 76 C60 62 84 64 100 74 C116 64 140 62 152 76 C146 88 120 92 100 84 C80 92 54 88 48 76Z" fill="#2e313c"/>
<path d="M70 98 C76 118 124 118 130 98 C124 112 76 112 70 98Z" fill="#d9a066" ${S(3)}/>
<path d="M72 100 C80 126 120 126 128 100 C122 118 78 118 72 100Z" fill="#c98a4c" ${S(3)}/>
<ellipse cx="100" cy="92" rx="8" ry="6" fill="${O}"/>
<circle cx="78" cy="76" r="13" fill="#fff" ${S(3)}/><circle cx="122" cy="76" r="13" fill="#fff" ${S(3)}/>
${eye(79, 77, 6)}${eye(123, 77, 6)}
<circle cx="78" cy="76" r="17" fill="none" stroke="${O}" stroke-width="4.5"/><circle cx="122" cy="76" r="17" fill="none" stroke="${O}" stroke-width="4.5"/><path d="M95 76 H105" stroke="${O}" stroke-width="4.5"/>
<g transform="translate(48 150)">
<rect x="-22" y="-26" width="26" height="36" rx="3" fill="#fff" ${S(3)} transform="rotate(-24)"/><rect x="-14" y="-30" width="26" height="36" rx="3" fill="#ffd23f" ${S(3)} transform="rotate(-6)"/>
<rect x="-4" y="-30" width="26" height="36" rx="3" fill="#9b5cff" ${S(3)} transform="rotate(14)"/><path d="M8 -20 L12 -12 L20 -12 L14 -6 L16 2 L8 -2 L0 2 L2 -6 L-4 -12 L4 -12Z" fill="#ffd23f" transform="rotate(14)"/></g>
<ellipse cx="50" cy="156" rx="10" ry="8" fill="#9aa0ac" ${S(3)}/>`;
// Don: a night owl lit from below by lava
team.Don = `<defs><radialGradient id="lv" cx=".5" cy="1" r=".8"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".85"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="100" cy="182" rx="80" ry="14" fill="#ff6a14" opacity=".55"/><rect x="0" y="120" width="200" height="80" fill="url(#lv)"/>
<path d="M40 64 C40 34 66 20 100 20 C134 20 160 34 160 64 C164 110 150 170 100 174 C50 170 36 110 40 64Z" fill="#4b3a6e" ${S()}/>
<path d="M44 34 L60 8 L72 30Z M156 34 L140 8 L128 30Z" fill="#4b3a6e" ${S(4)}/>
<path d="M70 110 C70 98 84 92 100 92 C116 92 130 98 130 110 C130 150 116 166 100 166 C84 166 70 150 70 110Z" fill="#d8c8f0"/>
<path d="M80 116 l6 6 l6 -6 M96 126 l6 6 l6 -6 M84 140 l6 6 l6 -6 M108 140 l6 6 l6 -6" fill="none" stroke="#9a86c4" stroke-width="3" stroke-linecap="round"/>
<path d="M40 96 C28 120 30 150 44 164 C54 150 58 124 54 100Z" fill="#3a2c58" ${S(4)}/><path d="M160 96 C172 120 170 150 156 164 C146 150 142 124 146 100Z" fill="#3a2c58" ${S(4)}/>
<circle cx="74" cy="64" r="24" fill="#ffe27a" ${S(4)}/><circle cx="126" cy="64" r="24" fill="#ffe27a" ${S(4)}/>
<circle cx="74" cy="64" r="12" fill="${O}"/><circle cx="126" cy="64" r="12" fill="${O}"/><circle cx="79" cy="58" r="4.5" fill="#fff"/><circle cx="131" cy="58" r="4.5" fill="#fff"/>
<path d="M92 80 L108 80 L100 96Z" fill="#ff9a2e" ${S(3.5)}/>
<path d="M84 172 l-4 10 M96 174 l0 10 M108 174 l4 10" stroke="#ff9a2e" stroke-width="5" stroke-linecap="round"/>
<path d="M162 18 A12 12 0 1 0 176 34 A9 9 0 1 1 162 18Z" fill="#ffe27a"/>`;
// Sasha: a calm fox meditating, eyes closed, with sparkles
team["Sasha The Coach"] = `${shadow(100, 70)}
<path d="M150 160 C186 156 190 120 174 104 C176 126 166 140 146 144Z" fill="#ff8a3d" ${S()}/><path d="M176 112 C184 128 178 146 164 152 C172 142 174 126 176 112Z" fill="#fff"/>
<path d="M40 166 C40 140 64 120 100 120 C136 120 160 140 160 166 C140 178 60 178 40 166Z" fill="#ff8a3d" ${S()}/>
<path d="M60 160 C80 150 120 150 140 160 C120 170 80 170 60 160Z" fill="#e0662a" ${S(4)}/>
<path d="M76 176 C72 150 82 112 100 112 C118 112 128 150 124 176Z" fill="#fff4e6" ${S(4)}/>
<path d="M58 140 C48 150 50 160 62 160 C72 156 76 150 74 144Z" fill="#ff8a3d" ${S(4)}/><path d="M142 140 C152 150 150 160 138 160 C128 156 124 150 126 144Z" fill="#ff8a3d" ${S(4)}/>
<circle cx="64" cy="156" r="6" fill="#fff" ${S(3)}/><circle cx="136" cy="156" r="6" fill="#fff" ${S(3)}/>
<path d="M52 70 L46 22 L84 44Z M148 70 L154 22 L116 44Z" fill="#ff8a3d" ${S()}/><path d="M56 56 L52 32 L72 46Z M144 56 L148 32 L128 46Z" fill="#3a2414"/>
<path d="M44 78 C44 52 68 38 100 38 C132 38 156 52 156 78 C156 102 128 118 100 118 C72 118 44 102 44 78Z" fill="#ff8a3d" ${S()}/>
<path d="M60 86 C74 84 88 94 100 112 C112 94 126 84 140 86 C138 106 120 118 100 118 C80 118 62 106 60 86Z" fill="#fff4e6"/>
<path d="M70 76 C76 82 84 82 90 76 M110 76 C116 82 124 82 130 76" fill="none" stroke="${O}" stroke-width="4.5" stroke-linecap="round"/>
<ellipse cx="100" cy="96" rx="7" ry="5" fill="${O}"/><path d="M94 104 C98 108 102 108 106 104" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
${blush(70, 94)}${blush(130, 94)}
<path d="M100 8 L104 18 L114 20 L104 22 L100 32 L96 22 L86 20 L96 18Z" fill="#ffe27a"/><path d="M30 92 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2Z M170 74 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2Z" fill="#ffe27a"/>`;
// TikiTokenTaka: a tropical parrot with a flower lei and a gold token
team.TikiTokenTaka = `${shadow(100, 56)}
<path d="M84 150 L70 186 L86 180 L92 156Z M116 150 L130 186 L114 180 L108 156Z" fill="#2e6fd6" ${S(4)}/>
<path d="M52 86 C46 130 66 166 100 168 C134 166 154 130 148 86 C140 52 60 52 52 86Z" fill="#2fbf5a" ${S()}/>
<path d="M70 110 C66 140 80 160 100 160 C120 160 134 140 130 110 C124 92 76 92 70 110Z" fill="#ffd23f" ${S(4)}/>
<path d="M52 96 C34 110 32 140 44 156 C56 146 62 124 60 104Z" fill="#d7262f" ${S(4)}/><path d="M148 96 C166 110 168 140 156 156 C144 146 138 124 140 104Z" fill="#d7262f" ${S(4)}/>
<path d="M62 50 C62 26 82 14 100 14 C118 14 138 26 138 50 C138 76 120 90 100 90 C80 90 62 76 62 50Z" fill="#2fbf5a" ${S()}/>
<path d="M88 16 C86 4 94 -2 100 2 C98 8 98 12 100 16 C104 6 112 4 116 10 C110 12 108 16 108 20Z" fill="#d7262f" ${S(3.5)}/>
<circle cx="84" cy="48" r="12" fill="#fff" ${S(3)}/>${eye(86, 49, 7)}
<path d="M106 46 C132 44 144 58 136 76 C130 70 120 66 108 66Z" fill="#ffb020" ${S(4)}/><path d="M108 66 C118 68 126 72 130 78 C120 80 110 76 106 70Z" fill="#c97a00" ${S(3)}/>
${[[66, 96, "#ff5fb0"], [82, 104, "#ffd23f"], [100, 108, "#ff5fb0"], [118, 104, "#ffd23f"], [134, 96, "#ff5fb0"]].map(([x, y, col]) => `<circle cx="${x}" cy="${y}" r="9" fill="${col}" ${S(3)}/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")}
<circle cx="150" cy="140" r="20" fill="#f2c230" ${S(4)}/><circle cx="150" cy="140" r="14" fill="none" stroke="#c99a10" stroke-width="3"/><text x="150" y="147" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="19" fill="#8a6a00">T</text>
<path d="M140 128 L146 124" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
// thepipanalyst: a snail whose shell is a golden-ratio spiral, with glasses and a ruler
team.thepipanalyst = `${shadow(100, 76)}
<path d="M28 172 C24 150 40 140 60 142 L150 142 C170 142 182 152 178 170 C150 182 60 184 28 172Z" fill="#8fd18a" ${S()}/>
<path d="M150 142 C150 110 156 90 170 80 C184 84 188 104 178 124 C172 136 162 142 150 142Z" fill="#8fd18a" ${S()}/>
<path d="M166 82 L160 58 M176 84 L182 60" stroke="${O}" stroke-width="4" stroke-linecap="round"/><circle cx="160" cy="56" r="6" fill="#8fd18a" ${S(3.5)}/><circle cx="182" cy="58" r="6" fill="#8fd18a" ${S(3.5)}/>
<circle cx="88" cy="96" r="54" fill="#f2c230" ${S()}/>
<path d="M88 96 m0 -6 a6 6 0 0 1 6 6 a10 10 0 0 1 -10 10 a16 16 0 0 1 -16 -16 a26 26 0 0 1 26 -26 a42 42 0 0 1 42 42" fill="none" stroke="#a8740a" stroke-width="5" stroke-linecap="round"/>
<path d="M50 60 C60 50 74 44 88 44" fill="none" stroke="#fff3c0" stroke-width="6" stroke-linecap="round"/>
<circle cx="166" cy="108" r="9" fill="#fff" ${S(3)}/>${eye(167, 109, 5)}<circle cx="166" cy="108" r="12" fill="none" stroke="${O}" stroke-width="3.5"/>
<path d="M154 108 H150" stroke="${O}" stroke-width="3.5"/><path d="M162 128 C166 132 172 132 176 128" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
<rect x="24" y="150" width="70" height="12" rx="2" fill="#fff" ${S(3.5)}/><path d="M34 150 v6 M44 150 v4 M54 150 v6 M64 150 v4 M74 150 v6 M84 150 v4" stroke="${O}" stroke-width="2"/>`;
// Zenith: a purple phoenix with gold flame feathers and a Φ on its chest
team["Zenith \u03A6 Futures"] = `${shadow(100, 60)}
<path d="M86 160 C70 176 76 190 90 192 C88 182 92 174 100 168 C108 174 112 182 110 192 C124 190 130 176 114 160Z" fill="#ff9a2e" ${S(4)}/>
<path d="M64 96 C30 84 10 56 14 30 C32 46 46 52 60 54 C50 40 50 26 56 16 C66 34 76 46 86 60Z" fill="#9b5cff" ${S()}/>
<path d="M136 96 C170 84 190 56 186 30 C168 46 154 52 140 54 C150 40 150 26 144 16 C134 34 124 46 114 60Z" fill="#9b5cff" ${S()}/>
<path d="M24 44 C36 58 50 64 64 66 M40 30 C48 46 60 56 72 60 M176 44 C164 58 150 64 136 66 M160 30 C152 46 140 56 128 60" fill="none" stroke="#f2c230" stroke-width="4" stroke-linecap="round"/>
<path d="M62 120 C58 84 76 64 100 64 C124 64 142 84 138 120 C134 152 118 166 100 166 C82 166 66 152 62 120Z" fill="#7a3fe0" ${S()}/>
<path d="M80 124 C80 104 90 96 100 96 C110 96 120 104 120 124 C120 146 110 156 100 156 C90 156 80 146 80 124Z" fill="#ffe27a" ${S(4)}/>
<text x="100" y="138" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#7a3fe0">&#934;</text>
<path d="M86 30 C84 14 92 4 98 2 C98 12 100 18 104 22 C106 10 114 6 120 8 C114 16 114 24 116 32Z" fill="#ff9a2e" ${S(3.5)}/>
<circle cx="100" cy="56" r="28" fill="#7a3fe0" ${S()}/>
<circle cx="90" cy="54" r="9" fill="#fff" ${S(3)}/><circle cx="112" cy="54" r="9" fill="#fff" ${S(3)}/>${eye(91, 55, 5.5)}${eye(113, 55, 5.5)}
<path d="M94 66 L106 66 L100 78Z" fill="#f2c230" ${S(3.5)}/>
<path d="M74 44 C78 36 86 32 94 32" fill="none" stroke="#b892ff" stroke-width="4" stroke-linecap="round"/>`;

const SPECIES = { duck, dragon, penguin, frog };
const cache = new Map();
const img = (key, markup) => { if (cache.has(key)) return cache.get(key); const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(markup)); cache.set(key, im); return im; };
const shadeHex = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (x) => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k); return "#" + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, "0")).join(""); };
window.TAC_ART = {
  team: (name) => team[name] ? img("t:" + name, team[name]) : null,
  species: (kind, color) => { const f = SPECIES[kind] || duck; return img("s:" + kind + color, f(color, shadeHex(color, -.28), shadeHex(color, .55))); },
  ready: () => [...cache.values()].every((i) => i.complete && i.naturalWidth),
  preloadTeam: () => Object.keys(team).forEach((n) => window.TAC_ART.team(n)),
};
window.TAC_ART.preloadTeam();
})();
