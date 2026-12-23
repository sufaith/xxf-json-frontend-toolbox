// Only load the inference runtime after an explicit transcription request.
self.onmessage = async ({data:{audio,language}}) => {
  let phase = "runtime";
  try {
    const {pipeline,env} = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js");
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.proxy = false;
    phase = "model";
    let last = 0;
    const transcribe = await pipeline("automatic-speech-recognition","Xenova/whisper-tiny",{
      revision:"5332fcc35e32a33b86612b9a57a89be7906102b1", device:"wasm", dtype:"q8",
      progress_callback: event => {
        if (event.status !== "progress" || Date.now()-last < 300 || !event.total) return;
        last = Date.now();
        const file = event.file.includes("encoder") ? "encoder" : event.file.includes("decoder") ? "decoder" : "configuration";
        self.postMessage({status:"Loading speech "+file+"… "+Math.round(event.loaded*100/event.total)+"%"});
      },
    });
    phase = "speech recognition";
    self.postMessage({status:"Transcribing on this device…"});
    const result = await transcribe(audio,{
      task:"transcribe", ...(language ? {language} : {}),
      chunk_length_s:30, stride_length_s:5, return_timestamps:true,
    });
    self.postMessage({chunks:result.chunks ?? []});
  } catch(e) {
    console.error("Speech "+phase+" failed", e?.message);
    self.postMessage({error:phase === "speech recognition" ?
      "Recognition failed. Try a shorter clip with clear speech or enter captions manually." :
      "Could not load the speech "+phase+". Check access to jsDelivr and Hugging Face or enter captions manually."});
  }
};
