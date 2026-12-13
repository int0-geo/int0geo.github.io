/* 여러 장 사진 줄 → 자동으로 넘어가는 슬라이드 (사진은 잘리지 않게) */
(function(){
  var INTERVAL = 3500;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rows = document.querySelectorAll('.row.pair, .row.trio, .row.mosaic, .hscroll');
  rows.forEach(function(row){
    var figs = Array.prototype.slice.call(row.querySelectorAll(':scope > figure'));
    if (figs.length < 2) return;
    var hint = row.nextElementSibling;
    if (hint && (hint.classList.contains('hint') || hint.classList.contains('swipe'))) hint.remove();
    var box = document.createElement('div');
    box.className = 'slides';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-roledescription', '슬라이드');
    box.setAttribute('aria-label', '사진 ' + figs.length + '장, 자동으로 넘어갑니다');
    var stage = document.createElement('div'); stage.className = 'stage';
    var dots = document.createElement('div'); dots.className = 'dots';
    figs.forEach(function(f, i){
      f.classList.add('slide'); stage.appendChild(f);
      var b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-label', (i+1) + '번째 사진 보기');
      b.addEventListener('click', function(){ show(i); restart(); });
      dots.appendChild(b);
    });
    box.appendChild(stage); box.appendChild(dots);
    row.replaceWith(box);
    var cur = 0, timer = null;
    function show(i){
      cur = (i + figs.length) % figs.length;
      figs.forEach(function(f, k){ f.classList.toggle('on', k === cur); });
      Array.prototype.forEach.call(dots.children, function(d, k){ d.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
    }
    function restart(){ if (reduce) return; clearInterval(timer); timer = setInterval(function(){ show(cur + 1); }, INTERVAL); }
    function ratio(f){
      var m = f.querySelector('img, video');
      if (!m) return 4/3;
      var w = m.naturalWidth || m.videoWidth, h = m.naturalHeight || m.videoHeight;
      return (w && h) ? w / h : (m.tagName === 'VIDEO' ? 9/16 : 4/3);
    }
    function fit(){
      var W = stage.clientWidth || box.clientWidth;
      var maxH = Math.min(window.innerHeight * 0.75, 760);
      var need = 0;
      figs.forEach(function(f){ need = Math.max(need, W / ratio(f)); });
      stage.style.height = Math.round(Math.min(need, maxH)) + 'px';
    }
    figs.forEach(function(f){
      var m = f.querySelector('img, video');
      if (!m) return;
      m.removeAttribute('loading');
      m.addEventListener('load', fit); m.addEventListener('loadedmetadata', fit);
    });
    stage.addEventListener('click', function(e){ if (e.target.tagName !== 'BUTTON') { show(cur + 1); restart(); } });
    window.addEventListener('resize', fit);
    show(0); fit(); restart();
  });
})();
