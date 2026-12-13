from sound import request,Path
import sys
prompt="""Compose a bespoke 45 second instrumental single for a crisp, tactile motion design film about colour and creative coding. EXACT 128 BPM, 4/4, 24 bars. Punchy playful modern French touch with a swung UK garage break, warm, very funky picked electric bass line, syncopated chopped electric piano seventh chords, tiny bright mallet hook, tight close live drum kit with a dry snappy backbeat, ear candy and silent gaps. Expensive minimal dance production with attitude and dynamic edits. On frame one a memorable bass and drum pickup, no intro. At 7.5s a wide euphoric melodic lift, at 15s drum fill then a sudden filtered breath and silence around 17s. At 18.75s slam back to an agile lighter groove with room for typing. At 31.9s a bold crescendo and at 35.6s full soaring hook returns. Clean emphatic last chord at 43.1 seconds, short natural tail to silence. No voice, no vocal chops, no crowd, no stock corporate music, no EDM supersaws, no trailer brass, no chiptune."""
if 'track' in sys.argv and not Path('audio/track.mp3').exists():
 request('music?output_format=mp3_44100_128',{'prompt':prompt,'music_length_ms':45000,'force_instrumental':True,'model_id':'music_v1'},'audio/track.mp3')
effects=[
 ('keycaps',4.5,'Foley, premium custom mechanical computer keyboard. Several isolated key taps of slightly different keys, one key at a time with gaps of silence. Rich creamy deep thock with soft tactile key release, studio close mic, crisp transients. Dry silence between taps.'),
 ('mouse',3.3,'Several separate precise computer mouse clicks spaced far apart, realistic press then release, tactile, muted luxury mouse switch, crisp quiet snap, extremely dry close mic anechoic studio foley, silence between.'),
 ('fan',3,'Crisp physical foley of a deck of heavy textured paper colour swatches fanning open rapidly with a papery flutter, then clicking shut. Boutique print shop, no background.'),
 ('pass',2,'A series of fast airy clean whooshes of paper cutting through air past the microphone at different speeds, short elegant soft zip bys in silence.'),
 ('lock',2,'Tactile UI foley. A satisfying short magnetic snap as two smooth aluminium parts pull together with a subtle low impact. Two distinct takes with silent space, very dry sound.')]
for name,d,desc in effects:
 dest='audio/'+name+'.mp3'
 if ('effects' in sys.argv or name in sys.argv) and not Path(dest).exists():request('sound-generation',{'text':desc,'duration_seconds':d,'prompt_influence':.52},dest)
