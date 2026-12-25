(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FitnessAvatar = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const options = {
    skin: ['#f4c7a5','#dfaa83','#bb805c','#915c40','#633c2b','#42291f'],
    face: ['Oval','Round','Angular'],
    hair: ['#211b22','#493025','#785039','#bd8250','#d3b582','#77747d','#d4d1d7'],
    style: ['Crop','Sweep','Curls','Long','Bun','Shaved'],
    eyes: ['#463126','#39705c','#486888','#7d5938'],
    outfit: ['#31594d','#242b38','#a74642','#78619e','#38688d','#c08b42'],
    top: ['Training tee','Zip jacket','Tank'],
    accessory: ['None','Glasses','Headband','Earring'],
    expression: ['Calm','Smile','Focused'],
    backdrop: ['#d2e9d8','#c9d9ef','#eed2bd','#dfccef','#d5d9dc']
  };
  const defaults = {skin:options.skin[1],face:'Oval',hair:options.hair[0],style:'Sweep',eyes:options.eyes[0],top:'Training tee',
    outfit:options.outfit[0],accessory:'None',expression:'Smile',backdrop:options.backdrop[0]};
  function normalize(raw) {
    const result = {...defaults};
    for (const key of Object.keys(options)) if (options[key].includes(raw?.[key])) result[key] = raw[key];
    return result;
  }
  let sequence = 0;
  function art(raw) {
    const a = normalize(raw), id = 'portrait' + (++sequence);
    const hair = {
      Crop:'<path d="M75 108 Q63 64 99 54 Q143 42 161 77 L163 106 150 91 Q126 79 93 87 L79 108Z"/>',
      Sweep:'<path d="M74 112 Q60 76 87 58 Q120 38 151 59 Q168 72 164 104 L150 87 Q128 93 111 76 Q99 92 81 95Z"/>',
      Curls:'<path d="M74 108 Q60 103 66 89 Q56 77 70 70 Q66 55 83 54 Q90 40 104 48 Q119 35 132 47 Q149 41 156 56 Q171 57 169 73 Q179 87 164 103 L151 89 Q120 77 84 94Z"/>',
      Long:'<path d="M73 105 Q63 56 101 49 Q148 39 162 78 Q172 112 166 163 L145 172 132 125 89 126 79 170 62 159Z"/><path d="M74 104 Q68 64 105 54 Q143 49 160 80 Q132 84 113 68 Q98 91 78 95Z"/>',
      Bun:'<circle cx="123" cy="45" r="20"/><path d="M74 107 Q63 63 102 53 Q143 42 162 76 L164 104 148 88 Q117 84 99 73 L80 99Z"/>',
      Shaved:'<path opacity=".46" d="M75 95 Q74 55 113 54 Q153 52 161 91 Q132 71 104 77 Q86 82 75 95Z"/>'
    }[a.style];
    const eyes = a.expression === 'Focused' ? 'M88 105 l17 3 M132 108 l17 -4' : 'M88 103 q9 -5 17 0 M132 103 q9 -5 17 0';
    const mouth = a.expression === 'Smile' ? 'M105 132 Q119 144 134 131 Q120 137 105 132' : a.expression === 'Focused' ? 'M107 134 Q120 131 133 134' : 'M108 133 Q120 136 132 133';
    const face = a.face === 'Round' ? 'M78 91 Q80 58 119 59 Q158 59 162 94 L160 120 Q155 151 134 157 Q120 163 105 155 Q84 146 80 122Z'
      : a.face === 'Angular' ? 'M78 91 Q80 58 119 59 Q158 59 162 94 L156 123 138 149 121 158 103 150 83 127Z'
      : 'M78 91 Q80 58 119 59 Q158 59 162 94 L157 124 Q151 147 132 157 Q120 164 108 156 Q87 147 81 126Z';
    const trim = a.top === 'Zip jacket' ? '<path d="M120 184 V240 M102 172 l18 15 17 -15" fill="none" stroke="#d4d8ca" stroke-opacity=".7" stroke-width="2"/>'
      : a.top === 'Tank' ? '<path d="M85 181 Q89 203 104 207 M154 181 Q149 203 136 207" fill="none" stroke="#e5d5b6" stroke-opacity=".5" stroke-width="3"/>'
      : '<path d="M99 173 Q119 193 140 173" fill="none" stroke="#d4d8ca" stroke-opacity=".55" stroke-width="3"/>';
    const accessory = a.accessory === 'Glasses' ? '<g fill="#d9efff" fill-opacity=".18" stroke="#303744" stroke-width="2.7"><rect x="84" y="99" width="25" height="17" rx="6"/><rect x="130" y="99" width="25" height="17" rx="6"/><path d="M109 105 Q119 100 130 105 M80 102 l4 3 M155 105 l5 -3" fill="none"/></g>'
      : a.accessory === 'Headband' ? '<path d="M75 81 Q119 64 161 80" fill="none" stroke="#f0d89c" stroke-width="7" stroke-linecap="round"/>'
      : a.accessory === 'Earring' ? '<circle cx="76" cy="117" r="4" fill="#e9bb64" stroke="#8a612c" stroke-width="1.5"/>' : '';
    return `<svg class="avatar-art" viewBox="0 0 240 240" role="img" aria-label="Customized athlete avatar" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="${id}bg" cx=".32" cy=".22" r=".9"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="${a.backdrop}"/><stop offset="1" stop-color="${a.outfit}"/></radialGradient>
        <linearGradient id="${id}skin" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="${a.skin}"/><stop offset=".52" stop-color="${a.skin}"/><stop offset="1" stop-color="#6c4033"/></linearGradient>
        <linearGradient id="${id}shirt" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${a.outfit}"/><stop offset="1" stop-color="#20232c"/></linearGradient>
        <linearGradient id="${id}hair" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${a.hair}"/><stop offset="1" stop-color="#211b22"/></linearGradient>
      </defs>
      <rect width="240" height="240" rx="28" fill="url(#${id}bg)"/>
      <g opacity=".18" stroke="#fff" fill="none"><circle cx="120" cy="113" r="93"/><circle cx="120" cy="113" r="105"/><path d="M0 190 L240 50 M0 205 L240 65"/></g>
      <g class="avatar-bust">
        <path d="M62 240 Q64 185 89 176 L105 167 135 167 151 176 Q181 185 187 240Z" fill="url(#${id}shirt)"/>
        <path d="M105 143 L104 169 Q118 189 136 169 L134 142Z" fill="url(#${id}skin)"/>
        <path d="M91 176 Q118 201 149 176 M76 193 L70 235 M164 193 L172 235" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="2.5"/>
        ${trim}
        <path d="M148 207 l8 -4 8 4 -8 6Z" fill="#e9d6a6" opacity=".8"/>
        <g fill="url(#${id}hair)">${a.style === 'Long' ? hair : ''}</g>
        <g fill="url(#${id}skin)"><ellipse cx="77" cy="110" rx="8" ry="12"/><ellipse cx="160" cy="110" rx="8" ry="12"/>
        <path d="${face}"/></g>
        <g fill="url(#${id}hair)">${a.style !== 'Long' ? hair : hair.slice(hair.indexOf('<path', 6))}</g>
        <path d="M84 76 Q100 58 119 59 M104 70 Q122 56 140 62" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="2.5" stroke-linecap="round"/>
        <g fill="#ac6654" opacity=".18"><ellipse cx="93" cy="125" rx="8" ry="4"/><ellipse cx="146" cy="125" rx="8" ry="4"/></g>
        <g fill="none" stroke="${a.hair}" stroke-width="3" stroke-linecap="round"><path d="${eyes}"/></g>
        <g class="avatar-eyes"><g fill="#fff" fill-opacity=".8"><ellipse cx="98" cy="111" rx="7" ry="3.6"/><ellipse cx="140" cy="111" rx="7" ry="3.6"/></g>
        <g fill="${a.eyes}"><circle cx="99" cy="111" r="3.4"/><circle cx="139" cy="111" r="3.4"/></g>
        <g fill="#fff"><circle cx="100" cy="110" r="1"/><circle cx="140" cy="110" r="1"/></g></g>
        <path d="M119 110 l-4 14 q5 4 10 0" fill="none" stroke="#714b3c" stroke-opacity=".58" stroke-width="2" stroke-linecap="round"/>
        <path d="${mouth}" fill="#804d45" stroke="#71443e" stroke-width="1.6" stroke-linejoin="round"/>
        ${accessory}
      </g>
    </svg>`;
  }
  function validPhoto(value) {
    return typeof value === 'string' && value.length <= 250000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
  }
  return {options, defaults, normalize, art, validPhoto};
});
