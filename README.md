# Portfolio: Muhamed Aslam C

## Folder structure
portfolio/
  index.html
  css/style.css
  js/script.js
  resume.pdf        (you add this)
  images/           (optional: profile.jpg, certificate images, project screenshots)

## Run it
Double-click index.html (or right-click > Open with > your browser). No install or server needed.
Tip: in VS Code, install "Live Server" for auto-refresh while editing.

## Customise (all in index.html)
- Name, intro, About cards: search for the text and edit it.
- Profile photo: in the hero, replace the whole <div class="photo-placeholder"> block with
  <div class="photo-placeholder"><img src="images/profile.jpg" alt="Muhamed Aslam C"></div>
- Resume: put resume.pdf next to index.html.
- Skills: open the site, click "Edit skills" (remove / add / click a bar to change level).
  This is saved in your browser only. To change the defaults for everyone, edit the <li class="skill"> lines
  (data-level 1 = Beginner, 2 = Learning, 3 = Comfortable) and delete ones you don't know yet.
- Achievements: each <article class="card achievement"> is one card. Change the title, text, date and link,
  and delete the "sample-tag" span once it is a real achievement. Keep data-category as one of:
  academic, programming, project, event, learning, leadership.
  Proof image: replace the <div class="proof"> contents with <img src="images/proof1.jpg" alt="...">.
- Projects: edit text, tags, and replace href="#" on GitHub / Live Demo with your real links. Delete unbuilt ones.
- Certificates: edit title / issuer / date and set data-image="images/your-cert.jpg" on the View Certificate button.
- Activities: edit each <li class="timeline-item">.
- Education: edit the timeline in the About section (previous school, expected graduation year).
- Colours: change the variables at the top of css/style.css.
- Typing phrases: edit the "phrases" list in js/script.js.

## Publish with Git / GitHub Pages
git init
git add .
git commit -m "Add personal portfolio website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/portfolio.git
git push -u origin main
Then on GitHub: Settings > Pages > Deploy from branch > main / root.
