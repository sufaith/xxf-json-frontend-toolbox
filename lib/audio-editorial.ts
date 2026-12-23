import type { ToolEditorial } from "./tool-editorial";
import type { ToolExample } from "./tool-examples";
import type { ToolVerification } from "./tool-verification";

const check = {reviewed:"2026-12-23",level:"Manual"} as const;
const local = "Choose up to 128 MiB of source files. Long recordings can exceed browser memory. Keep a copy of the original.";
const audioLimit = "Audio output must fit below 128 MiB. Check the duration and the last few seconds before sharing.";

export const audioEditorial:Record<string, ToolEditorial> = {
  "video-to-text": {
    overview:["A timestamped transcript helps a reader find the moment a speaker described a decision. Use plain text for a summary or turn on timestamps when an editor needs to jump back into the source."],
    steps:["Open a local video with spoken audio and choose the language.","Set the start and length in seconds. Transcribe the section, then append another if needed.","Replay each passage, correct the wording and copy or download the text."],
    sections:[
      {id:"settings",heading:"Locate a quote in a screen recording",paragraphs:["Pause just before the relevant sentence. Set start here copies the playhead into the start field. Choose 45 seconds for a short review, then save with timestamps to find the quote again."],toolSlugs:[]},
      {id:"workflow",heading:"When you need a subtitle track",paragraphs:["A TXT transcript records optional start times. For subtitles with end times, line breaks and playback cues, use the caption editor on the source video."],toolSlugs:["video-to-subtitles","video-cutter"]},
    ],
    useCases:["Write notes from a narrated demonstration.","Locate a quotation in an interview."],
    notes:[local,"Each pass covers up to five minutes. Whisper Tiny can miss or invent words. Review each excerpt against the recording."],
    guideSlugs:["transcribe-video-to-text-with-timestamps","generate-srt-subtitles-from-video"],
  },
  "audio-to-text": {
    overview:["Use the original recording to create a draft for notes or an interview. Review the speaker’s words alongside the audio and keep only the passages you want to quote."],
    steps:["Select an MP3, M4A, WAV or FLAC recording.","Pick the language and choose up to 300 seconds of speech.","Replay unclear sections, edit the draft and download TXT or copy the text."],
    sections:[
      {id:"settings",heading:"Check names and numbers",paragraphs:["Play the passage again and compare amounts, dates and spellings with the source. Delete the contents of a box to omit it from the exported text. Add speaker initials by hand when voices alternate."],toolSlugs:[]},
      {id:"workflow",heading:"Start with the recording you have",paragraphs:["A voice memo in M4A can be read directly. Make an MP3 copy separately if a collaborator’s player needs it."],toolSlugs:["m4a-to-mp3","mp3-cutter"]},
    ],
    useCases:["Turn a short voice memo into editable notes.","Prepare an interview excerpt for review."],
    notes:[local,"Each pass covers up to five minutes. Whisper Tiny can miss or invent words. Review each excerpt against the recording."],
    guideSlugs:["transcribe-audio-to-text","transcribe-video-to-text-with-timestamps"],
  },
  "m4a-to-mp3": {
    overview:["A phone recorder may save M4A files that an older player cannot open. Make a compatible MP3 copy, then test the copy on the device where it will be used."],
    steps:["Select an unprotected M4A file.","Choose mono for a single microphone or stereo to keep two channels. Set an MP3 bitrate.","Convert and compare the first and last words before downloading."],
    sections:[
      {id:"settings",heading:"Avoid extra conversions",paragraphs:["A voice memo already encoded with AAC can lose detail when converted to MP3. Keep the original recording. A higher MP3 bitrate will not restore sounds removed during recording."],toolSlugs:[]},
      {id:"workflow",heading:"Use the voice memo for notes",paragraphs:["To turn the recorded speech into text, open the original M4A in Audio to Text. That lets you check uncertain words against the first recording."],toolSlugs:["audio-to-text"]},
    ],
    useCases:["Share a memo with an MP3-only player.","Prepare a recording for an audio attachment."],
    notes:[local,audioLimit,"MP3 encoding is lossy. Keep your source file for future changes."],
    guideSlugs:["convert-iphone-voice-memos-to-mp3","transcribe-audio-to-text"],
  },
  "flac-to-mp3": {
    overview:["For a player with limited space, keep a FLAC archive and make separate MP3 copies. Compare a busy passage at two bitrates before choosing a setting for the rest of your tracks."],
    steps:["Choose one FLAC track.","Select Stereo and try 320 kbps. Use the estimate to check storage needs.","Convert and listen. Save the copy before trying a lower bitrate."],
    sections:[
      {id:"settings",heading:"Budget storage per album",paragraphs:["At 320 kbps a four-minute song needs about 9.6 MB. At 192 kbps it takes about 5.76 MB. For ten such songs that difference is roughly 38 MB."],toolSlugs:[]},
      {id:"workflow",heading:"Keep a single master",paragraphs:["For a smaller copy, return to FLAC and export again. If only an MP3 survives, the compressor can reduce its size at the cost of another lossy conversion."],toolSlugs:["mp3-compressor"]},
    ],
    useCases:["Make a copy for a car stereo.","Plan the space needed for an offline playlist."],
    notes:[local,audioLimit,"MP3 encoding is lossy. Keep your source file for future changes."],
    guideSlugs:["convert-flac-to-mp3-320kbps","compress-mp3-to-fit-size-limit"],
  },
  "mp3-compressor": {
    overview:["Lowering the MP3 bitrate can help an attachment fit a size limit. Start with the average shown for the source and choose a lower rate. Listen before trusting the size reduction."],
    steps:["Select an MP3 and check the original average bitrate.","Choose a lower rate. Compare the estimate against your size limit.","Compress and check the reported bytes saved. Listen to speech or music before saving."],
    sections:[
      {id:"settings",heading:"Estimate a 10 MB attachment",paragraphs:["Ten minutes at 128 kbps needs about 9.6 MB before overhead. If the destination counts the whole message, allow more room or select 96 kbps for about 7.2 MB."],toolSlugs:[]},
      {id:"workflow",heading:"Shorten before lowering quality",paragraphs:["When the introduction or ending can go, trim the audio and set the final bitrate in MP3 Cutter. That saves a second encode."],toolSlugs:["mp3-cutter"]},
    ],
    useCases:["Shrink a meeting recording for sharing.","Compare the size of different voice-note settings."],
    notes:[local,audioLimit,"MP3 encoding is lossy. Keep your source file for future changes."],
    guideSlugs:["compress-mp3-to-fit-size-limit","cut-mp3-with-fades"],
  },
  "mp3-to-wav": {
    overview:["Some audio editors and speech systems require a WAV with a particular rate, bit depth and channel count. Match those three values to the destination before converting."],
    steps:["Choose an MP3 or try the short tone.", "Choose the sample rate and channel count. Compare the estimate with your file limit.", "Convert to WAV and listen to the beginning and end of the new recording."],
    sections:[
      {id:"speech",heading:"Make a 16 kHz mono WAV",paragraphs:["For a speech system that asks for single-channel PCM at 16 kHz, choose 16000 Hz and Mono. A minute will take about 1.92 MB. Check whether both channels contain the same speaker before mixing them together."],toolSlugs:[]},
      {id:"session",heading:"Prepare clips for an editing session",paragraphs:["When several recordings will play in sequence, add the originals to Audio Joiner and export one WAV at the project rate. This avoids creating separate intermediate files."],toolSlugs:["audio-joiner"]},
    ],
    useCases:["Prepare a PCM file for a voice application.","Import an MP3 into a WAV-only editor."],
    notes:[local,audioLimit,"Decoding preserves the information available in the MP3. Raising the sample rate cannot restore missing detail."],
    guideSlugs:["convert-mp3-to-wav-for-editing","join-audio-files-in-order"],
  },
  "wav-to-mp3": {
    overview:["A constant bitrate gives you a useful size estimate before export. Compare the same passage at two settings and decide whether the larger version sounds clearer."],
    steps:["Choose the original WAV file.", "Select a bitrate and decide whether left and right need to stay separate.", "Convert to MP3. Listen to speech, high notes and room noise before downloading."],
    sections:[
      {id:"compare",heading:"Compare 128 and 320 kbps",paragraphs:["Save the 128 kbps version first. Change only the bitrate and export again. Listen at the same volume on the intended device. Keep the smaller file if it meets your needs."],toolSlugs:[]},
      {id:"excerpt",heading:"Make a short voice clip",paragraphs:["To share only part of a WAV, keep the original as your master. Download the MP3 and mark the excerpt in MP3 Cutter. Each new MP3 encode can lose detail."],toolSlugs:["mp3-cutter","mp3-compressor"]},
    ],
    useCases:["Send a voice note by email.","Make a smaller listening copy of a rehearsal."],
    notes:[local,audioLimit,"The MP3 uses a 44.1 kHz sample rate. Store the original WAV for future edits."],
    guideSlugs:["convert-wav-to-mp3-bitrate","cut-mp3-with-fades"],
  },
  "audio-joiner": {
    overview:["Build a single timeline from separate voice notes, MP3 tracks or WAV files. The gap control adds silence only between neighboring recordings."],
    steps:["Add two to six audio files. Click the filenames to listen to each source.", "Move clips with the arrows and set the output type, gap and channels.", "Join audio, listen through each boundary and download the combined recording."],
    sections:[
      {id:"gaps",heading:"Leave space between speakers",paragraphs:["Try a half-second gap for two separate answers. If the first speaker leaves a pause, choose No added gap and compare the join. Use the cutter for extra silence already present in an MP3."],toolSlugs:["mp3-cutter","mp3-compressor"]},
      {id:"format",heading:"Choose WAV for another edit",paragraphs:["Select WAV if the joined file will go into a recording session. For a smaller listening copy, export MP3 directly. Check volumes before combining very different sources."],toolSlugs:["wav-to-mp3"]},
    ],
    useCases:["Combine several interviews in order.","Append a recorded introduction to a lesson."],
    notes:[local,audioLimit,"The joiner preserves each clip’s relative level. It applies no automatic loudness matching or crossfade."],
    guideSlugs:["join-audio-files-in-order","convert-wav-to-mp3-bitrate"],
  },
  "remove-audio-from-video": {
    overview:["Volume controls affect playback on your device. This tool writes a new file containing the video stream alone, so another viewer cannot turn the original soundtrack back on."],
    steps:["Choose a video and confirm which recording you want to share.", "Try Fast for compatible MP4 footage. Choose Compatible for H.264 playback.", "Remove audio, download the new MP4 and verify it in another player."],
    sections:[
      {id:"copy",heading:"Mute MP4 without a new video encode",paragraphs:["Fast mode copies the video packets directly. File size may barely change when audio is a small part of the source. If the result cannot play on the target device, go back to the original and try Compatible."],toolSlugs:["video-compressor"]},
      {id:"captions",heading:"Keep captions when sharing a silent clip",paragraphs:["Generate subtitles from the original recording while the speech is still present. Check the transcript for private details before sharing it alongside the silent MP4."],toolSlugs:["video-to-subtitles"]},
    ],
    useCases:["Remove room noise from a product demo.","Share a silent screen capture without the recorded conversation."],
    notes:[local,"The image can still contain names, messages or burned-in captions. Review the frames separately."],
    guideSlugs:["mute-video-without-reencoding","generate-srt-subtitles-from-video"],
  },
  "video-to-subtitles": {
    overview:["Generate a draft from the first audio track using multilingual Whisper Tiny, or enter your own lines and times. Review the text, then save an independent subtitle file for a player or editor."],
    steps:["Choose a short local video and the language spoken in it.", "Generate subtitles or add a caption manually. Play the lines, fix mistakes and split long phrases.", "Check for overlapping times. Download SRT for an editor, WebVTT for the web or TXT for reading."],
    sections:[
      {id:"split",heading:"Split a long caption at a pause",paragraphs:["Pause the source video at a sentence break within the caption. Click Split. The editor estimates a text break from the playhead. Move words between the two boxes as needed. With the playhead outside the interval, the editor splits at the midpoint."],toolSlugs:[]},
      {id:"short",heading:"Work with a short spoken excerpt",paragraphs:["Automatic transcription accepts up to five minutes. For longer recordings, trim a copy first. Subtitle times start at zero in the trimmed clip, so use that same version for playback."],toolSlugs:["video-cutter","video-to-text"]},
    ],
    useCases:["Prepare SRT captions for a spoken tutorial.","Create a WebVTT track and a readable transcript from the same edit."],
    notes:[local,"Speech recognition can invent or mishear words. Review every line. Manual entry works without the model and can also describe important sounds."],
    guideSlugs:["generate-srt-subtitles-from-video","trim-video-by-time"],
  },
};

export const audioExamples: Record<string,ToolExample> = {
  "video-to-text":{scenario:"Try the English video in full, then set Length to 5 and transcribe again.",observation:"Append from 00:00:05. Check the original times and compare the wording near the cut. The five-second boundary breaks a sentence and can introduce errors."},
  "audio-to-text":{scenario:"Try the English speech sample. Change the punctuation in the draft.",observation:"Compare the plain text and timed versions. Both should retain your correction."},
  "m4a-to-mp3":{scenario:"Convert the five-second M4A sample to 128 kbps.",observation:"Expect about 81 KB. The output can exceed the source size when the original uses a lower bitrate."},
  "flac-to-mp3":{scenario:"Try the two-second FLAC tone at 320 kbps.",observation:"Expect about 83 KB with MP3 frame padding. A simple tone can be especially small in FLAC."},
  "mp3-compressor":{scenario:"Compress the included 128 kbps MP3 at 64 kbps.",observation:"The sample shrinks from about 81 KB to 41 KB. The player should still reach the end of the tone."},
  "mp3-to-wav":{scenario:"Try the five-second tone at 16000 Hz and Mono.",observation:"Expect roughly 160 KB of PCM data plus a small WAV header. The tone should play at its original speed."},
  "wav-to-mp3":{scenario:"Encode the two-second WAV at 128 kbps.",observation:"The estimated audio payload is 32 KB. The file is slightly larger due to headers and frame padding."},
  "audio-joiner":{scenario:"Join the five-second MP3 and two-second WAV with a one-second gap.",observation:"Expect an eight-second result with one pause between the tones. Move the WAV up to hear the gap sooner."},
  "remove-audio-from-video":{scenario:"Use Fast on the five-second test pattern.",observation:"The shapes still move for five seconds and the tone is absent. Check that the download contains a video stream alone."},
  "video-to-subtitles":{scenario:"Try the eleven-second English speech clip. Generate a draft and split a long cue near a pause.",observation:"Compare punctuation and timing with the recording. Check the same opening line in both the SRT and WebVTT versions."},
};

export const audioVerification:Record<string,ToolVerification> = {
  "video-to-text":{...check,method:"Transcribe two successive sections of the sample and inspect the exported TXT for the first and second start times.",invariant:"The second section starts at or after the chosen boundary. Earlier edits remain intact.",boundary:"The first audio stream must contain speech. Visual titles and other audio tracks are excluded."},
  "audio-to-text":{...check,method:"Transcribe the bundled M4A file, edit a phrase and compare the plain text with the timestamped export.",invariant:"The TXT contains the latest edits. Timestamps appear only when selected.",boundary:"Overlapping speakers and background noise can introduce errors. No speaker labels are generated."},
  "m4a-to-mp3":{...check,method:"Inspect the MP3 codec, bitrate and duration after converting the five-second M4A sample at 128 kbps.",invariant:"The 128 kbps output plays for about five seconds with no video track.",boundary:"Use an unencrypted source. Tags and cover artwork are omitted."},
  "flac-to-mp3":{...check,method:"Encode the FLAC sample at 320 kbps and inspect the resulting MP3 stream for bitrate, sample rate and duration.",invariant:"The output reports 320 kbps at 44.1 kHz and plays for about two seconds.",boundary:"This is a lossy copy. Metadata and embedded artwork are dropped."},
  "mp3-compressor":{...check,method:"Measure the sample before and after a 64 kbps export and compare playback duration against the original.",invariant:"The sample loses roughly half its bytes while keeping its five-second playback length.",boundary:"An already compact MP3 may get larger. The estimate excludes frame padding."},
  "mp3-to-wav":{...check,method:"Convert the bundled tone to 16 kHz mono and inspect the PCM codec, duration and number of channels.",invariant:"The result contains one 16-bit PCM channel at the selected sample rate.",boundary:"A larger WAV file cannot recover signal lost in earlier compression."},
  "wav-to-mp3":{...check,method:"Convert the two-second WAV sample at 128 kbps and compare the file size with the estimate.",invariant:"The short sample plays for about two seconds in the output player.",boundary:"Small files include headers and codec padding that affect the size estimate."},
  "audio-joiner":{...check,method:"Join the bundled MP3 and WAV with a one-second gap and inspect its position after changing the order.",invariant:"The exported timeline includes a single gap between the two recordings.",boundary:"Existing silent edges can make the perceived pause longer than the chosen gap."},
  "remove-audio-from-video":{...check,method:"Export the sample with Fast selected and inspect the output stream list and playback duration.",invariant:"The MP4 contains a video stream with no audio stream and keeps its five-second duration.",boundary:"Text and other information embedded in video frames remain visible."},
  "video-to-subtitles":{...check,method:"Transcribe the English sample, review its words and test the SRT and WebVTT time separators.",invariant:"The sample returns editable timed text and both export formats retain the same cue order.",boundary:"Recognition accuracy depends on the language, background noise and speaker overlap."},
};
