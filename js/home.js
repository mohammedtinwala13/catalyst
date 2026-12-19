/*
 * CATALYST landing page: one continuous journey of eight chapters.
 * Copy and structure come from the existing landing page; sample startups and roles come from seed-data.js.
 */
(function () {
  'use strict';
  const App = window.CatalystApp, seed = window.CatalystSeed;
  const esc = App.util.esc;

  const logo = (cls = '') => `<span class="hero-lockup ${cls}" aria-hidden="true"><img class="hero-mark" src="assets/icons/catalyst-mark.svg" alt="" width="64" height="48" decoding="async"><span class="hero-wordmark"><img class="hero-wordmark-art" src="assets/brand/catalyst-wordmark.svg" alt="" width="920" height="180" decoding="async"></span></span>`;
  const seam = '<div class="chapter-seam motion-reveal" aria-hidden="true"></div>';
  const byId = (list, id) => list.find((x) => x.id === id);

  function hero() {
    return `<section class="catalyst-hero journey-chapter" id="top" data-chapter="Welcome" aria-labelledby="hero-title">
      <div class="hero-atmosphere" data-parallax="0.14" aria-hidden="true"></div>
      <canvas class="hero-particles" aria-hidden="true"></canvas>
      <div class="hero-gridline" aria-hidden="true"></div>
      <div class="hero-orbit hero-orbit-one" data-parallax="0.08" aria-hidden="true"></div>
      <div class="hero-orbit hero-orbit-two" data-parallax="0.12" aria-hidden="true"></div>
      <div class="hero-content">
      <div class="hero-logo" data-hero="0">${logo('logo-crop--hero')}<span class="sr-only">CATALYST — People, ideas, capital, growth</span></div>
        <p class="hero-kicker" data-hero="1"><span class="kicker-line"></span> A launchpad for the next generation of builders</p>
        <h1 id="hero-title" class="hero-title" data-hero="2"><span>Big ideas</span><span>need the right</span><span class="hero-title-accent">people<span class="hero-period">.</span></span></h1>
        <p class="hero-copy" data-hero="3">Discover ambitious startups, find your people, and take your next step into building something real.</p>
        <div class="hero-actions" data-hero="4"><a class="hero-button hero-button-primary" href="register.html?role=student"><span>Find your next move</span><span class="button-arrow" aria-hidden="true">↗</span></a><a class="hero-button hero-button-quiet" href="#what-is-catalyst"><span>Explore CATALYST</span><span class="button-down" aria-hidden="true">↓</span></a></div>
        <div class="hero-foot" data-hero="5"><span>A CONNECTED STARTUP ECOSYSTEM</span><a href="#what-is-catalyst" class="scroll-cue"><span class="scroll-cue-line"></span> Scroll to discover</a></div>
      </div>
      <div class="hero-product" data-parallax="0.06" role="img" aria-label="Preview of the CATALYST opportunity browser showing a Product Design Intern role and a Technical Co-founder role">
        <div class="product-window"><div class="product-window-top"><span class="window-dots"><i></i><i></i><i></i></span><span>catalyst / discover</span><span class="product-live"><i></i> OPEN ROLES</span></div>
        <div class="product-window-body"><div class="product-rail">${logo('logo-crop--rail')}<span class="rail-active">✳ <small>Discover</small></span><span>⌕ <small>Startups</small></span><span>↗ <small>Opportunities</small></span></div>
        <div class="product-main"><div class="product-heading"><div><small>YOUR NEXT CHAPTER STARTS HERE</small><h2>Find where you fit.</h2></div><span class="product-avatar">P</span></div>
        <div class="product-filters"><span>All opportunities</span><span>Internships</span><span>Co-founder</span></div>
        <article class="product-role product-role-featured"><span class="role-monogram">G</span><div><small>GREENCART · CLIMATETECH</small><strong>Product Design Intern</strong><span>Mumbai · Hybrid · 3 months</span></div><span class="role-open">↗</span></article>
        <article class="product-role"><span class="role-monogram role-violet">Z</span><div><small>ZENVOY · HEALTHTECH</small><strong>Technical Co-founder</strong><span>Bengaluru · Hybrid · Long term</span></div><span class="role-open">↗</span></article>
        <div class="product-bottom"><span>Made for people ready to build.</span><span>↗</span></div></div></div></div>
        <span class="product-float product-float-top">✳ <span>Skills meet opportunity</span></span><span class="product-float product-float-bottom"><i></i> New paths to explore</span>
      </div></section>`;
  }

  function idea() {
    return `<section class="home-section home-intro journey-chapter" id="what-is-catalyst" data-chapter="The idea" aria-labelledby="idea-title"><div class="home-wrap intro-layout">
      <div class="section-index"><span>01 / THE IDEA</span><i></i><span>CATALYST ECOSYSTEM</span></div>
      <div class="intro-copy motion-reveal"><span class="home-eyebrow">What is CATALYST?</span><h2 id="idea-title">A place where <em>potential</em> meets possibility.</h2><p>CATALYST connects students and founders with the early-stage teams, collaborators, and real-world opportunities that help ideas move forward.</p><a class="home-text-link" href="#how-it-works">See how it works <span aria-hidden="true">↗</span></a></div>
      <div class="intro-art motion-reveal" data-parallax="0.05" aria-hidden="true"><div class="intro-art-ring ring-one"></div><div class="intro-art-ring ring-two"></div><div class="intro-center">${logo('logo-crop--intro')}</div><span class="orbit-label label-people">PEOPLE</span><span class="orbit-label label-ideas">IDEAS</span><span class="orbit-label label-teams">TEAMS</span><span class="orbit-label label-growth">GROWTH</span><span class="art-spark spark-one">✳</span><span class="art-spark spark-two">·</span></div></div></section>`;
  }

  function how() {
    const steps = [['01', 'Create your profile', 'Show what you care about, what you can do, and where you want to grow.', '◌'], ['02', 'Explore the ecosystem', 'Browse startups, internships, co-founder roles, and people worth meeting.', '⌕'], ['03', 'Make your next move', 'Apply to an opportunity and follow its progress, or review the people who apply to yours.', '↗']];
    return `<section class="home-section home-process journey-chapter" id="how-it-works" data-chapter="How it works" aria-labelledby="how-title"><div class="home-wrap">
      <div class="home-section-heading motion-reveal"><div><span class="home-eyebrow">How CATALYST works</span><h2 id="how-title">From curious to <em>in motion.</em></h2></div><p>A clear next step, wherever you’re starting from.</p></div>
      <ol class="process-grid">${steps.map(([n, h, d, i], k) => `<li class="process-card motion-reveal" style="--rd:${k * 110}ms"><div class="process-top"><span>${n}</span><span class="process-icon" aria-hidden="true">${i}</span></div><h3>${h}</h3><p>${d}</p><span class="process-underline"></span></li>`).join('')}</ol>
      <div class="process-foot"><span>YOUR JOURNEY, YOUR PACE</span><span class="process-line"></span><span>ONE CONNECTION CAN CHANGE THE DIRECTION</span></div></div></section>`;
  }

  function students() {
    return `<section class="home-section home-students journey-chapter" id="students" data-chapter="Students" aria-labelledby="students-title"><div class="home-wrap audience-layout">
      <div class="audience-copy motion-reveal"><span class="home-eyebrow">For students</span><h2 id="students-title">Make your curiosity <em>count.</em></h2><p>Turn what you’re learning into real experience. Meet ambitious teams, build alongside people who inspire you, and find the opportunity that fits your next chapter.</p>
        <ul class="benefit-list"><li><span>01</span> Discover startups doing work you care about</li><li><span>02</span> Find internships and co-founder opportunities</li><li><span>03</span> Apply in minutes and track every application</li></ul>
        <a class="hero-button hero-button-primary" href="register.html?role=student"><span>Create a student account</span><span class="button-arrow" aria-hidden="true">↗</span></a></div>
      <div class="student-visual motion-reveal"><div class="student-glow" data-parallax="0.12" aria-hidden="true"></div>
        <div class="student-panel" data-parallax="-0.03"><div class="student-panel-top"><span>YOUR NEXT STEP</span><span class="sample-tag">Sample preview</span></div>
          <div class="student-profile"><div class="student-monogram">P</div><div><strong>Priya Nair</strong><span>Product &amp; technology · Mumbai</span></div><span class="profile-check" aria-hidden="true">✓</span></div><div class="student-divider"></div>
          <div class="student-match-title"><div><small>OPPORTUNITIES FOR YOU</small><strong>Good things are within reach.</strong></div><span>03</span></div>
          <article class="student-match"><span class="match-symbol">G</span><div><small>INTERNSHIP · GREENCART</small><strong>Product Design Intern</strong><span>Figma · Research · Prototyping</span></div><span class="match-arrow" aria-hidden="true">↗</span></article>
          <article class="student-match"><span class="match-symbol match-symbol-violet">Z</span><div><small>CO-FOUNDER · ZENVOY</small><strong>Technical Co-founder</strong><span>Product · Engineering · AI</span></div><span class="match-arrow" aria-hidden="true">↗</span></article>
          <a class="student-panel-link" href="opportunities.html">See all opportunities <span aria-hidden="true">→</span></a></div>
        <div class="student-sticker" aria-hidden="true">LEARN<br/>BY DOING<span>✳</span></div></div></div></section>`;
  }

  function founders() {
    return `<section class="home-section home-founders journey-chapter" id="founders" data-chapter="Founders" aria-labelledby="founders-title"><div class="home-wrap founder-layout">
      <div class="founder-visual motion-reveal"><div class="founder-backdrop" data-parallax="0.1" aria-hidden="true"></div><span class="founder-vertical" aria-hidden="true">THE PEOPLE BEHIND THE POSSIBILITY</span>
        <div class="founder-quote"><span aria-hidden="true">“</span><p>What if the next person you meet helps you build the thing you’ve been thinking about?</p><small>A QUESTION WORTH ASKING</small></div>
        <div class="founder-people" aria-hidden="true"><div class="founder-person person-a"><b>AM</b></div><div class="founder-person person-b"><b>RS</b></div><div class="founder-person person-c"><b>KD</b></div><span>DIFFERENT SKILLS.<br/>SHARED AMBITION.</span></div></div>
      <div class="audience-copy founder-copy motion-reveal"><span class="home-eyebrow">For founders</span><h2 id="founders-title">Build the team your idea <em>deserves.</em></h2><p>Great companies are built by people who bring different strengths to the same possibility. Share your startup, post internships and co-founder opportunities, and review the people who apply.</p>
        <ul class="benefit-list"><li><span>01</span> Give your startup a profile students can discover</li><li><span>02</span> Post internships and co-founder opportunities</li><li><span>03</span> Review applicants and keep everyone updated</li></ul>
        <a class="home-outline-link" href="register.html?role=founder">Create a founder account <span aria-hidden="true">↗</span></a></div></div></section>`;
  }

  function startups() {
    const items = seed.startups.slice(0, 3);
    return `<section class="home-section home-discovery journey-chapter" id="startups" data-chapter="Startups" aria-labelledby="startups-title"><div class="home-wrap">
      <div class="home-section-heading motion-reveal"><div><span class="home-eyebrow">Startup discovery</span><h2 id="startups-title">Ideas worth <em>getting to know.</em></h2></div><a class="home-text-link" href="startups.html">Explore all startups <span aria-hidden="true">↗</span></a></div>
      <p class="home-section-lede motion-reveal">Search by industry, stage and city, then meet the founders. Sample teams shown below.</p>
      <div class="home-startup-grid">${items.map((s, i) => `<a class="home-startup-card motion-reveal" style="--rd:${i * 110}ms" href="startup-details.html?id=${encodeURIComponent(s.id)}"><div class="startup-card-top"><span class="startup-monogram startup-tone-${i + 1}" aria-hidden="true">${esc(s.name[0])}</span><span class="startup-sector">${esc(s.industry)}</span><span class="startup-card-arrow" aria-hidden="true">↗</span></div><div class="startup-card-body"><span class="startup-stage">${esc(s.stage)} <i>·</i> ${esc(s.city)}</span><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p><span class="startup-card-link">Discover the team <b aria-hidden="true">→</b></span></div><div class="startup-card-edge startup-edge-${i + 1}" aria-hidden="true"></div></a>`).join('')}</div></div></section>`;
  }

  function opportunities() {
    const co = seed.opportunities.find((o) => o.type === 'Co-founder'), coStartup = byId(seed.startups, co.startupId);
    const interns = seed.opportunities.filter((o) => o.type === 'Internship').slice(0, 2);
    return `<section class="home-section home-opportunities journey-chapter" id="opportunities" data-chapter="Opportunities" aria-labelledby="opps-title"><div class="home-wrap">
      <div class="opportunities-heading motion-reveal"><div><span class="home-eyebrow">Co-founder opportunities</span><h2 id="opps-title">Find your person.<br/><em>Build the next thing.</em></h2></div><p>Start with a shared ambition. Discover founding teams looking for a collaborator who can help turn an idea into a company.</p></div>
      <div class="cofounder-feature motion-reveal"><div class="cofounder-mark" aria-hidden="true"><span>${esc(coStartup.name[0])}</span><i>+</i><span>YOU</span></div>
        <div class="cofounder-details"><span class="role-type">CO-FOUNDER <i>·</i> ${esc(coStartup.name.toUpperCase())}</span><h3>${esc(co.title)}</h3><p>${esc(coStartup.desc)}</p><div class="cofounder-tags">${co.skills.map((s) => `<span>${esc(s)}</span>`).join('')}<span>${esc(co.city)} · ${esc(co.mode)}</span></div></div>
        <a class="cofounder-link" href="opportunity-details.html?id=${encodeURIComponent(co.id)}">View this role <span aria-hidden="true">↗</span></a></div>
      <div class="internship-heading motion-reveal"><div><span class="home-eyebrow">Internship opportunities</span><h2>Put your skills <em>to work.</em></h2></div><a class="home-text-link" href="opportunities.html">View all opportunities <span aria-hidden="true">↗</span></a></div>
      <div class="internship-grid">${interns.map((o, i) => { const st = byId(seed.startups, o.startupId); return `<a class="internship-card motion-reveal" style="--rd:${i * 110}ms" href="opportunity-details.html?id=${encodeURIComponent(o.id)}"><div class="internship-card-head"><span class="internship-symbol internship-symbol-${i + 1}" aria-hidden="true">${esc(st.name[0])}</span><span class="internship-type">INTERNSHIP <i>·</i> ${esc(o.duration.toUpperCase())}</span><span class="internship-arrow" aria-hidden="true">↗</span></div><h3>${esc(o.title)}</h3><p>${esc(st.name)} <span>·</span> ${esc(o.city)} <span>·</span> ${esc(o.mode)}</p><div class="internship-card-foot"><span>${esc(o.skills.join(' · '))}</span><b>Explore role →</b></div></a>`; }).join('')}</div></div></section>`;
  }

  function join() {
    return `<section class="home-cta journey-chapter" id="join" data-chapter="Join" aria-labelledby="join-title"><div class="cta-light cta-light-one" data-parallax="0.1" aria-hidden="true"></div><div class="cta-light cta-light-two" data-parallax="-0.08" aria-hidden="true"></div><div class="cta-rings" data-parallax="0.06" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="home-wrap cta-content motion-reveal"><span class="home-eyebrow">Your next chapter is out there</span><h2 id="join-title">Go where your<br/><em>ideas can grow.</em></h2><p>Find the people, teams, and opportunities that make your next move possible.</p>
        <div class="cta-actions"><a class="hero-button hero-button-primary" href="register.html?role=student"><span>Join as a student</span><span class="button-arrow" aria-hidden="true">↗</span></a><a class="hero-button hero-button-quiet" href="register.html?role=founder"><span>Join as a founder</span><span class="button-arrow" aria-hidden="true">↗</span></a><a class="hero-button hero-button-quiet" href="register.html?role=investor"><span>Join as an investor</span><span class="button-arrow" aria-hidden="true">↗</span></a></div>
        <p class="cta-login">Already part of CATALYST? <a href="login.html">Log in</a></p><span class="cta-footnote">PEOPLE · IDEAS · GROWTH</span></div></section>`;
  }

  App.homeHtml = () => `<div class="journey" data-journey><div class="journey-atmosphere" aria-hidden="true"></div><canvas class="network-flow" aria-hidden="true"></canvas>${hero()}${seam}${idea()}${seam}${how()}${seam}${students()}${seam}${founders()}${seam}${startups()}${seam}${opportunities()}${seam}${join()}</div>`;
})();
