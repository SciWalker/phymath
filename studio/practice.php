<?php if(!defined('PHYMATH_ASSETS')) exit; ?>
<section class="challenge" aria-label="Physics and mathematics quiz" data-no-auto-ads="inside">
  <noscript>Enable JavaScript for the interactive quiz, or choose an exam set below.</noscript>
  <div id="round" hidden>
    <div class="quiz-head"><strong id="position"></strong><span id="score"></span></div>
    <div id="track" aria-hidden="true"></div>
    <div class="question-grid">
      <div class="illustration">
        <svg id="quiz-scene" viewBox="0 0 420 300" aria-hidden="true"></svg>
        <span id="caption"></span>
      </div>
      <div class="question-body">
        <small id="topic"></small>
        <h2 id="prompt" tabindex="-1"></h2>
        <p id="setup"></p>
        <div id="choices" role="group" aria-labelledby="prompt"></div>
        <details id="clue"><summary>Give me a hint</summary><p></p></details>
        <div id="reveal" hidden>
          <h3 id="verdict" tabindex="-1"></h3>
          <p id="reason"></p>
          <a id="experiment" target="_blank" rel="noopener"></a>
          <button id="next" class="btn"></button>
        </div>
      </div>
    </div>
  </div>
  <div id="finish" class="panel" hidden>
    <small>Round complete</small>
    <h2 tabindex="-1"></h2>
    <p></p>
    <div class="quiz-actions"><button class="btn" id="retry">Retry missed questions</button><button class="btn" id="again">Play again</button></div>
    <div id="review"></div>
  </div>
</section>
<script defer src="<?=PHYMATH_ASSETS?>quiz.js?v=2"></script>
