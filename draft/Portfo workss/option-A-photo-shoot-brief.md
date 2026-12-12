# Option A: photo of you, traced into line art

Goal: one photo that `scripts/sketch.py` can turn into a clean brass line drawing of you
welcoming the visitor. Mood: confident, friendly, "I'm inviting you in, let me introduce myself".

## The pose
- Front-facing, shoulders square to the camera. Head level, a slight smile, eyes on the lens.
- Both hands raised to about chest height, palms open and turned up and slightly forward, as a
  conductor does before the first downbeat. Elbows bent about 90 degrees and held slightly away
  from the body, so the arms show as two clear shapes.
- Weight even on both feet. Stand tall. Do not lean.
- Wear a plain, solid-colour top that contrasts with your skin and the wall. No busy patterns.
  Keep the glasses on, since they are part of how you look.

## Camera
- Camera at eye level on a tripod or a stack of books. Do not hold it, to avoid the blur in Face.png.
- Frame from the top of the head down to the hips, with space beside both hands.
  Portrait orientation, about 3:4.
- Use the rear camera, not the selfie camera. Use a timer or a friend.
- Resolution: 2000 px tall or more.

## Light and background
- A plain, light wall with no objects behind you. Stand about 1 m from it so your shadow
  does not fall on it.
- Even daylight from a window in front of you, or two lamps at 45 degrees on each side.
  No overhead light and no warm orange lamp, which caused the glow in Face.png.
- Take 10 or more shots. Choose the sharpest one with the hands fully visible.

## Delivery
- Save the chosen shot as `Assets/Pose.jpg` (or .png).
- Then send me the file name. The next steps are:
  1. Install Python with `numpy`, `scipy` and `pillow`. I could not run Python in this shell.
  2. Run: `python scripts/sketch.py Assets/Pose.jpg public/presenter.png --size 1400 --sigma 1.1 --phi 18 --eps 0.02 --weight 2`
  3. Tune `--crop`, `--eps` and `--weight` until the hands and face are clear.
