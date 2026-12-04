# Name That Cheese audio (`SONG_GUESS`)

The pack in `content/sample/minigames/song-guess.json` ships as metadata only —
no audio is committed to the repo. Drop your own MP3s here (or, preferably, in
the night pack at `~/wing-night-content/local/minigames/song-guess/audio/`,
which is outside the repo and wins over sample) using the `file` name each
prompt declares. The repo's own `content/local/` is only read when no night
pack exists.

The server serves this directory at `/song-audio/<file>`; the TV fetches the
clip from there and is the speaker for the round.
