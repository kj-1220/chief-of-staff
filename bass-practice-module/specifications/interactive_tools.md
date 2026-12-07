# Interactive tools

## Metronome
Use native audio timing or existing reliable audio scheduler (e.g. Web Audio look-ahead, not UI interval alone). Explicit user gesture to start. BPM input, tap tempo optional, volume/mute, subdivisions quarters/eighths/sixteenths, accent beat 1, sparse clicks 2/4 or 1/3 or once/bar, four bars on/off. Store underlying quarter BPM separately from click frequency; show count-in for sparse mode. Stop on navigation if appropriate and release audio resources. Test event spacing and pause/resume.

## Fretboard
Standard open MIDI E1=28 A1=33 D2=38 G2=43. Pitch = open MIDI + fret; pitch class modulo 12 (C=0). UI can display G,D,A,E top to bottom; do not reverse pitch computation. Frets 0–12 default, extend to 15+ for upper exercises. Natural/accidental toggle, note-to-fret and fret-to-note, random prompts, reveal only on submit, time and accuracy. For pitch matching use exact MIDI rather than pitch class; only generate same-pitch pairs that exist. Accept enharmonic spelling where relevant. Fret 0 open; 12 repeats pitch class one octave higher.

## Ear training
Synthesize simple reference/target notes (A4=440 Hz, f=440*2^((MIDI-69)/12)); choose audible range, optional octave-up playback. Intervals initially unison, octave, perfect fifth then thirds; randomized direction/root; major/minor triads later. User initiates audio, replay allowed, answer hidden until submit; collect attempts and correct counts. No microphone required. Pitch matching and singing self-evaluated. Manual song transcription: user supplies recording, notes/measure grid, optional timestamp, self-check against verified reference. Do not generate copyrighted recording audio or assert automated correctness.

## Rhythm visualization
Use rhythm_patterns.json arrays; 0 rest, 1 attack, 2 ghost. Eight slots per bar for eighth-note grids, 16 for sixteenths. Accents separate from attacks. Count labels 1 & 2 & 3 & 4 & or 1 e & a etc. Provide visual playhead synchronized to metronome; original practice patterns only.

## Timer
Track actual elapsed time with monotonic clock where available, persist checkpoints; pause/resume and manual adjustment. Do not mark task complete solely because timer expires. Avoid concurrent duplicate timers. Record completed minutes separately from planned.
