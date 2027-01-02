# Sunset Garage

A personal app to photograph cars on the street and park them in your own showroom.
It installs on Android and iPhone from the browser and needs no server.

## What it does

- Takes a photo inside a parking-bay frame and hides faces **on the phone**, before saving or sending. Number plates stay visible.
- Identifies the model with Gemini. It shows the model first and fills in the details in the background.
- Keeps a sheet for each car: year, estimated price, colour, rarity and power.
- Has points, levels, weekly missions, achievements and cards that go from Bronze to Diamond.
- Shows your progress in a car park with one floor per brand.
- Has a profile with your name and an avatar: a drawn one or your own photo.
- Has an album with one page per brand and every model on it: a star marks the ones you have, and the frame colour is the rarity. Each model you catch gets the same fixed picture of that model.
- Keeps one photo per model, in the showroom. A new confirmed catch replaces it; older scans stay, without their photo, and still count.
- Works offline: photos wait in a queue to be identified later.

## Rules of the game

- Each model is a single card. Generations and versions don't count separately; versions add a badge.
- Rarity measures how hard a car is to find in Portugal, not its price.
- Cars 30 years old or more are classics and at least Rare.
- A card keeps the highest rarity you have caught.
- A second opinion is only suggested below 90% confidence, but you can always ask for one.

## Install

Open the app's address and follow the welcome guide.

- **Android**: in Chrome, menu, *Add to Home screen* or *Install app*.
- **iPhone** (iOS 16.4 or later): in Safari, *Share*, *Add to Home Screen*. Do this before adding the key, because the Home Screen app keeps its own data.

Each person uses their own Gemini key. *Settings > Check this phone* tests the camera, storage, face detector and sharing.

## Data and key

Photos, showroom and Gemini key stay on the phone. **Never put the key in this repository.**
The backup (Settings) includes the photos and your profile, but not the key.

## Development

There is no build step. To try it: `python3 -m http.server` in this folder. Rule tests: `npm test`.

- `js/catalog.js`: brands, models and rarity. Add cars here. Saved cars use the original Portuguese model names as keys, so don't rename existing entries.
- `js/pictures.js`: the fixed album picture of each model, with licence and author. Every model in the catalogue needs one.
- `js/match.js`: catalogue matching, confidence and rarity.
- `js/game.js`: points, missions and achievements, worked out from the scans.
- `sw.js`: change `VERSION` on every release so phones get the update.

## Third-party components

- Album pictures: [Wikimedia Commons](https://commons.wikimedia.org), each under its own free licence (*Settings > Picture credits*). They load from Wikimedia the first time and then stay on the phone.
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) (MIT), in `vendor/ort`
- [YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet) face detector (MIT), in `models/faces.onnx`
- [Archivo](https://github.com/Omnibus-Type/Archivo) typeface (OFL), in `fonts`
