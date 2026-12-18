// A quiet procedural accompaniment. Sound starts only in response to a click.
const atmosphere = (() => {
  const button = document.querySelector('#sound');
  const label = document.querySelector('#sound-state');
  let audio, master, bright, low, noise, timer;
  let enabled = false, depth = 0, index = 0;
  const melody = [69, 76, 81, 79, 76, 72, 71, 67, 65, 72, 76, 79, 77, 74, 72, 71];

  function tone(midi, start, duration, volume, destination, swell = .04) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.frequency.value = 440 * 2 ** ((midi-69)/12);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(volume, start+swell);
    envelope.gain.exponentialRampToValueAtTime(.0001, start+duration);
    oscillator.connect(envelope).connect(destination);
    oscillator.start(start);
    oscillator.stop(start+duration);
  }

  function playNote() {
    const now = audio.currentTime;
    const note = melody[index];
    tone(note, now, 3.8, .14, bright);
    tone(note+12, now+.014, 1.7, .05, bright);
    tone(note-12, now+.22, 3.8, .14, low, .44);
    if (index % 4 === 0) {
      const root = [45, 40, 41, 38][index/4];
      for (const interval of [0,7,12]) tone(root+interval, now, 7, .11, master, 1.2);
      tone(root-12, now, 6, .24, low, .8);
    }
    index = (index+1) % melody.length;
  }

  function setup() {
    audio = new AudioContext();
    master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);
    bright = audio.createGain();
    low = audio.createGain();
    bright.gain.value = 1-depth*.85;
    low.gain.value = depth;
    bright.connect(master);
    low.connect(master);
    noise = audio.createBuffer(1, audio.sampleRate*2, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i=0; i<data.length; i++) data[i] = Math.random()*2-1;
    const wind = audio.createBufferSource();
    wind.buffer = noise;
    wind.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    wind.connect(filter).connect(low);
    wind.start();
  }

  function setPlayback() {
    clearInterval(timer);
    if (!audio) return;
    if (enabled && !document.hidden) {
      audio.resume();
      master.gain.setTargetAtTime(.48, audio.currentTime, .14);
      playNote();
      timer = setInterval(playNote, 990);
    } else {
      master.gain.setTargetAtTime(0, audio.currentTime, .04);
      setTimeout(() => {
        if (!enabled || document.hidden) audio.suspend();
      }, 240);
    }
  }

  button.addEventListener('click', () => {
    if (!audio) setup();
    enabled = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    label.textContent = enabled ? 'on' : 'off';
    setPlayback();
  });
  document.addEventListener('visibilitychange', setPlayback);
  return {
    depth(value) {
      depth = value;
      if (!audio) return;
      bright.gain.setTargetAtTime(1-value*.85, audio.currentTime, .18);
      low.gain.setTargetAtTime(value, audio.currentTime, .18);
    },
    crash() {
      if (!enabled) return;
      const boom = audio.createBufferSource();
      boom.buffer = noise;
      const filter = audio.createBiquadFilter();
      filter.frequency.value = 540;
      const envelope = audio.createGain();
      envelope.gain.setValueAtTime(1, audio.currentTime);
      envelope.gain.exponentialRampToValueAtTime(.0001, audio.currentTime+1.6);
      boom.connect(filter).connect(envelope).connect(master);
      boom.start();
      tone(31, audio.currentTime, 2, .54, master, .01);
    }
  };
})();
