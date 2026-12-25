<article><small>Mechanics · Momentum</small>
<h2>Which way do the carts move?</h2>
<p>A 2 kg cart moving right at 4 m/s sticks to a 3 kg cart moving left at 1 m/s. Ignore friction. What is their shared velocity?</p>
<div id="answers" class="panel">
<button class="row" type="button">1 m/s left</button>
<button class="row" type="button" data-correct>1 m/s right</button>
<button class="row" type="button">2.2 m/s right</button>
</div>
<p id="feedback" role="status"></p>
<a href="?page=lesson" class="row">Review the derivation →</a>
<a href="?page=momentum" class="row">Run an elastic collision →</a>
<a href="https://phymath.com/Quiz.php" class="row">More quizzes →</a>
</article>
<script>
for(const choice of document.querySelectorAll('#answers button')){
 choice.onclick=()=>{
   document.querySelector('#feedback').textContent=choice.hasAttribute('data-correct')
     ?'Correct! Take right as positive. The total momentum is 8 − 3 = 5 kg·m/s. Divide by 5 kg to get +1 m/s.'
     :'Try again. Take right as positive, subtract the leftward momentum and divide by the combined mass.';
 };
}
</script>
