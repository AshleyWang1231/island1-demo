(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.NessyAnimals = api; api.install(root); }
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  function mapFlashPoint(point, player, stage) {
    const scale = Math.min(player.width / point.stageWidth, player.height / point.stageHeight);
    return {
      x: player.left - stage.left + (player.width - point.stageWidth * scale) / 2 + point.x * scale,
      y: player.top - stage.top + (player.height - point.stageHeight * scale) / 2 + point.y * scale,
      scale,
    };
  }
  function reactionSpriteInset(point) {
    return Math.max(0, 105 * point.scale - point.y);
  }
  function reactionFrames(animal, correct) {
    return [0,1,2,3,4,5,6,7,8,9,10,11];
  }
  function install(win) {
    let current, audio, voice;
    const voices = {};
    const schedule = win.setTimeout ? win.setTimeout.bind(win) : setTimeout;
    const cancel = win.clearTimeout ? win.clearTimeout.bind(win) : clearTimeout;
    function clearReaction() {
      if (!current) return;
      cancel(current.timer);
      win.removeEventListener?.('resize', current.reposition);
      current.observer?.disconnect();
      current.element.remove(); current = null;
    }
    function playTone(correct) {
      try {
        const Audio = win.AudioContext || win.webkitAudioContext;
        if (!Audio) return;
        audio ||= new Audio();
        if (audio.state === 'suspended') audio.resume().catch(() => {});
        const notes = correct ? [523,659,784] : [440,392,440];
        notes.forEach((frequency, i) => {
          const oscillator = audio.createOscillator(), gain = audio.createGain();
          const start = audio.currentTime + i * .11;
          oscillator.type = 'sine'; oscillator.frequency.value = frequency;
          gain.gain.setValueAtTime(.0001,start);
          gain.gain.exponentialRampToValueAtTime(.07,start+.015);
          gain.gain.exponentialRampToValueAtTime(.0001,start+.15);
          oscillator.connect(gain); gain.connect(audio.destination);
          oscillator.start(start); oscillator.stop(start+.16);
        });
      } catch (_) {}
    }
    function animalVoice(animal) {
      if (!win.Audio) return null;
      if (!voices[animal]) {
        const clip = new win.Audio('assets/animals/' + animal + (animal === 'cat' ? '-voice-v2.mp3' : '-voice.mp3'));
        clip.preload = 'auto';
        voices[animal] = clip;
      }
      return voices[animal];
    }
    function playReaction(animal, correct) {
      try {
        const clip = animalVoice(animal);
        if (!clip) return playTone(correct);
        if (voice) { voice.pause(); voice.currentTime = 0; }
        voice = clip;
        clip.volume = correct ? .20 : .14;
        clip.currentTime = 0;
        const promise = clip.play();
        if (promise && typeof promise.catch === 'function') promise.catch(() => playTone(correct));
      } catch (_) { playTone(correct); }
    }
    let warmed = false;
    win.nlpAnimalPreload = () => {
      if (warmed || !win.Image || win.navigator?.connection?.saveData) return;
      warmed = true;
      for (const animal of ['cat','dog']) for (const emotion of ['tickle','encourage']) {
        const image = new win.Image();
        image.fetchPriority = 'low';
        image.src = 'assets/animals/' + animal + '-' + emotion + (animal === 'dog' && emotion === 'encourage' ? '-v2' : '') + '.png';
      }
      schedule(() => {
        try { animalVoice('cat'); animalVoice('dog'); } catch (_) {}
        for (const animal of ['cat','dog']) for (const action of ['mine','reward','outro','celebrate']) {
          const image = new win.Image();
          image.fetchPriority = 'low';
          image.src = 'assets/animals/' + animal + '-' + action + '.png';
        }
      }, 8000);
    };
    win.nlpAnimalReaction = (kind, correct, x, y, stageWidth, stageHeight) => {
      const stage = win.document.getElementById('stage');
      const player = stage?.querySelector('ruffle-player');
      if (!stage || !player || !Number.isFinite(+x) || !Number.isFinite(+y) || !(stageWidth > 0 && stageHeight > 0)) return;
      clearReaction();
      const animal = kind === 'shirley' ? 'cat' : 'dog';
      playReaction(animal, !!correct);
      const frames = reactionFrames(animal, !!correct);
      const wrapper = win.document.createElement('div');
      wrapper.className = 'animal-reaction ' + (correct ? 'is-correct' : 'is-incorrect');
      const bush = win.document.createElement('div'); bush.className = 'animal-bush';
      const sprites = [0,1].map(() => {
        const sprite = win.document.createElement('div'); sprite.className = 'animal-sprite animal-' + animal;
        return sprite;
      });
      sprites[0].style.opacity = '1'; sprites[1].style.opacity = '0';
      const actor = win.document.createElement('div'); actor.className = 'animal-actor-clip';
      actor.append(...sprites);
      wrapper.append(actor,bush);
      if (correct) for (let i=0;i<4;i++) {
        const sparkle = win.document.createElement('i'); sparkle.className = 'animal-sparkle sparkle-' + i;
        sparkle.textContent = '✦'; wrapper.append(sparkle);
      }
      stage.append(wrapper);
      let frame = 0;
      function advance() {
        const index = frames[frame], active = frame % 2;
        sprites[active].style.backgroundPosition = ((index % 4) * 100 / 3) + '% ' + (Math.floor(index / 4) * 50) + '%';
        sprites[active].style.opacity = '1'; sprites[1-active].style.opacity = '0';
        frame++;
        if (frame < frames.length) current.timer = schedule(advance, 100);
        else current.timer = schedule(clearReaction, 8000);
      }
      function reposition() {
        const point = mapFlashPoint({x:+x,y:+y,stageWidth:+stageWidth,stageHeight:+stageHeight}, player.getBoundingClientRect(), stage.getBoundingClientRect());
        wrapper.style.left = (point.x - 35 * point.scale) + 'px'; wrapper.style.top = (point.y + 30 * point.scale) + 'px';
        wrapper.style.width = 165 * point.scale + 'px'; wrapper.style.height = 180 * point.scale + 'px';
        const inset = reactionSpriteInset(point);
        for (const sprite of sprites) {
          sprite.style.top = inset > 0 ? inset + 'px' : '';
          sprite.style.left = sprite.style.right = inset > 0 ? (inset / 2) + 'px' : '';
        }
      }
      current = {element:wrapper,timer:0,reposition,observer:null};
      reposition();
      win.addEventListener?.('resize', reposition);
      if (win.ResizeObserver) {
        current.observer = new win.ResizeObserver(reposition);
        current.observer.observe(stage);
        current.observer.observe(player);
      }
      advance();
    };
    win.nlpAnimalReactionEnd = clearReaction;
    let brainReactionTimer;
    win.nlpBrainScene = scene => {
      cancel(brainReactionTimer);
      win.document.body.classList.remove('animal-brain-intro','animal-brain-game');
      win.document.body.dataset.brainReaction = 'idle';
      if (scene === 'intro' || scene === 'game') win.document.body.classList.add('animal-brain-' + scene);
    };
    win.nlpBrainReaction = reaction => {
      if (!['correct','incorrect','thinking'].includes(reaction)) return;
      cancel(brainReactionTimer);
      win.document.body.dataset.brainReaction = reaction;
      brainReactionTimer = schedule(() => { win.document.body.dataset.brainReaction = 'idle'; }, 1800);
    };
    win.nlpAnimalScore = (hits, total) => { win.document.body.dataset.animalResult = hits >= Math.ceil(total*.8) ? 'great' : 'encourage'; };
    win.nlpAnimalLoading = visible => {
      if (visible) {
        const text = win.document.getElementById?.('boottxt');
        if (text) text.textContent = 'Loading…';
        win.document.body.classList.add('animal-loading');
      }
      else win.document.body.classList.remove('animal-loading');
    };
    win.nlpAnimalOutro = () => win.document.body.classList.add('animal-outro-visible');
    win.nlpAnimalCave = visible => {
      if (visible) win.nlpBrainScene('end');
      win.document.body.classList.remove('animal-outro-visible');
      if (visible) win.document.body.classList.add('animal-cave-visible');
      else win.document.body.classList.remove('animal-cave-visible', 'animal-cave-hero');
    };
    win.nlpAnimalCaveHero = animal => {
      if (animal === 'cat' || animal === 'dog') {
        win.document.body.dataset.caveHero = animal;
        win.document.body.classList.add('animal-cave-hero');
      } else win.document.body.classList.remove('animal-cave-hero');
    };
    win.nlpAnimalReport = () => {
      win.nlpBrainScene('end');
      win.nlpAnimalCave(false);
      win.document.body.classList.add('animal-report-visible');
    };
  }
  return {mapFlashPoint,reactionSpriteInset,reactionFrames,install};
});
