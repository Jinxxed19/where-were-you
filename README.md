# Where Were You?

A short interactive scene about being questioned, and a few minutes afterwards to look back at how it felt.

You sit across the desk from two campus security officers who have a few questions about your evening. You choose how to answer. When it's over, you watch the conversation again from behind your own chair, mark the moment it felt like they suspected you, and work out what was going on in you at that moment.

It takes about 8 minutes. The dialogue is in Hindi with English subtitles. Headphones and full screen work best.

Play it here: https://jinxxed19.github.io/where-were-you/

## Play

Open `index.html` in a recent desktop browser (Chrome, Edge, Firefox or Safari). Press Esc at any time to pause, change the background sound, start over or stop.

Before the scene starts, you choose whether to share your answers. If you share, your answers in the game (and, at the end, your takeaway, a rating and an optional voice note) are sent anonymously for research, with your browser language and time zone. No name, email or location is collected. If you don't share, nothing leaves your browser.

## Run it yourself

The game is plain HTML, CSS and JavaScript with no build step.

- Download or clone this repository and open `index.html`.
- To put it online, turn on GitHub Pages for this repository (Settings → Pages → deploy from the main branch, root folder). The game will be at `https://<your-username>.github.io/<repository-name>/`.

## Files

- `index.html`: the player, menus, sound and the scene engine
- `scene.js`: the scene, shot by shot, with every line and answer choice
- `reflection.js`: the screens after the scene
- `media/`: video clips
- `ui/`: paper, ink and rating images
- `config.js`: where shared answers are sent. Leave it empty in your own copy to collect nothing
- `data-collection/Code.gs` and `DATA-SETUP.md`: the Google Sheet that receives shared answers, and how to set it up

## About

*Where Were You?* is a design thesis project by Himanshu Sejwar, B.Des, IIT Delhi. The reflection follows the RULER approach to emotional skills: recognise, understand, label, express and regulate.

The video clips were generated with Google Gemini from prompts and key images I made. The voices are generated too; the replay soundtracks were rebuilt from the same lines.

## License

MIT, for the code, clips and images alike. See `LICENSE`. Please credit *Where Were You?* by Himanshu Sejwar if you reuse it.
