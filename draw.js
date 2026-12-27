const paths={
 book:'M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1v14',
 library:'M4 4v16M8 4v16M12 4v16M16 5l4 14', 
 page:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h4',
 flask:'M9 3h6M10 3v7l-6 9a1.4 1.4 0 001.3 2h13.4a1.4 1.4 0 001.3-2l-6-9V3M8 14h8',
 pen:'M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M10 14l1-4 8-8 3 3-8 8z',
 star:'M12 2l3 6.2 7 1-5 4.9 1.2 7-6.2-3.3L5.8 21 7 14 2 9.2l7-1Z',
 mark:'M6 4a1 1 0 011-1h10a1 1 0 011 1v17l-6-4-6 4Z',
 time:'M21.4 12a9.4 9.4 0 11-18.8 0 9.4 9.4 0 0118.8 0M12 7v5l3 2',
 exam:'M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6M9 16h4',
 check:'M5 12l4.2 4.2L19 6.5',chev:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',right:'M4 12h16m-7-7 7 7-7 7',prev:'M20 12H4m7-7-7 7 7 7',
 list:'M4 5h.1M4 12h.1M4 19h.1M9 5h12M9 12h12M9 19h12',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5L5 19',
 search:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0m-2 5.5 5 5',
 moon:'M20.8 14a9.3 9.3 0 11-11-11 8.5 8.5 0 0011 11Z',
 sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 formula:'M17 4v-1H5l7 9-7 9h14v-4M16 9l5 5m-5 0 5-5',
 bulb:'M9 17c0-3-4-3-4-8a7 7 0 0114 0c0 5-4 5-4 8ZM10 21h4M12 17v-6M10 9l2 2 2-2',
 warn:'M12 3L1.8 21h20.4zM12 10v4m0 3v.2',
 trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
 chart:'M4 19V9m6 10V4m6 15v-7m5 7V7',
 reset:'M3 11a9 9 0 11.5 4M3 5v6h6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 print:'M6 8V3h12v5m0 9h3V8H3v9h3m0-4h12v8H6z',
 zoom:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0m-2 5.5 5 5M7 10.5h7M10.5 7v7',
 target:'M21 12a9 9 0 11-9-9m5 9a5 5 0 11-5-5m0 5 9-9M17 3v4h4',
 zap:'M14 2 4 14h7l-1 8 10-13h-7z',
 save:'M4 12l5 5L20 6M2 4v16h20',
 flag:'M5 21V4q4-2 8 0t8 0v10q-4 2-8 0t-8 0',
 layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
};
function ic(key,size=18){
 return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
}
const range=n=>Array.from({length:n},(_,i)=>i);
function heroArt(n){
 const alt=n>4&&n<10, modern=n>=10;
 const shell=range(9).map(i=>`<ellipse rx="${(i+1)*8}" ry="80" transform="rotate(-18)"/>`).join('')+
 range(13).map(i=>`<ellipse cy="${(i-6)*12}" rx="${Math.sqrt(80**2-((i-6)*12)**2)}" ry="${14*Math.sqrt(1-((i-6)*.15)**2)}" transform="rotate(-18)"/>`).join('');
 const arrow=(x,y,scale=1,opacity=1)=>`<g transform="rotate(${x})" opacity="${opacity}"><path d="M22 0H${y-4}" stroke="#386ff7" stroke-width="1.6"/><path d="M0 0-11-4-9 0-11 4Z" transform="translate(${y}) scale(${scale})" fill="#2860f1"/></g>`;
 const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r+3}" fill="#fff" opacity=".8"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ball)"/>`;
 return `<svg aria-hidden="true" class="heroArt" viewBox="0 0 530 224">
 <defs><radialGradient id="ball" cx="32%" cy="21%" r="82%"><stop stop-color="#9bdaff"/><stop offset=".36" stop-color="#468fff"/><stop offset=".78" stop-color="#1d58f1"/><stop offset="1" stop-color="#163fd4"/></radialGradient>
 <radialGradient id="sky" cx=".43" cy=".34" r=".68"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".68" stop-color="#679fff" stop-opacity=".17"/><stop offset=".88" stop-color="#4283fd" stop-opacity=".3"/><stop offset="1" stop-color="#a5deff" stop-opacity=".36"/></radialGradient>
 <radialGradient id="shadow"><stop stop-color="#3f72f9" stop-opacity=".28"/><stop offset="1" stop-color="#468cff" stop-opacity="0"/></radialGradient>
 </defs>
 <g transform="translate(290 110)">
 <ellipse cy="91" rx="109" ry="13" fill="url(#shadow)"/>
 <g fill="none" stroke="#83acff" stroke-width=".85">
 <ellipse rx="264" ry="52" transform="rotate(-11)" opacity=".7"/>
 <ellipse rx="202" ry="54" transform="rotate(16)" stroke-dasharray="5 5"/>
 <ellipse rx="290" ry="66" transform="rotate(-11)" opacity=".4"/>
 <ellipse rx="155" ry="41" transform="rotate(-28)" stroke="#fff" stroke-width="1.5"/>
 <circle r="101" stroke-dasharray="2 5" opacity=".8"/>
 </g>
 <circle r="80" fill="url(#sky)" stroke="#477df1" stroke-width="1.25" stroke-dasharray="5 4"/>
 <g stroke="#548af7" stroke-width=".75" opacity=".45" fill="none">${shell}</g>
 <ellipse rx="80" ry="17" transform="rotate(-18)" fill="none" stroke="#2969f1" stroke-width="1.1" stroke-dasharray="4 3"/>
 ${modern?[-52,12,68].map((v,i)=>`<g transform="rotate(${v})"><ellipse rx="111" ry="38" stroke="#3864e6" stroke-width="1.6" fill="none"/>${glow(i===1?-111:111,0,7)}</g>`).join(''):alt?range(5).map(i=>`<g transform="rotate(-20) translate(0 ${(i-2)*25})"><ellipse rx="${106-i*5}" ry="25" stroke="#3365f3" stroke-width="1.4" fill="none"/><path d="M-6 20l14 5-14 5Z" fill="#3365f3"/></g>`).join(''):[[-6,147],[28,120],[65,115],[114,113],[152,127],[187,146],[218,122],[253,107],[292,111],[325,128]].map(a=>arrow(...a)).join('') }
 <circle r="34" fill="#5599ff" opacity=".15"/><circle r="28" stroke="#b4e4ff" fill="url(#ball)" stroke-width="1.4"/>
 <path d="M-10 0H10M0-10V10" stroke="#fff" stroke-width="4" stroke-linecap="round" transform="rotate(${alt?45:0})"/>
 ${glow(-181,64,4.4)}${glow(181,-71,4)}${glow(212,-10,3)}${glow(-162,-63,3)}
 <g font-family="Georgia,Times New Roman" font-size="21" font-style="italic" fill="#2556cd">
 <text x="153" y="-12">${modern?'ψ':alt?'B':'E'}</text><path d="M154-31h12l-3-3m3 3-3 3" stroke="#2556cd" stroke-width="1.3" fill="none"/>
 <text x="-151" y="-25">${modern?'λ':alt?'I':'S'}</text><text x="41" y="-32">r</text>
 <text x="-51" y="33">${modern?'n':alt?'B':'+Q'}</text></g>
 <path d="M-133-30L-89-30-67-44" fill="none" stroke="#5f89ee" stroke-width="1.2"/><circle cx="-67" cy="-44" r="2.5" fill="#3975fa"/>
 </g></svg>`
}
function fieldPic(){
 const rays=(neg)=>range(10).map(i=>`<g transform="rotate(${36*i})"><path d="M18 0H74"/><path d="M-7-3L0 0-7 3" transform="translate(${neg?38:54}) rotate(${neg?180:0})"/></g>`).join('');
 return `<figure class="field"><svg viewBox="0 0 600 212" role="img" aria-label="正电荷电场线向外发散，负电荷电场线向内汇聚">
 <defs><radialGradient id="pos" cx=".3" cy=".22" r=".84"><stop stop-color="#ffb699"/><stop offset=".52" stop-color="#ff795c"/><stop offset="1" stop-color="#ef4938"/></radialGradient></defs>
 <path stroke="currentColor" opacity=".18" stroke-dasharray="4 5" d="M300 22v166"/>
 ${[false,true].map((neg,i)=>`<g transform="translate(${i?445:155} 88)" fill="${neg?'#346af5':'#f96249'}">
 <g fill="none" stroke="${neg?'#437cff':'#ff795c'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${rays(neg)}</g>
 <circle r="25" opacity=".1"/><circle r="19" fill="url(#${neg?'ball':'pos'})"/>
 <path d="M-8 0H8${neg?'':'M0-8V8'}" stroke-width="3" stroke-linecap="round" stroke="white"/>
 <text y="102" font-size="15" text-anchor="middle" font-weight="600">${neg?'负电荷 · 向内汇聚':'正电荷 · 向外发散'}</text></g>`).join('')}</svg></figure>`
}
