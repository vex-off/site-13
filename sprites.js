// The camera rotates around the upper body. Both poses share the same ground line.
const sprites = (() => {
  const hero = document.querySelector('#hero').getContext('2d');
  const angel = document.querySelector('#angel').getContext('2d');
  const ink = '#301638';
  const hood = ['#fffefa', '#fff0d6', '#dfc6ef', '#9264ad'];
  const cloak = ['#bc70bd', '#743b97', '#411966', '#210d3c'];
  const ruby = ['#ff9554', '#ff3734', '#db0434', '#7a0838'];
  const gold = ['#fffed4', '#ffd662', '#e58319'];

  function gradient(ctx, top, bottom, colors) {
    const blend = ctx.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => blend.addColorStop(i / (colors.length-1), color));
    return blend;
  }

  function paint(ctx, outline, color, stroke = null, weight = 3) {
    const path = new Path2D(outline);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = stroke;
      ctx.stroke(path);
    }
  }

  // Local coordinates are independent of screen zoom or device pixel ratio.
  hero.scale(2, 2);
  hero.lineCap = hero.lineJoin = 'round';
  function shape(path, color, stroke, weight) {
    paint(hero, path, color, stroke, weight);
  }

  function oval(x, y, rx, ry, color) {
    hero.fillStyle = color;
    hero.beginPath();
    hero.ellipse(x, y, rx, ry, 0, 0, Math.PI*2);
    hero.fill();
  }

  function leg(side, fall) {
    hero.save();
    hero.translate(160 + side*12, 243);
    hero.rotate(-side * (.14 + fall*.72));
    shape('M-7 0H7L6 29H-7Z', '#352043', ink);
    shape('M-10 14 L9 14 L9 25 Q22 27 18 36 Q13 39 -10 36Z', gradient(hero, 17, 36, ['#774775','#341933','#1c0c2e']), ink);
    shape('M-11 13 Q0 16 10 13 L10 20 Q0 23 -11 20Z', '#694166', ink, 2);
    shape('M-9 14 Q0 17 9 14', null, '#ffc35d', 1.6);
    shape('M7 28 Q13 27 15 31', null, '#bd7690', 2);
    hero.restore();
  }

  function arm(side, fall, color) {
    hero.save();
    hero.translate(160 + side*15, 219);
    hero.rotate(-side * (.24 + fall*1.72));
    oval(0, 25, 7, 9, ink);
    shape('M-8 0 Q0 -8 8 0 L10 21 Q0 24 -10 21Z', color, ink);
    shape('M-9 18 Q0 21 9 18', null, '#ffb740', 3);
    hero.restore();
  }

  function scarf(time, fall) {
    hero.save();
    hero.translate(139, 211);
    hero.rotate(fall * .93);
    const wave = 13 * Math.sin(time*3.1);
    const tip = 11 * Math.sin(time*3.1-1.6);
    const ribbon = 'M6 -5 C-29 -42 -69 ' + (wave+24) + ' -113 ' + (tip-31) +
      ' Q-99 ' + (tip-23) + ' -93 ' + (tip-9) + ' L-116 ' + (tip-11) +
      ' C-71 ' + (wave+49) + ' -33 -14 5 10 Z';
    shape(ribbon, gradient(hero, -28, 22, ruby), '#710d36', 3.5);
    shape('M3 0 C-35 -34 -65 ' + (wave+25) + ' -107 ' + (tip-26) +
      ' C-68 ' + (wave+33) + ' -31 -23 3 6Z', '#ff6043');
    shape('M3 3 Q-19 -5 -41 5 Q-11 1 -18 13 L0 10Z', '#a70034');
    hero.restore();
  }

  function horns() {
    for (const side of [-1,1]) {
      hero.save();
      hero.translate(160,0);
      hero.scale(side,1);
      shape('M24 144 C44 133 50 116 38 102 C69 117 62 144 43 159 Q28 157 24 144Z',
        gradient(hero, 103, 158, ruby), ink, 3.6);
      shape('M43 108 Q66 128 43 148 Q59 128 43 108', '#ffb559');
      hero.restore();
    }
  }

  function halo(time, fall) {
    hero.save();
    hero.translate(160, 112 + Math.sin(time*2.7)*3 - fall*72);
    hero.rotate(-.08 - .8*fall);
    hero.globalAlpha = Math.max(0, 1-fall*1.7);
    hero.shadowColor = '#ffc31b';
    hero.shadowBlur = 20;
    hero.beginPath();
    hero.ellipse(0, 0, 30, 7.3, 0, 0, Math.PI*2);
    for (const [width, color] of [[8,'#de731c'], [6,'#ffd43c'], [3,'#fffbd1']]) {
      hero.lineWidth = width;
      hero.strokeStyle = color;
      hero.stroke();
      hero.shadowBlur = 0;
    }
    shape('M-22 -13 Q-22 -4 -13 -3 Q-22 -3 -22 6 Q-23 -3 -31 -3 Q-23 -4 -22 -13Z','#fff');
    hero.restore();
  }

  function head(time, fall, dark, landed) {
    const trim = gradient(hero, 130, 212, dark ? cloak : hood);
    const rim = dark ? '#804b9a' : '#f8dcff';
    shape('M128 210 C103 201 107 181 114 163 Q127 120 170 131 Q196 136 204 164 Q219 197 190 211 Q166 221 128 210Z', trim, ink, 4);
    shape('M125 179 C117 161 141 129 171 136 Q140 139 125 179Z', dark ? '#bd72ba' : '#fff');
    shape('M113 185 Q119 202 140 198 L160 214 Q120 213 113 185Z', dark ? '#522465' : '#d09aba');
    shape('M135 202 C126 184 145 162 178 156 C200 155 215 190 198 203 Q168 217 135 202Z', rim, dark ? '#221037' : '#e5a56a', 2.4);
    shape('M140 202 C130 184 151 166 179 161 C198 160 209 187 198 202 Q167 218 140 202Z', gradient(hero, 162, 208, ['#0f0923','#27132e','#472040']), '#20102c');
    const blink = landed ? .02 : Math.min(1, Math.abs((time % 4.3)-4)*12);
    hero.shadowBlur = 14;
    hero.shadowColor = dark ? '#ff4300' : '#ffba13';
    for (const x of [159,189]) {
      oval(x, 186, 5.7, Math.max(1,blink*11.3), dark ? '#ff9524' : '#ffe562');
      if (blink > .46) oval(x, 183, 3.9, 7*blink, '#fffdd7');
    }
    hero.shadowBlur = 0;
    if (dark) horns();
    else if (!landed && fall < .6) halo(time,fall);
  }

  function character(time, fall, dark, landed) {
    hero.clearRect(0, 0, 320, 288);
    const breathe = Math.sin(time * 2.9)*1.9;
    const cloth = gradient(hero, 216, 259, dark ? cloak : hood);
    leg(-1, fall);
    leg(1, fall);
    arm(1, fall, cloth);
    const flutter = Math.sin(time*3.1)*4 - fall*19;
    shape('M145 209 C128 226 133 245 105 ' + (246+flutter) +
      ' Q114 ' + (259+flutter) + ' 133 256 Q143 268 159 257 Q173 265 190 252 L177 209Z', cloth, ink, 4);
    shape('M119 253 Q133 257 145 230 Q139 257 166 255 L158 259 Q142 267 133 256Z', dark ? '#35134e' : '#a66fad');
    shape('M111 ' + (248+flutter) + ' Q124 256 134 251 Q147 263 158 252 Q170 261 186 250', null, '#ffb531', 3);
    arm(-1, fall, cloth);
    hero.save();
    hero.translate(0, breathe);
    scarf(time, fall);
    head(time, fall, dark, landed);
    shape('M135 200 Q154 211 192 200 Q201 204 194 213 Q197 221 181 222 Q157 230 134 216 Q126 207 135 200Z', gradient(hero, 198,225,ruby), '#691032',3.5);
    shape('M134 207 Q150 221 189 208 Q159 224 134 207Z', '#ff7349');
    shape('M146 207 L153 216 L145 226 L137 216Z', gradient(hero,207,226,gold),'#8f3629',2);
    hero.restore();
  }

  function shadow() {
    angel.scale(2,2);
    angel.lineJoin = 'round';
    const robe = gradient(angel, 24, 227, ['#673781','#221135','#100a24']);
    const edge = '#190c29';
    const draw = (path, color) => paint(angel, path, color, edge, 3);
    draw('M133 117 Q96 64 32 68 Q42 80 61 88 L34 85 Q46 107 72 112 L47 114 Q69 139 96 138 L77 145 Q101 161 135 145Z', robe);
    draw('M134 106 C87 147 101 183 27 221 Q53 228 74 217 L65 233 Q128 222 167 237 Q186 181 152 108Z', robe);
    draw('M137 119 Q136 184 98 226 Q143 213 167 231 L159 132Z', '#120a20');
    draw('M133 120 Q151 108 173 121 L234 134 L233 143 L166 155Z', robe);
    draw('M224 136 Q253 129 262 141 L237 141 Q254 150 245 151 L224 145Z', '#130922');
    draw('M98 103 Q93 82 128 36 Q146 10 160 43 Q181 77 179 94 Q176 124 144 130 Q111 127 98 103Z', robe);
    draw('M119 106 Q129 79 156 59 Q187 94 166 116 L145 128Z', '#0a0616');
    draw('M107 110 Q140 122 165 115 Q169 130 153 136Z', '#402056');
    paint(angel,'M133 88 Q147 89 148 97 Q135 97 133 88 M163 95 Q164 87 173 86 Q170 95 163 95','#ffdb62');
    paint(angel,'M111 119 Q142 143 163 126 Q145 152 111 119', '#e99744');
    angel.beginPath();
    angel.ellipse(137, 23, 45, 11, -.23, .6, 5.9);
    angel.strokeStyle = '#ffcb65';
    angel.lineWidth = 3;
    angel.stroke();
  }
  shadow();
  return { character };
})();
