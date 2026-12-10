/* "Which procedure?" drill and "Fix the conclusion". Registers PRACTICE_TOOLS.drill and .fix */
(function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var PROC = {
    t1: ['One-sample t test', 'T-Test', 5], tint: ['t interval for a mean', 'TInterval', 2],
    t2: ['Two-sample t test', '2-SampTTest', 5], t2int: ['Two-sample t interval', '2-SampTInt', 5],
    pt: ['Paired t test', 'T-Test on the differences', 6], ptint: ['Paired t interval', 'TInterval on the differences', 6],
    z1: ['One-proportion z test', '1-PropZTest', 3], zint: ['One-proportion z interval', '1-PropZInt', 4],
    z2: ['Two-proportion z test', '2-PropZTest', 7], z2int: ['Two-proportion z interval', '2-PropZInt', 7],
    gof: ['Chi-square goodness of fit', 'χ²GOF-Test', 8], ind: ['Chi-square test of independence', 'χ²-Test', 9], hom: ['Chi-square test of homogeneity', 'χ²-Test', 9]
  };
  var GROUPS = [['Means', ['t1', 'tint', 't2', 't2int', 'pt', 'ptint']], ['Proportions', ['z1', 'zint', 'z2', 'z2int']], ['Chi-square', ['gof', 'ind', 'hom']]];

  // [scenario, answer, why]
  var DRILL = [
    ['A random sample of 30 delivery drivers records the minutes each delivery takes. The manager wants to know if the mean is more than 35 minutes.', 't1', 'One quantitative variable (minutes), one sample, and a claim about μ: a one-sample t test with Hₐ: μ > 35.'],
    ['A biologist measures the length of 18 randomly chosen trout from a lake and wants to estimate the mean length of all trout in the lake.', 'tint', 'Length is quantitative, one sample, and the goal is to estimate μ: a t interval.'],
    ['A random sample of 200 city residents is asked whether they would use a new bike-share program. The mayor wants to estimate the proportion of all residents who would.', 'zint', 'Yes/no answers from one sample, and the goal is to estimate p: a one-proportion z interval.'],
    ['A cereal company claims that 25% of its boxes contain a prize. A consumer group opens 160 randomly chosen boxes and finds 31 prizes. Is the claim too high?', 'z1', 'Prize or no prize is categorical (yes/no), one sample, testing a claimed p = 0.25: a one-proportion z test.'],
    ['Fourteen runners record their 1-mile time before and after a 6-week interval-training plan. Did their times improve?', 'pt', 'The same students are measured twice, so the data are paired. Test the mean of the differences: a paired t test.'],
    ['Researchers randomly assign 40 volunteers to sleep in a cool room or a warm room and record minutes to fall asleep. Is there a difference in mean time?', 't2', 'Two separate, randomly assigned groups and a quantitative response: a two-sample t test.'],
    ['Random samples of 180 rural teens and 180 suburban teens are asked whether they have ever attended a professional sports game. Is the proportion different for the two groups?', 'z2', 'Two independent samples with a yes/no response, testing for a difference: a two-proportion z test.'],
    ['A seed company says its mix is 50% sunflowers, 30% zinnias, and 20% marigolds. A gardener counts the flowers that grow from 300 seeds. Do the counts match the claim?', 'gof', 'One categorical variable with three categories compared to a claimed distribution: chi-square goodness of fit.'],
    ['A random sample of 400 adults is classified by favorite season (four choices) and preferred vacation (beach, city, mountains). Are favorite season and vacation type associated?', 'ind', 'One sample, two categorical variables: chi-square test of independence.'],
    ['Separate random samples of shoppers at three grocery stores are asked how they paid (cash, card, phone). Is the distribution of payment type the same at all three stores?', 'hom', 'Several separate samples and one categorical variable compared across them: chi-square test of homogeneity.'],
    ['A gym measures the resting heart rates of 12 members before and after an 8-week training plan and wants to estimate the mean drop.', 'ptint', 'Before and after on the same people is paired, and the goal is to estimate: a paired t interval on the differences.'],
    ['A random sample of 25 hybrid cars and an independent random sample of 25 gas cars are tested for miles per gallon. Estimate how much higher the hybrids\' mean mpg is.', 't2int', 'Two independent groups, quantitative response, and "how much" asks for an estimate: a two-sample t interval for μ₁ − μ₂.'],
    ['In a study, 300 smokers were randomly assigned to a nicotine patch or a placebo patch. Estimate the difference in the proportions who quit.', 'z2int', 'Two groups and a yes/no response (quit or not), and the goal is to estimate the difference: a two-proportion z interval.'],
    ['A hospital wants to know whether its mean ER wait time is less than the national average of 40 minutes. It records waits for 45 randomly chosen patients.', 't1', 'Wait time is quantitative, one sample, testing a claim about μ: a one-sample t test.'],
    ['A game spinner with four equal sections is spun 400 times to check whether each color comes up equally often.', 'gof', 'One categorical variable (the color) compared with the "fair" distribution of 1/4 each: chi-square goodness of fit.'],
    ['A random sample of 500 teens is asked whether they have ever been in a car with a texting driver. Estimate the proportion of all teens who have.', 'zint', 'Yes/no response, one sample, estimate p: a one-proportion z interval.'],
    ['Each of 15 pairs of identical twins has one twin follow diet A and the other diet B. Their cholesterol is measured after 6 months. Does diet A lower cholesterol more?', 'pt', 'Twins are matched pairs. Analyze the within-pair differences: a paired t test.'],
    ['A school randomly selects 60 students from each of its four grades and records each student\'s favorite lunch option (pizza, salad bar, sandwich, hot meal). Do lunch preferences differ by grade?', 'hom', 'Separate samples from each grade, one categorical variable: chi-square test of homogeneity.'],
    ['A random sample of 250 adults is asked their political party (three choices) and whether they own a pet (yes/no). Is party related to pet ownership?', 'ind', 'One sample, two categorical variables: chi-square test of independence.'],
    ['A random sample of 35 bags of trail mix has a mean weight of 9.8 oz. Estimate the true mean weight of all bags.', 'tint', 'Weight is quantitative, one sample, and the goal is to estimate μ: a t interval.'],
    ['A random sample of 120 Ohio high schools and 120 Michigan high schools records whether each offers a stats course. Is the proportion higher in Ohio?', 'z2', 'Two independent samples, yes/no response, testing a difference: a two-proportion z test.'],
    ['A teacher randomly assigns 28 students to take notes by hand or on a laptop and records quiz scores. Do students who take notes by hand score higher on average?', 't2', 'Two randomly assigned groups and a quantitative score: a two-sample t test.'],
    ['A TV station claims 45% of local households watch its evening news. A random sample of 400 households finds 162 do. Is the station\'s claim too high?', 'z1', 'Yes/no response, one sample, testing p = 0.45: a one-proportion z test.'],
    ['A company records the typing speed of 22 employees on their old keyboards and again on new ergonomic keyboards, and wants to estimate the mean change.', 'ptint', 'The same employees on both keyboards is paired data; estimating the change calls for a paired t interval.'],
    ['A bakery says its variety box has equal numbers of five cookie types. A customer counts the cookie types in 250 boxed cookies from randomly chosen boxes.', 'gof', 'One categorical variable with five categories against a claimed distribution: chi-square goodness of fit.'],
    ['A random sample of 50 apartments in one city and an independent random sample of 50 in another city record monthly rent. Estimate the difference in mean rent.', 't2int', 'Two independent samples, quantitative response, estimate μ₁ − μ₂: a two-sample t interval.'],
    ['A random sample of 900 adults is asked whether they trust online reviews. Estimate the proportion of all adults who do, with 99% confidence.', 'zint', 'Yes/no response, one sample, estimate p: a one-proportion z interval.'],
    ['A random sample of 1,000 drivers is classified by car color and whether they got a speeding ticket last year. Is car color associated with getting a ticket?', 'ind', 'One sample, two categorical variables: chi-square test of independence.'],
    ['A random sample of 40 college students reports weekly hours of sleep. Is the mean less than the recommended 56 hours?', 't1', 'Hours is quantitative, one sample, testing a claim about μ: a one-sample t test.'],
    ['A random sample of 220 men and 240 women is asked if they would buy an electric car. Estimate the difference between the proportions.', 'z2int', 'Two independent samples, yes/no response, estimate p₁ − p₂: a two-proportion z interval.'],
    ['A coach records each of 16 swimmers\' 100-meter times with a regular suit and with a new suit. Is the new suit faster?', 'pt', 'Each swimmer swims in both suits, so the data are paired: a paired t test.'],
    ['Random samples of customers from a company\'s Midwest, South, and West regions rate their service as poor, fair, good, or excellent. Are the rating distributions the same in all three regions?', 'hom', 'Separate samples from three regions with one categorical variable: chi-square test of homogeneity.'],
    ['A random sample of 28 new phones is tested to estimate the mean number of hours a full charge lasts during video streaming.', 'tint', 'Hours is quantitative, one sample, and the goal is to estimate μ: a t interval.'],
    ['An airline claims 90% of its flights arrive on time. A traveler checks 250 randomly chosen flights and finds 214 on time. Is the airline\'s claim too high?', 'z1', 'On time or not is yes/no, one sample, testing a claimed p = 0.90: a one-proportion z test.'],
    ['Researchers randomly assign 50 tomato plants to an organic or a standard fertilizer and record each plant\'s yield in pounds. Do mean yields differ?', 't2', 'Two randomly assigned groups and a quantitative response: a two-sample t test.'],
    ['A random sample of 300 people who were sent a reminder text and 300 who were not are checked to see whether they showed up for a dentist appointment. Did the reminder raise the show-up rate?', 'z2', 'Two independent groups and a yes/no response, testing for a difference: a two-proportion z test.'],
    ['Independent random samples of 40 workers who commute by train and 40 who drive record weekly hours spent commuting. Estimate the difference in mean commuting hours.', 't2int', 'Two independent samples, quantitative response, estimate μ₁ − μ₂: a two-sample t interval.'],
    ['A random sample of 60 apples from an orchard is weighed. The grower wants to know if the mean weight is less than the 150 grams buyers require.', 't1', 'Weight is quantitative, one sample, testing a claim about μ: a one-sample t test.'],
    ['Eighteen volunteers rate the taste of two brands of cola, each person tasting both in random order. Estimate the mean difference in ratings.', 'ptint', 'Each person rates both brands, so the ratings are paired. Estimate the mean difference: a paired t interval.'],
    ['A random sample of 350 high school students is asked whether they have ever volunteered in their community. Estimate the proportion of all high school students who have.', 'zint', 'Yes/no response, one sample, estimate p: a one-proportion z interval.']
  ];

  // [context, statement, flaw key, fixed version]
  var FLAWS = {
    ok: 'Nothing. It\'s correct.',
    accept: 'Says "accept H₀" (or claims H₀ is proven)',
    context: 'Missing context (no variable, population, or units)',
    pval: 'Misreads the P-value',
    cause: 'Claims cause and effect without an experiment',
    ci: 'Misreads the confidence interval or the confidence level',
    stat: 'Hypotheses about a statistic (x̄ or p̂) instead of a parameter',
    alpha: 'Compares the P-value to α the wrong way'
  };
  var FIX = [
    ['A one-sample t test of whether mean battery life is more than 10 hours gives P = 0.21.', 'Because P = 0.21 > 0.05, we accept H₀. The mean battery life is 10 hours.', 'accept', 'Because P = 0.21 > 0.05, we fail to reject H₀. There is not convincing evidence that the mean battery life is more than 10 hours.'],
    ['A 95% confidence interval for the mean time students spend getting ready is (22.4, 31.0) minutes.', 'We are 95% confident that the interval from 22.4 to 31.0 captures the true mean time all students at this school spend getting ready in the morning.', 'ok', 'This one is correct. It names the parameter (true mean), the population, and the units.'],
    ['A test of H₀: p = 0.5 gives P = 0.03.', 'There is a 3% chance that the null hypothesis is true.', 'pval', 'Assuming H₀ is true (p = 0.5), there is a 3% chance of getting a sample proportion at least as extreme as ours. The P-value is not the probability that H₀ is true.'],
    ['An observational study finds children who own a library card have higher reading scores (P = 0.001).', 'Owning a library card causes children to read better.', 'cause', 'There is convincing evidence of an association between owning a library card and reading scores. Because this was an observational study, we can\'t conclude the card causes better reading; families who read at home could be a lurking variable.'],
    ['A two-sample t test comparing two fertilizers gives P = 0.004.', 'Since P < 0.05, we reject H₀. There is convincing evidence.', 'context', 'Since P = 0.004 < 0.05, we reject H₀. There is convincing evidence that the mean plant height differs for the two fertilizers.'],
    ['A 90% confidence interval for p is (0.41, 0.49).', 'There is a 90% probability that the true proportion is between 0.41 and 0.49.', 'ci', 'We are 90% confident that the interval from 0.41 to 0.49 captures the true proportion. "90%" describes the method: about 90% of intervals built this way capture p.'],
    ['A student writes hypotheses for a test about the mean commute time.', 'H₀: x̄ = 25   Hₐ: x̄ > 25', 'stat', 'H₀: μ = 25   Hₐ: μ > 25, where μ is the true mean commute time (minutes). Hypotheses are always about a parameter.'],
    ['A one-proportion z test at α = 0.05 gives P = 0.08.', 'Since 0.08 > 0.05, we reject H₀.', 'alpha', 'Since P = 0.08 > α = 0.05, we fail to reject H₀. We reject only when the P-value is less than α.'],
    ['A randomized experiment assigns 60 volunteers to take a 10-minute walk or sit quietly before a memory test; the walkers remember more words (P = 0.002).', 'Because this was a randomized experiment, there is convincing evidence that a short walk causes better memory scores for people like these volunteers.', 'ok', 'Correct. Random assignment lets us conclude cause and effect, and it limits the conclusion to people like the volunteers.'],
    ['A paired t test of before/after reaction times gives P = 0.37.', 'The P-value is large, so the training program has no effect.', 'accept', 'Because P = 0.37 is large, we fail to reject H₀. There is not convincing evidence that the training changes mean reaction time. Failing to find an effect is not the same as proving there is none.'],
    ['A chi-square test of independence for grade level and favorite sport gives P = 0.012.', 'Because P = 0.012 < 0.05, we reject H₀. There is convincing evidence of an association between grade level and favorite sport among students at this school.', 'ok', 'Correct. It names both variables, the population, and uses "association," not "causes."'],
    ['A 95% confidence interval for mean weight of apples is (148, 156) grams.', '95% of all apples weigh between 148 and 156 grams.', 'ci', 'We are 95% confident that the interval from 148 to 156 grams captures the true mean weight of all apples. The interval is about the mean, not individual apples.'],
    ['A study of 30 cities finds more coffee shops go with higher average income (r = 0.71).', 'Opening more coffee shops will raise a city\'s average income.', 'cause', 'There is a strong positive association between the number of coffee shops and average income. This is observational, so it doesn\'t show cause; city size or tourism could explain both.'],
    ['A two-proportion z test gives P = 0.0003.', 'There is a 0.03% chance the two proportions are equal.', 'pval', 'Assuming the two true proportions are equal, there is only a 0.0003 probability of getting a difference at least as large as the one observed by chance. That is strong evidence the proportions differ.'],
    ['A test of whether a coin is fair: 58 heads in 100 flips, P = 0.11.', 'We fail to reject H₀. There is not convincing evidence that the proportion of heads for this coin is different from 0.5.', 'ok', 'Correct. It uses "fail to reject," gives context, and doesn\'t claim the coin is proven fair.'],
    ['A one-sample t test of whether the mean bag weight is less than 16 oz gives P = 0.04 at α = 0.01.', 'Since 0.04 < 0.05, we reject H₀; the bags are underweight.', 'alpha', 'With α = 0.01, P = 0.04 > 0.01, so we fail to reject H₀. There is not convincing evidence that the mean bag weight is less than 16 oz. Always compare with the α you were given.']
  ];

  var drill = {
    title: 'Which Procedure? Drill', unit: 'Units 6–9',
    blurb: 'Read a short scenario and choose the right test or interval. Builds the skill the final depends on.',
    html: function () { return '<div id="dr"></div>'; },
    mount: function (r) {
      var order = shuffle(DRILL), i = 0, pick = null, score = 0, missed = [];
      function draw() {
        var root = r.querySelector('#dr');
        if (i >= order.length) {
          root.innerHTML = '<div class="fc-done"><h3>' + score + ' / ' + order.length + '</h3><p>' + (missed.length ? 'Look over the ones you missed, then go again.' : 'Every one right!') + '</p><div class="row-btns">' + (missed.length ? '<button class="btn primary" data-d="missed">Retry the ' + missed.length + ' you missed</button>' : '') + '<button class="btn" data-d="restart">Start over</button></div></div>'; return;
        }
        var s = order[i], done = pick !== null;
        root.innerHTML = '<div class="fc-meta" style="max-width:none"><span>Scenario ' + (i + 1) + ' of ' + order.length + '</span><span>' + score + ' correct</span></div><div class="fc-progress" style="max-width:none"><i style="width:' + Math.round(100 * i / order.length) + '%"></i></div>' +
          '<p class="dr-s">' + esc(s[0]) + '</p>' + GROUPS.map(function (g) {
            return '<div class="dr-g"><span>' + g[0] + '</span><div>' + g[1].map(function (k) {
              var cls = done ? (k === s[1] ? ' right' : k === pick ? ' wrong' : ' dim') : '';
              return '<button class="pk' + cls + '" data-p="' + k + '"' + (done ? ' disabled' : '') + '>' + PROC[k][0] + '</button>';
            }).join('') + '</div></div>';
          }).join('') +
          (done ? '<div class="lq-fb ' + (pick === s[1] ? 'ok' : 'no') + '" style="align-items:flex-start"><div><b>' + (pick === s[1] ? 'Correct.' : 'It\'s a ' + PROC[s[1]][0].toLowerCase() + '.') + '</b> <span class="dr-why">' + esc(s[2]) + ' TI-84: ' + esc(PROC[s[1]][1]) + '.</span></div><button class="btn primary" data-d="next">Next →</button></div>' : '');
      }
      r.addEventListener('click', function (e) {
        var b = e.target.closest('[data-p]');
        if (b && pick === null) { pick = b.dataset.p; if (pick === order[i][1]) score++; else missed.push(order[i]); draw(); return; }
        var d = e.target.closest('[data-d]'); if (!d) return;
        if (d.dataset.d === 'next') { i++; pick = null; }
        else if (d.dataset.d === 'missed') { order = shuffle(missed); missed = []; i = 0; score = 0; pick = null; }
        else { order = shuffle(DRILL); missed = []; i = 0; score = 0; pick = null; }
        draw();
      });
      draw();
    }
  };

  var fix = {
    title: 'Fix the Conclusion', unit: 'Units 6–9',
    blurb: 'Spot what\'s wrong with a student\'s conclusion, then see a full-credit version.',
    html: function () { return '<div id="fx"></div>'; },
    mount: function (r) {
      var order = shuffle(FIX), i = 0, pick = null, score = 0;
      function draw() {
        var root = r.querySelector('#fx');
        if (i >= order.length) { root.innerHTML = '<div class="fc-done"><h3>' + score + ' / ' + order.length + '</h3><p>These are the mistakes that cost points on write-ups. Check your own work for them.</p><div class="row-btns"><button class="btn primary" data-f="restart">Go again</button></div></div>'; return; }
        var s = order[i], done = pick !== null;
        var opts = Object.keys(FLAWS);
        root.innerHTML = '<div class="fc-meta" style="max-width:none"><span>Item ' + (i + 1) + ' of ' + order.length + '</span><span>' + score + ' correct</span></div><div class="fc-progress" style="max-width:none"><i style="width:' + Math.round(100 * i / order.length) + '%"></i></div>' +
          '<p class="dr-ctx">' + esc(s[0]) + '</p><blockquote class="fx-q">"' + esc(s[1]) + '"</blockquote><p class="lq-k">What\'s wrong with it?</p><div class="lq-opts">' + opts.map(function (k) {
            var cls = done ? (k === s[2] ? ' right' : k === pick ? ' wrong' : ' dim') : '';
            return '<button class="lq-o' + cls + '" data-k="' + k + '"' + (done ? ' disabled' : '') + '>' + esc(FLAWS[k]) + '</button>';
          }).join('') + '</div>' +
          (done ? '<div class="sk-sol ' + (pick === s[2] ? 'ok' : 'no') + '"><b>' + (pick === s[2] ? 'Correct.' : 'Answer: ' + esc(FLAWS[s[2]])) + '</b><p class="fx-fixed"><span>' + (s[2] === 'ok' ? 'Why it works' : 'Full-credit version') + '</span>' + esc(s[3]) + '</p><div class="row-btns" style="justify-content:flex-start"><button class="btn primary" data-f="next">Next →</button></div></div>' : '');
      }
      r.addEventListener('click', function (e) {
        var b = e.target.closest('[data-k]');
        if (b && pick === null) { pick = b.dataset.k; if (pick === order[i][2]) score++; draw(); return; }
        var d = e.target.closest('[data-f]'); if (!d) return;
        if (d.dataset.f === 'next') { i++; pick = null; } else { order = shuffle(FIX); i = 0; score = 0; pick = null; }
        draw();
      });
      draw();
    }
  };

  window.PRACTICE_TOOLS = window.PRACTICE_TOOLS || {};
  window.PRACTICE_TOOLS.drill = drill;
  window.PRACTICE_TOOLS.fix = fix;
  window.DRILL_ITEMS = DRILL; window.FIX_ITEMS = FIX;
})();
